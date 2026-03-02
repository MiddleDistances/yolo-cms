"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import * as React from "react";
import { useMutation, useQuery } from "convex/react";
import { anyApi } from "convex/server";
import type { PageDoc } from "@/lib/cmsTypes";
import { coerceTemplateContent, getTemplateLabel, type TemplateKey, templates } from "@/lib/templates";
import {
  coerceDrillTheme,
  drillDefaultTheme,
  type DrillTheme,
} from "@/lib/templates/drillVisualization";
import {
  coerceTemplateContainers,
  type TemplateContainerDefinition,
  type TemplateField,
  type TemplateFieldGroupDefinition,
  type TemplateSectionContainer,
  type TemplateSectionDefinition,
} from "@/lib/templates/types";
import { clearCmsSessionToken, readCmsSessionToken } from "@/lib/cmsSession";
import { isInlineEditingEnabled, isInlineStyleEditingEnabled } from "@/lib/cmsFlags";
import { emitCmsTelemetry } from "@/lib/cmsTelemetry";
import { bumpCmsPreviewReload } from "@/lib/cmsPreviewReload";
import { RichTextEditor } from "@/components/RichTextEditor";
import { MediaLibraryModal } from "@/components/MediaLibraryModal";

const api = anyApi;

type PageDocWithTemplate = PageDoc & { template?: string; content?: unknown };

type DrillThemeField = {
  key: keyof DrillTheme;
  label: string;
  placeholder?: string;
};

type InlineEditPayload = {
  sectionId: string;
  fieldKey: string;
  itemIndex?: number;
  value: string;
  format?: "text" | "html";
};

type PageSnapshot = {
  title: string;
  slug: string;
  published: boolean;
  body: string;
  template: TemplateKey;
  content: Record<string, unknown>;
};

function applyInlineEditToContent(
  prev: Record<string, unknown>,
  payload: InlineEditPayload,
) {
  const rawSections = Array.isArray(prev._sections) ? (prev._sections as unknown[]) : [];
  let didUpdate = false;

  const nextSections = rawSections.map((rawSection) => {
    if (!rawSection || typeof rawSection !== "object") return rawSection;
    const section = rawSection as { id?: unknown; data?: unknown };
    if (section.id !== payload.sectionId) return rawSection;

    const existingData =
      section.data && typeof section.data === "object"
        ? (section.data as Record<string, unknown>)
        : {};
    const nextData: Record<string, unknown> = { ...existingData };

    if (typeof payload.itemIndex === "number") {
      const current = Array.isArray(nextData[payload.fieldKey])
        ? ([...(nextData[payload.fieldKey] as unknown[])] as unknown[])
        : [];
      while (current.length <= payload.itemIndex) current.push("");
      current[payload.itemIndex] = payload.value;
      nextData[payload.fieldKey] = current;
    } else {
      nextData[payload.fieldKey] = payload.value;
    }

    didUpdate = true;
    return { ...(rawSection as Record<string, unknown>), data: nextData };
  });

  if (!didUpdate) return prev;
  return { ...prev, _sections: nextSections };
}

function deepClone<T>(value: T): T {
  if (typeof structuredClone === "function") return structuredClone(value);
  return JSON.parse(JSON.stringify(value)) as T;
}

function makeSnapshot(input: PageSnapshot) {
  return JSON.stringify({
    title: input.title,
    slug: input.slug,
    published: input.published,
    body: input.body,
    template: input.template,
    content: input.content,
  });
}

function isLikelyCssColor(value: string) {
  const v = value.trim();
  return (
    /^#[0-9a-f]{3,8}$/i.test(v) ||
    /^rgba?\\(([^)]+)\\)$/i.test(v) ||
    /^hsla?\\(([^)]+)\\)$/i.test(v)
  );
}

function isLikelyCssLength(value: string) {
  return /^\\d+(\\.\\d+)?(px|rem|em|%)$/i.test(value.trim());
}

function isValidThemeTokenValue(key: keyof DrillTheme, value: string) {
  if (!value.trim()) return false;
  if (key === "preset") return value === "casefleet";
  if (key.toLowerCase().includes("color") || key.toLowerCase().includes("gradient")) {
    return isLikelyCssColor(value) || /^rgba?\\(([^)]+)\\)$/i.test(value) || /^hsla?\\(([^)]+)\\)$/i.test(value);
  }
  if (
    key === "baseFontSize" ||
    key.startsWith("radius") ||
    key === "sectionPadding"
  ) {
    return isLikelyCssLength(value);
  }
  return true;
}

const DRILL_THEME_FIELDS: readonly DrillThemeField[] = [
  { key: "preset", label: "Preset" },
  { key: "fontFamily", label: "Font family" },
  { key: "baseFontSize", label: "Base font size", placeholder: "16px" },
  { key: "primaryColor", label: "Primary color", placeholder: "#4f48e4" },
  { key: "primaryHoverColor", label: "Primary hover", placeholder: "#362de1" },
  { key: "secondaryColor", label: "Secondary color", placeholder: "#6962e8" },
  { key: "midnightColor", label: "Midnight", placeholder: "#010816" },
  { key: "backgroundColor", label: "Background", placeholder: "#ffffff" },
  { key: "softBackgroundColor", label: "Soft background", placeholder: "#f7f8ff" },
  { key: "borderColor", label: "Border color", placeholder: "#dde1fb" },
  { key: "textColor", label: "Text color", placeholder: "#111827" },
  { key: "textMutedColor", label: "Muted text", placeholder: "#5b6474" },
  { key: "radiusMd", label: "Radius medium", placeholder: "14px" },
  { key: "radiusLg", label: "Radius large", placeholder: "22px" },
  { key: "sectionPadding", label: "Section padding", placeholder: "72px" },
  { key: "heroGradientStart", label: "Hero gradient start", placeholder: "rgba(128, 202, 255, 0.15)" },
  { key: "heroGradientEnd", label: "Hero gradient end", placeholder: "#ffffff" },
  { key: "ctaGradientStart", label: "CTA gradient start", placeholder: "#ff80b5" },
  { key: "ctaGradientEnd", label: "CTA gradient end", placeholder: "#9089fc" },
];

type SectionFieldGroup = {
  key: string;
  label: string;
  allowImageComponents: boolean;
  fields: TemplateField[];
};

type SectionMediaItem = {
  id: string;
  url: string;
  alt: string;
  caption: string;
};

type SectionMediaMap = Record<string, SectionMediaItem[]>;

type LayerSelection =
  | { kind: "container"; containerKey: string }
  | { kind: "section"; containerKey: string; sectionId: string }
  | { kind: "group"; containerKey: string; sectionId: string; groupKey: string };

function humanizeToken(input: string) {
  const expanded = input
    .replace(/([a-z0-9])([A-Z])/g, "$1 $2")
    .replace(/([A-Za-z])([0-9])/g, "$1 $2")
    .replace(/([0-9])([A-Za-z])/g, "$1 $2");
  const parts = expanded.split(/\s+/).filter(Boolean);
  return parts
    .map((part) => {
      const upper = part.toUpperCase();
      if (upper === "CTA" || upper === "URL" || upper === "ID" || upper === "PDF") return upper;
      return part[0].toUpperCase() + part.slice(1).toLowerCase();
    })
    .join(" ");
}

function deriveFieldGroup(fieldKey: string): { key: string; label: string; force: boolean } {
  const numberedMatchers: Array<{ pattern: RegExp; labelPrefix: string }> = [
    { pattern: /^card(\d+)/, labelPrefix: "Card" },
    { pattern: /^outcome(\d+)/, labelPrefix: "Outcome" },
    { pattern: /^resource(\d+)/, labelPrefix: "Resource" },
    { pattern: /^objection(\d+)/, labelPrefix: "Objection" },
    { pattern: /^quickLink(\d+)/, labelPrefix: "Quick Link" },
    { pattern: /^rightLink(\d+)/, labelPrefix: "Right Link" },
    { pattern: /^link(\d+)/, labelPrefix: "Link" },
  ];
  for (const matcher of numberedMatchers) {
    const match = fieldKey.match(matcher.pattern);
    if (!match) continue;
    const index = Number(match[1]);
    return {
      key: `${matcher.labelPrefix.toLowerCase().replace(/\s+/g, "-")}-${index}`,
      label: `${matcher.labelPrefix} ${index}`,
      force: true,
    };
  }
  if (/^left[A-Z]/.test(fieldKey)) return { key: "left", label: "Left Panel", force: true };
  if (/^right[A-Z]/.test(fieldKey)) return { key: "right", label: "Right Panel", force: true };
  if (/^visual[A-Z]/.test(fieldKey)) return { key: "visual", label: "Visual", force: true };

  const suffixMatch = fieldKey.match(
    /^(.*?)(Title|Body|Text|Href|Badge|Blurb|Placeholder|Links|ImageUrl|Image|Caption|Left|Middle|Right|Start|End)$/,
  );
  if (suffixMatch && suffixMatch[1]) {
    const root = suffixMatch[1];
    return { key: `root:${root}`, label: humanizeToken(root), force: false };
  }

  return { key: "general", label: "General", force: false };
}

function coerceSectionMediaMap(raw: unknown): SectionMediaMap {
  if (!raw || typeof raw !== "object") return {};
  const obj = raw as Record<string, unknown>;
  const map: SectionMediaMap = {};
  for (const [groupKey, value] of Object.entries(obj)) {
    if (!Array.isArray(value)) continue;
    map[groupKey] = value
      .filter((item): item is Record<string, unknown> => Boolean(item) && typeof item === "object")
      .map((item, index) => ({
        id:
          typeof item.id === "string" && item.id.trim()
            ? item.id.trim()
            : `${groupKey}-${index + 1}`,
        url: typeof item.url === "string" ? item.url : "",
        alt: typeof item.alt === "string" ? item.alt : "",
        caption: typeof item.caption === "string" ? item.caption : "",
      }));
  }
  return map;
}

function buildFieldGroups(
  fields: readonly TemplateField[],
  explicitGroups?: readonly TemplateFieldGroupDefinition[],
): SectionFieldGroup[] {
  if (!fields.length) return [];
  const byFieldKey = new Map(fields.map((field) => [field.key, field]));
  const assigned = new Set<string>();

  if (explicitGroups?.length) {
    const groups: SectionFieldGroup[] = [];
    for (const group of explicitGroups) {
      const groupFields: TemplateField[] = [];
      for (const fieldKey of group.fieldKeys) {
        const field = byFieldKey.get(fieldKey);
        if (!field || assigned.has(fieldKey)) continue;
        groupFields.push(field);
        assigned.add(fieldKey);
      }
      if (groupFields.length === 0) continue;
      groups.push({
        key: group.key,
        label: group.label,
        allowImageComponents: Boolean(group.allowImageComponents),
        fields: groupFields,
      });
    }
    const leftovers = fields.filter((field) => !assigned.has(field.key));
    if (leftovers.length > 0) {
      groups.push({
        key: "general",
        label: "General",
        allowImageComponents: true,
        fields: leftovers,
      });
    }
    return groups;
  }

  const derived = fields.map((field) => ({ field, group: deriveFieldGroup(field.key) }));
  const counts = new Map<string, number>();
  for (const item of derived) {
    counts.set(item.group.key, (counts.get(item.group.key) ?? 0) + 1);
  }

  const groups: SectionFieldGroup[] = [];
  const byKey = new Map<string, SectionFieldGroup>();
  for (const item of derived) {
    const shouldGroup = item.group.force || (counts.get(item.group.key) ?? 0) > 1;
    const groupKey = shouldGroup ? item.group.key : "general";
    const groupLabel = shouldGroup ? item.group.label : "General";
    const existing = byKey.get(groupKey);
    if (existing) {
      existing.fields.push(item.field);
      continue;
    }
    const created: SectionFieldGroup = {
      key: groupKey,
      label: groupLabel,
      allowImageComponents: true,
      fields: [item.field],
    };
    byKey.set(groupKey, created);
    groups.push(created);
  }
  return groups;
}

export default function CmsEditPage() {
  const convexUrl = process.env.NEXT_PUBLIC_CONVEX_URL;
  const params = useParams<{ id: string }>();
  const id = params?.id;

  if (!convexUrl) {
    return (
      <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
        <div className="mx-auto w-full max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight">Edit page</h1>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
            Set <span className="font-mono">NEXT_PUBLIC_CONVEX_URL</span> in{" "}
            <span className="font-mono">.env.local</span> and run{" "}
            <span className="font-mono">npm run convex:dev</span>.
          </p>
          <div className="mt-6">
            <Link className="text-sm font-medium underline" href="/cms">
              Back to CMS
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!id) {
    return (
      <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
        <div className="mx-auto w-full max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight">Edit page</h1>
          <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">Missing id.</p>
          <div className="mt-6">
            <Link className="text-sm font-medium underline" href="/cms">
              Back to CMS
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <CmsEditWithConvex id={id} />;
}

function CmsEditWithConvex({ id }: { id: string }) {
  const sessionToken = readCmsSessionToken() ?? "";
  const inlineEditingEnabled = isInlineEditingEnabled();
  const inlineStyleEditingEnabled = isInlineStyleEditingEnabled();

  const page = useQuery(api.pages.get, { sessionToken, id }) as PageDocWithTemplate | null | undefined;
  const me = useQuery(api.auth.me, { sessionToken: sessionToken || undefined }) as
    | { id: string; email: string; role: "admin" | "editor" }
    | null
    | undefined;
  const update = useMutation(api.pages.update);
  const remove = useMutation(api.pages.remove);
  const logout = useMutation(api.auth.logout);
  const generateImageUploadUrl = useMutation(api.images.generateUploadUrl);
  const finalizeImageUpload = useMutation(api.images.finalizeUpload);

  const iframeRef = React.useRef<HTMLIFrameElement | null>(null);

  const [title, setTitle] = React.useState("");
  const [slug, setSlug] = React.useState("");
  const [published, setPublished] = React.useState(false);
  const [body, setBody] = React.useState("");
  const [template, setTemplate] = React.useState<TemplateKey>("basic");
  const [content, setContent] = React.useState<Record<string, unknown>>({});
  const [error, setError] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [openContainers, setOpenContainers] = React.useState<Record<string, boolean>>({});
  const [openSections, setOpenSections] = React.useState<Record<string, boolean>>({});
  const [openFields, setOpenFields] = React.useState<Record<string, boolean>>({});
  const [layerSelection, setLayerSelection] = React.useState<LayerSelection | null>(null);
  const [isPreviewReady, setIsPreviewReady] = React.useState(false);
  const [isUploadingTemplateImage, setIsUploadingTemplateImage] = React.useState(false);
  const [templateImageUploadError, setTemplateImageUploadError] = React.useState<string | null>(null);
  const [baseUpdatedAt, setBaseUpdatedAt] = React.useState<number>(0);
  const [savedSnapshot, setSavedSnapshot] = React.useState<string>("");
  const [conflictWarning, setConflictWarning] = React.useState<string | null>(null);
  const [previewLatencyMs, setPreviewLatencyMs] = React.useState<number | null>(null);
  const [previewUpdatesPerMin, setPreviewUpdatesPerMin] = React.useState<number>(0);
  const [inlineHint, setInlineHint] = React.useState<string | null>(null);

  const undoStackRef = React.useRef<Record<string, unknown>[]>([]);
  const redoStackRef = React.useRef<Record<string, unknown>[]>([]);
  const previewSentAtRef = React.useRef<Map<number, number>>(new Map());
  const previewUpdateTimesRef = React.useRef<number[]>([]);

  const canUseInlineStyleTools =
    inlineEditingEnabled &&
    inlineStyleEditingEnabled &&
    me !== undefined &&
    me !== null &&
    me.role === "admin";
  const isAdminEditor = me !== undefined && me !== null && me.role === "admin";

  const currentSnapshot = React.useMemo(
    () =>
      makeSnapshot({
        title,
        slug,
        published,
        body,
        template,
        content,
      }),
    [title, slug, published, body, template, content],
  );
  const hasUnsavedChanges = Boolean(savedSnapshot) && currentSnapshot !== savedSnapshot;

  React.useEffect(() => {
    if (!page) return;
    const localDirty = Boolean(savedSnapshot) && currentSnapshot !== savedSnapshot;
    if (localDirty && baseUpdatedAt && page.updatedAt !== baseUpdatedAt) {
      setConflictWarning(
        "A newer server version exists for this page. Save was blocked to avoid overwriting someone else’s changes.",
      );
      return;
    }

    const t = ((page.template as TemplateKey | undefined) ?? "basic") as TemplateKey;
    const nextContent = coerceTemplateContent(t, page.content);

    setTitle(page.title);
    setSlug(page.slug);
    setPublished(page.published);
    setBody(page.body);
    setTemplate(t);
    setContent(nextContent);
    setBaseUpdatedAt(page.updatedAt);
    setSavedSnapshot(
      makeSnapshot({
        title: page.title,
        slug: page.slug,
        published: page.published,
        body: page.body,
        template: t,
        content: nextContent,
      }),
    );
    setConflictWarning(null);
    undoStackRef.current = [];
    redoStackRef.current = [];

    // Everything should be collapsed by default.
    setOpenContainers({});
    setOpenSections({});
    setOpenFields({});
    setLayerSelection(null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  const sendPreviewUpdate = React.useCallback(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win) return;
    const msgId = Date.now() + Math.floor(Math.random() * 1000);
    previewSentAtRef.current.set(msgId, Date.now());
    previewUpdateTimesRef.current.push(Date.now());
    previewUpdateTimesRef.current = previewUpdateTimesRef.current.filter((t) => Date.now() - t <= 60_000);
    setPreviewUpdatesPerMin(previewUpdateTimesRef.current.length);

    win.postMessage(
      {
        type: "cmsPreviewUpdate",
        payload: {
          template,
          title,
          slug,
          body,
          published,
          content,
          inlineEditing: {
            enabled: inlineEditingEnabled,
            canStyle: canUseInlineStyleTools,
          },
          _previewMeta: { msgId, sentAt: Date.now() },
        },
      },
      window.location.origin,
    );
    emitCmsTelemetry("preview_update_sent", { msgId, template });
  }, [template, title, slug, body, published, content, inlineEditingEnabled, canUseInlineStyleTools]);

  React.useEffect(() => {
    type CmsMessage =
      | { type: "cmsPreviewReady" }
      | { type: "cmsSelect"; payload?: { sectionId?: string; fieldKey?: string; itemIndex?: number } }
      | {
          type: "cmsInlineEdit";
          payload?: {
            sectionId?: string;
            fieldKey?: string;
            itemIndex?: number;
            value?: string;
            format?: "text" | "html";
          };
        }
      | { type: "cmsThemeTokenEdit"; payload?: { key?: string; value?: string } }
      | { type: "cmsPreviewApplied"; payload?: { msgId?: number; appliedAt?: number } }
      | { type: "cmsInlineStyleApplied"; payload?: { style?: string; value?: string } }
      | { type: string; payload?: unknown };

    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (!e.data || typeof e.data !== "object") return;
      const data = e.data as CmsMessage;

      if (data.type === "cmsPreviewReady") {
        setIsPreviewReady(true);
        return;
      }

      if (data.type === "cmsSelect") {
        const payload = (data as { payload?: unknown }).payload as
          | { sectionId?: unknown; fieldKey?: unknown; itemIndex?: unknown }
          | undefined;
        const sectionId = typeof payload?.sectionId === "string" ? payload.sectionId : "";
        const fieldKey = typeof payload?.fieldKey === "string" ? payload.fieldKey : "";
        if (!sectionId || !fieldKey) return;
        if (template === "basic") return;

        // Close everything else, open the matching path.
        setOpenSections({ [sectionId]: true });
        setOpenFields({ [`${sectionId}.${fieldKey}`]: true });

        requestAnimationFrame(() => {
          const el = document.getElementById(`cms-section-${sectionId}`);
          el?.scrollIntoView({ behavior: "smooth", block: "start" });
        });
      }

      if (data.type === "cmsInlineEdit") {
        const payload = (data as { payload?: unknown }).payload as
          | { sectionId?: unknown; fieldKey?: unknown; itemIndex?: unknown; value?: unknown; format?: unknown }
          | undefined;
        const sectionId = typeof payload?.sectionId === "string" ? payload.sectionId : "";
        const fieldKey = typeof payload?.fieldKey === "string" ? payload.fieldKey : "";
        const value = typeof payload?.value === "string" ? payload.value : "";
        const itemIndex =
          typeof payload?.itemIndex === "number" && Number.isFinite(payload.itemIndex)
            ? payload.itemIndex
            : undefined;
        const format = payload?.format === "html" ? "html" : "text";
        if (!sectionId || !fieldKey || template === "basic") return;

        setContent((prev) => {
          const prevRecord =
            prev && typeof prev === "object" ? (prev as Record<string, unknown>) : {};
          const sections = Array.isArray(prevRecord._sections)
            ? (prevRecord._sections as Array<Record<string, unknown>>)
            : [];
          const section = sections.find((s) => s.id === sectionId);
          const sectionData =
            section?.data && typeof section.data === "object"
              ? (section.data as Record<string, unknown>)
              : null;
          if (!sectionData || !(fieldKey in sectionData)) {
            setInlineHint(`Inline edit ignored: ${fieldKey} is not editable.`);
            return prevRecord;
          }
          const currentValue = sectionData[fieldKey];
          if (itemIndex !== undefined && !Array.isArray(currentValue)) {
            setInlineHint(`Inline edit ignored: ${fieldKey} is not a list field.`);
            return prevRecord;
          }
          if (itemIndex === undefined && Array.isArray(currentValue)) {
            setInlineHint(`Inline edit ignored: ${fieldKey} requires item targeting.`);
            return prevRecord;
          }

          undoStackRef.current.push(deepClone(prevRecord));
          if (undoStackRef.current.length > 50) undoStackRef.current.shift();
          redoStackRef.current = [];
          setInlineHint(null);
          emitCmsTelemetry("inline_edit_committed", { sectionId, fieldKey, format });

          return applyInlineEditToContent(prevRecord, { sectionId, fieldKey, itemIndex, value, format });
        });
      }

      if (data.type === "cmsThemeTokenEdit") {
        const payload = (data as { payload?: unknown }).payload as
          | { key?: unknown; value?: unknown }
          | undefined;
        const key = typeof payload?.key === "string" ? payload.key : "";
        const value = typeof payload?.value === "string" ? payload.value : "";
        if (template !== "drillVisualization" || !key || !value) return;
        if (!canUseInlineStyleTools) {
          setInlineHint("Style controls are restricted to admins.");
          return;
        }
        if (!(key in drillDefaultTheme)) return;
        if (!isValidThemeTokenValue(key as keyof DrillTheme, value)) {
          setInlineHint(`Theme value rejected for ${key}.`);
          return;
        }
        setContent((prev) => {
          const prevRecord = prev && typeof prev === "object" ? (prev as Record<string, unknown>) : {};
          undoStackRef.current.push(deepClone(prevRecord));
          if (undoStackRef.current.length > 50) undoStackRef.current.shift();
          redoStackRef.current = [];
          const mergedTheme = coerceDrillTheme({
            ...(prevRecord._theme as Record<string, unknown> | undefined),
            [key]: value,
          });
          return { ...prevRecord, _theme: mergedTheme };
        });
        setInlineHint(null);
        emitCmsTelemetry("inline_theme_token_changed", { key, value });
      }

      if (data.type === "cmsInlineStyleApplied") {
        const payload = (data as { payload?: unknown }).payload as
          | { style?: unknown; value?: unknown }
          | undefined;
        emitCmsTelemetry("inline_style_applied", {
          style: typeof payload?.style === "string" ? payload.style : undefined,
          value: typeof payload?.value === "string" ? payload.value : undefined,
        });
      }

      if (data.type === "cmsPreviewApplied") {
        const payload = (data as { payload?: unknown }).payload as
          | { msgId?: unknown; appliedAt?: unknown }
          | undefined;
        const msgId = typeof payload?.msgId === "number" ? payload.msgId : null;
        if (msgId === null) return;
        const sentAt = previewSentAtRef.current.get(msgId);
        previewSentAtRef.current.delete(msgId);
        if (!sentAt) return;
        const latency = Date.now() - sentAt;
        setPreviewLatencyMs(latency);
      }
    }

    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [template, canUseInlineStyleTools, content]);

  React.useEffect(() => {
    if (!isPreviewReady) return;
    sendPreviewUpdate();
  }, [isPreviewReady, sendPreviewUpdate]);

  React.useEffect(() => {
    if (!inlineHint) return;
    const t = window.setTimeout(() => setInlineHint(null), 2800);
    return () => window.clearTimeout(t);
  }, [inlineHint]);

  React.useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (!hasUnsavedChanges) return;
      e.preventDefault();
      e.returnValue = "";
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [hasUnsavedChanges]);

  const undoInlineEdit = React.useCallback(() => {
    const prev = undoStackRef.current.pop();
    if (!prev) return;
    redoStackRef.current.push(deepClone(content));
    setContent(prev);
    emitCmsTelemetry("inline_edit_undo", { template });
  }, [content, template]);

  const redoInlineEdit = React.useCallback(() => {
    const next = redoStackRef.current.pop();
    if (!next) return;
    undoStackRef.current.push(deepClone(content));
    setContent(next);
    emitCmsTelemetry("inline_edit_redo", { template });
  }, [content, template]);

  React.useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const target = e.target as HTMLElement | null;
      const isTypingTarget =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        Boolean(target?.closest("[contenteditable='true']"));
      if (isTypingTarget) return;

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        undoInlineEdit();
      }
      if (
        ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "y") ||
        ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === "z")
      ) {
        e.preventDefault();
        redoInlineEdit();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [undoInlineEdit, redoInlineEdit]);

  async function onSave(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setConflictWarning(null);
    setIsSaving(true);
    try {
      const nextContent = template === "basic" ? {} : content;
      const result = (await update({
        sessionToken,
        id,
        title,
        slug,
        published,
        body,
        template,
        content: nextContent,
        expectedUpdatedAt: baseUpdatedAt || undefined,
      })) as unknown as { updatedAt?: number };
      const nextUpdatedAt =
        typeof result?.updatedAt === "number" ? result.updatedAt : Date.now();
      setBaseUpdatedAt(nextUpdatedAt);
      setSavedSnapshot(
        makeSnapshot({
          title,
          slug,
          published,
          body,
          template,
          content: nextContent,
        }),
      );
      undoStackRef.current = [];
      redoStackRef.current = [];
      emitCmsTelemetry("save_success", { id, template });
      bumpCmsPreviewReload();
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to save";
      setError(message);
      if (/conflict/i.test(message)) {
        setConflictWarning(message);
        emitCmsTelemetry("save_conflict", { id, template });
      } else {
        emitCmsTelemetry("save_error", { id, template, message });
      }
    } finally {
      setIsSaving(false);
    }
  }

  type SectionDefinition = TemplateSectionDefinition<Record<string, unknown>>;
  type ContainerDefinition = TemplateContainerDefinition;
  type SectionInstance = {
    id: string;
    label?: string;
    type: string;
    data: Record<string, unknown>;
  };
  type SectionContainer = TemplateSectionContainer;

  const sectionDefs = React.useMemo(() => {
    if (template === "basic") return [] as readonly SectionDefinition[];
    const raw = templates[template].sections ?? [];
    return raw as readonly SectionDefinition[];
  }, [template]);

  const containerDefs = React.useMemo(() => {
    if (template === "basic") return [] as readonly ContainerDefinition[];
    const raw = templates[template].containers ?? [];
    return raw as readonly ContainerDefinition[];
  }, [template]);

  const defsByType = React.useMemo(() => {
    const m = new Map<string, SectionDefinition>();
    for (const s of sectionDefs) m.set(s.key, s);
    return m;
  }, [sectionDefs]);

  const sectionInstances = React.useMemo(() => {
    const raw = content && typeof content === "object" ? (content as Record<string, unknown>)._sections : undefined;
    return Array.isArray(raw) ? (raw as SectionInstance[]) : [];
  }, [content]);

  const sectionContainers = React.useMemo(() => {
    if (template === "basic") return [] as SectionContainer[];
    const raw =
      content && typeof content === "object"
        ? (content as Record<string, unknown>)._containers
        : undefined;
    return coerceTemplateContainers(raw, sectionInstances, containerDefs);
  }, [template, content, sectionInstances, containerDefs]);

  const sectionById = React.useMemo(() => {
    const m = new Map<string, SectionInstance>();
    for (const section of sectionInstances) m.set(section.id, section);
    return m;
  }, [sectionInstances]);

  const containerByKey = React.useMemo(() => {
    const m = new Map<string, SectionContainer>();
    for (const container of sectionContainers) m.set(container.key, container);
    return m;
  }, [sectionContainers]);

  const drillTheme = React.useMemo(() => {
    if (template !== "drillVisualization") return null;
    const raw =
      content && typeof content === "object"
        ? (content as Record<string, unknown>)._theme
        : drillDefaultTheme;
    return coerceDrillTheme(raw);
  }, [template, content]);

  function orderSectionsByContainers(nextSections: SectionInstance[], nextContainers: SectionContainer[]) {
    const byId = new Map(nextSections.map((section) => [section.id, section]));
    const ordered: SectionInstance[] = [];
    const used = new Set<string>();
    for (const container of nextContainers) {
      for (const sectionId of container.sectionIds) {
        const section = byId.get(sectionId);
        if (!section || used.has(sectionId)) continue;
        ordered.push(section);
        used.add(sectionId);
      }
    }
    for (const section of nextSections) {
      if (!used.has(section.id)) ordered.push(section);
    }
    return ordered;
  }

  function setTemplateLayout(nextSections: SectionInstance[], nextContainers: SectionContainer[]) {
    const normalizedContainers = coerceTemplateContainers(nextContainers, nextSections, containerDefs);
    const orderedSections = orderSectionsByContainers(nextSections, normalizedContainers);
    setContent((prev) => ({ ...(prev ?? {}), _sections: orderedSections, _containers: normalizedContainers }));
  }

  function setSectionInstances(next: SectionInstance[]) {
    setTemplateLayout(next, sectionContainers);
  }

  function pickContainerForType(type: string) {
    if (sectionContainers.length === 0) return null;
    const allowed = sectionContainers.find((container) => {
      const def = containerDefs.find((d) => d.key === container.key);
      if (!def?.allowedSectionTypes?.length) return true;
      return def.allowedSectionTypes.includes(type);
    });
    return allowed ?? sectionContainers[0];
  }

  function setDrillThemeField(key: keyof DrillTheme, value: string) {
    if (!isValidThemeTokenValue(key, value)) {
      setInlineHint(`Theme value rejected for ${key}.`);
      return;
    }
    setContent((prev) => {
      const prevRecord = prev && typeof prev === "object" ? (prev as Record<string, unknown>) : {};
      const mergedTheme = coerceDrillTheme({
        ...(prevRecord._theme as Record<string, unknown> | undefined),
        [key]: value,
      });
      return { ...prevRecord, _theme: mergedTheme };
    });
  }

  const getFieldGroupsForSection = React.useCallback((section: SectionInstance) => {
    const def = defsByType.get(section.type);
    if (!def) return [] as SectionFieldGroup[];
    return buildFieldGroups(def.fields, def.fieldGroups);
  }, [defsByType]);

  React.useEffect(() => {
    if (template === "basic" || sectionContainers.length === 0) {
      setLayerSelection((prev) => (prev === null ? prev : null));
      return;
    }

    setLayerSelection((prev) => {
      const fallback: LayerSelection = {
        kind: "container",
        containerKey: sectionContainers[0].key,
      };
      if (!prev) return fallback;

      const selectedContainer = containerByKey.get(prev.containerKey);
      if (!selectedContainer) return fallback;
      if (prev.kind === "container") return prev;

      const selectedSection = sectionById.get(prev.sectionId);
      if (!selectedSection || !selectedContainer.sectionIds.includes(prev.sectionId)) {
        return { kind: "container", containerKey: selectedContainer.key };
      }
      if (prev.kind === "section") return prev;

      const groups = getFieldGroupsForSection(selectedSection);
      if (!groups.some((g) => g.key === prev.groupKey)) {
        return { kind: "section", containerKey: selectedContainer.key, sectionId: selectedSection.id };
      }

      return prev;
    });
  }, [template, sectionContainers, containerByKey, sectionById, getFieldGroupsForSection]);

  function newInstanceId(type: string) {
    const base = `${type}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    return base;
  }

  function addSection(type: string, preferredContainerKey?: string) {
    const def = defsByType.get(type);
    if (!def) return;
    const inst: SectionInstance = {
      id: newInstanceId(type),
      type,
      data: { ...(def.defaultContent as Record<string, unknown>) },
    };
    const nextSections = [...(sectionInstances ?? []), inst];
    const nextContainers = sectionContainers.map((container) => ({
      ...container,
      sectionIds: [...container.sectionIds],
    }));
    const preferred =
      typeof preferredContainerKey === "string"
        ? nextContainers.find((container) => container.key === preferredContainerKey)
        : null;
    const preferredDef =
      preferred && containerDefs.find((defn) => defn.key === preferred.key);
    const preferredAllowed =
      !preferredDef?.allowedSectionTypes?.length ||
      preferredDef.allowedSectionTypes.includes(type);
    const target = preferred && preferredAllowed ? preferred : pickContainerForType(type);
    if (target) {
      const container = nextContainers.find((item) => item.key === target.key);
      if (container) container.sectionIds.push(inst.id);
      setOpenContainers((prev) => ({ ...prev, [target.key]: true }));
    }
    setTemplateLayout(nextSections, nextContainers);
    setOpenSections((prev) => ({ ...prev, [inst.id]: true }));
    if (target) {
      setLayerSelection({ kind: "section", containerKey: target.key, sectionId: inst.id });
    }
  }

  function removeSection(id: string) {
    const owningContainerKey = sectionContainers.find((container) =>
      container.sectionIds.includes(id),
    )?.key;
    const nextSections = (sectionInstances ?? []).filter((s) => s.id !== id);
    const nextContainers = sectionContainers.map((container) => ({
      ...container,
      sectionIds: container.sectionIds.filter((sectionId) => sectionId !== id),
    }));
    setTemplateLayout(nextSections, nextContainers);
    setOpenSections((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setOpenFields((prev) => {
      const next = { ...prev };
      for (const k of Object.keys(next)) {
        if (k.startsWith(`${id}.`)) delete next[k];
      }
      return next;
    });
    setLayerSelection((prev) => {
      if (!prev || prev.kind === "container") return prev;
      if (prev.sectionId !== id) return prev;
      if (owningContainerKey) return { kind: "container", containerKey: owningContainerKey };
      return null;
    });
  }

  function renameSectionLabel(sectionId: string, nextLabel: string) {
    const normalized = nextLabel.trim();
    const nextSections = sectionInstances.map((section) => {
      if (section.id !== sectionId) return section;
      if (!normalized) {
        const { label, ...rest } = section;
        void label;
        return rest;
      }
      return { ...section, label: normalized };
    });
    setSectionInstances(nextSections);
  }

  function duplicateSection(sectionId: string) {
    const source = sectionInstances.find((section) => section.id === sectionId);
    if (!source) return;

    const duplicate: SectionInstance = {
      ...source,
      id: newInstanceId(source.type),
      label: source.label ? `${source.label} Copy` : undefined,
      data: deepClone(source.data),
    };
    const nextSections = [...sectionInstances];
    const sourceIndex = nextSections.findIndex((section) => section.id === sectionId);
    const insertAt = sourceIndex >= 0 ? sourceIndex + 1 : nextSections.length;
    nextSections.splice(insertAt, 0, duplicate);

    const nextContainers = sectionContainers.map((container) => ({
      ...container,
      sectionIds: [...container.sectionIds],
    }));
    const container = nextContainers.find((item) => item.sectionIds.includes(sectionId));
    if (container) {
      const idx = container.sectionIds.indexOf(sectionId);
      container.sectionIds.splice(idx + 1, 0, duplicate.id);
      setOpenContainers((prev) => ({ ...prev, [container.key]: true }));
    } else {
      const fallback = pickContainerForType(source.type);
      if (fallback) {
        const target = nextContainers.find((item) => item.key === fallback.key);
        if (target) target.sectionIds.push(duplicate.id);
      }
    }

    setTemplateLayout(nextSections, nextContainers);
    setOpenSections((prev) => ({ ...prev, [duplicate.id]: true }));
    if (container) {
      setLayerSelection({ kind: "section", containerKey: container.key, sectionId: duplicate.id });
    }
  }

  function moveSectionWithinContainer(containerKey: string, sectionId: string, direction: -1 | 1) {
    const nextContainers = sectionContainers.map((container) => ({
      ...container,
      sectionIds: [...container.sectionIds],
    }));
    const container = nextContainers.find((item) => item.key === containerKey);
    if (!container) return;
    const currentIndex = container.sectionIds.indexOf(sectionId);
    if (currentIndex === -1) return;
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= container.sectionIds.length) return;
    const nextIds = container.sectionIds.slice();
    nextIds.splice(currentIndex, 1);
    nextIds.splice(targetIndex, 0, sectionId);
    container.sectionIds = nextIds;
    setTemplateLayout(sectionInstances, nextContainers);
  }

  function moveSectionToContainer(sectionId: string, targetContainerKey: string) {
    const section = sectionById.get(sectionId);
    if (!section) return;
    const targetDef = containerDefs.find((d) => d.key === targetContainerKey);
    if (targetDef?.allowedSectionTypes?.length && !targetDef.allowedSectionTypes.includes(section.type)) {
      setInlineHint(`Cannot move ${section.type} into ${targetDef.label}.`);
      return;
    }
    const nextContainers = sectionContainers.map((container) => ({
      ...container,
      sectionIds: container.sectionIds.filter((id) => id !== sectionId),
    }));
    const target = nextContainers.find((container) => container.key === targetContainerKey);
    if (!target) return;
    target.sectionIds.push(sectionId);
    setTemplateLayout(sectionInstances, nextContainers);
    setLayerSelection((prev) => {
      if (!prev || prev.kind === "container") return prev;
      if (prev.sectionId !== sectionId) return prev;
      if (prev.kind === "section") {
        return { kind: "section", containerKey: targetContainerKey, sectionId };
      }
      return {
        kind: "group",
        containerKey: targetContainerKey,
        sectionId,
        groupKey: prev.groupKey,
      };
    });
  }

  function renameContainerLabel(containerKey: string, label: string) {
    const nextLabel = label.trim() || containerDefs.find((d) => d.key === containerKey)?.label || containerKey;
    const nextContainers = sectionContainers.map((container) =>
      container.key === containerKey ? { ...container, label: nextLabel } : container,
    );
    setTemplateLayout(sectionInstances, nextContainers);
  }

  function toggleContainer(containerKey: string) {
    setOpenContainers((prev) => ({ ...prev, [containerKey]: !(prev[containerKey] ?? true) }));
  }

  function toggleSection(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function toggleField(sectionKey: string, fieldKey: string) {
    const k = `${sectionKey}.${fieldKey}`;
    setOpenFields((prev) => ({ ...prev, [k]: !prev[k] }));
  }

  function setAllPanelsOpen(nextOpen: boolean) {
    const nextContainers: Record<string, boolean> = {};
    for (const container of sectionContainers) nextContainers[container.key] = nextOpen;
    setOpenContainers(nextContainers);

    const nextSections: Record<string, boolean> = {};
    const nextFields: Record<string, boolean> = {};

    for (const section of sectionInstances) {
      nextSections[section.id] = nextOpen;
      const def = defsByType.get(section.type);
      if (!def) continue;
      for (const field of def.fields) {
        nextFields[`${section.id}.${field.key}`] = nextOpen;
      }
    }
    setOpenFields(nextFields);
    setOpenSections(nextSections);
  }

  async function uploadImage(file: File) {
    setTemplateImageUploadError(null);
    setIsUploadingTemplateImage(true);
    try {
      const uploadUrl = (await generateImageUploadUrl({ sessionToken })) as unknown as string;
      if (!uploadUrl || typeof uploadUrl !== "string") throw new Error("Failed to get upload URL");

      const resp = await fetch(uploadUrl, {
        method: "POST",
        headers: { "Content-Type": file.type || "application/octet-stream" },
        body: file,
      });
      if (!resp.ok) {
        throw new Error(`Upload failed (${resp.status})`);
      }
      const json = (await resp.json()) as unknown as { storageId?: string };
      const storageId = typeof json?.storageId === "string" ? json.storageId : "";
      if (!storageId) throw new Error("Upload did not return a storageId");

      const finalized = (await finalizeImageUpload({
        sessionToken,
        storageId,
        originalFilename: file.name,
        contentType: file.type,
        size: file.size,
      })) as unknown as { url?: string };
      const url = typeof finalized?.url === "string" ? finalized.url : "";
      if (!url) throw new Error("Finalize did not return a URL");
      return url;
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Image upload failed";
      setTemplateImageUploadError(msg);
      throw err;
    } finally {
      setIsUploadingTemplateImage(false);
    }
  }

  const selectedContainerKey =
    template === "basic"
      ? null
      : layerSelection?.containerKey ?? sectionContainers[0]?.key ?? null;
  const selectedContainer =
    selectedContainerKey !== null ? containerByKey.get(selectedContainerKey) ?? null : null;
  const selectedSectionsInContainer =
    selectedContainer?.sectionIds
      .map((sectionId) => sectionById.get(sectionId))
      .filter((section): section is SectionInstance => Boolean(section)) ?? [];
  // IMPORTANT: keep early returns AFTER hooks to avoid "change in order of hooks".
  if (page === undefined) {
    return (
      <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
        <div className="mx-auto w-full max-w-3xl">
          <div className="text-sm text-zinc-600 dark:text-zinc-400">Loading…</div>
        </div>
      </div>
    );
  }

  if (page === null) {
    return (
      <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
        <div className="mx-auto w-full max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight">Page not found</h1>
          <div className="mt-6">
            <Link className="text-sm font-medium underline" href="/cms">
              Back to CMS
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-zinc-50 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="flex h-full w-full flex-col lg:flex-row">
        <div className="min-h-0 w-full overflow-y-auto p-6 lg:w-1/2">
            <header className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-4">
                <h1 className="text-2xl font-semibold tracking-tight">Edit page</h1>
                <div className="flex items-center gap-3">
                  <Link className="text-sm font-medium underline" href="/cms">
                    CMS
                  </Link>
                  <Link className="text-sm font-medium underline" href="/cms/users">
                    Users
                  </Link>
                  <Link className="text-sm font-medium underline" href={`/${page.slug}`}>
                    View
                  </Link>
                  <button
                    type="button"
                    className="text-sm font-medium underline"
                    onClick={async () => {
                      try {
                        if (sessionToken) await logout({ sessionToken });
                      } finally {
                        clearCmsSessionToken();
                        window.location.href = "/cms/login";
                      }
                    }}
                  >
                    Sign out
                  </button>
                </div>
              </div>
              <div className="text-xs text-zinc-600 dark:text-zinc-400">
                ID: <span className="font-mono">{page._id}</span>
              </div>
            </header>

            <form
              onSubmit={onSave}
              className="mt-10 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950"
            >
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Title
              </span>
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Slug
              </span>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
              />
            </label>
            <label className="flex flex-col gap-1 sm:col-span-2">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Template
              </span>
              <select
                value={template}
                onChange={(e) => {
                  const next = e.target.value as TemplateKey;
                  setTemplate(next);
                  setOpenContainers({});
                  setOpenSections({});
                  setOpenFields({});
                  setLayerSelection(null);
                  if (next === "basic") {
                    setContent({});
                  } else {
                    setContent(coerceTemplateContent(next, content));
                  }
                }}
                className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
              >
                <option value="basic">{getTemplateLabel("basic")}</option>
                {Object.keys(templates).map((key) => (
                  <option key={key} value={key}>
                    {getTemplateLabel(key as TemplateKey)}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="mt-4 flex items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={published}
                onChange={(e) => setPublished(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700"
              />
              Published
            </label>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={undoInlineEdit}
                disabled={undoStackRef.current.length === 0}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
              >
                Undo
              </button>
              <button
                type="button"
                onClick={redoInlineEdit}
                disabled={redoStackRef.current.length === 0}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
              >
                Redo
              </button>
              <button
                type="submit"
                disabled={isSaving || Boolean(conflictWarning)}
                className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                {isSaving ? "Saving…" : "Save"}
              </button>
              <button
                type="button"
                className="text-sm font-medium text-red-700 underline dark:text-red-400"
                onClick={async () => {
                  if (!confirm(`Delete "${page.title}"?`)) return;
                  await remove({ sessionToken, id });
                  bumpCmsPreviewReload();
                  window.location.href = "/cms";
                }}
              >
                Delete
              </button>
            </div>
          </div>

          {hasUnsavedChanges ? (
            <div className="mt-3 text-sm text-amber-700 dark:text-amber-400">
              Unsaved changes in this editing session.
            </div>
          ) : null}

          {conflictWarning ? (
            <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
              <div>{conflictWarning}</div>
              <button
                type="button"
                className="mt-2 text-xs font-medium underline"
                onClick={() => {
                  if (!page) return;
                  const t = ((page.template as TemplateKey | undefined) ?? "basic") as TemplateKey;
                  const nextContent = coerceTemplateContent(t, page.content);
                  setTitle(page.title);
                  setSlug(page.slug);
                  setPublished(page.published);
                  setBody(page.body);
                  setTemplate(t);
                  setContent(nextContent);
                  setBaseUpdatedAt(page.updatedAt);
                  setSavedSnapshot(
                    makeSnapshot({
                      title: page.title,
                      slug: page.slug,
                      published: page.published,
                      body: page.body,
                      template: t,
                      content: nextContent,
                    }),
                  );
                  undoStackRef.current = [];
                  redoStackRef.current = [];
                  setOpenContainers({});
                  setConflictWarning(null);
                  setOpenSections({});
                  setOpenFields({});
                  setLayerSelection(null);
                }}
              >
                Reload latest server version
              </button>
            </div>
          ) : null}

          {inlineHint ? (
            <div className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">{inlineHint}</div>
          ) : null}

          {error ? (
            <div className="mt-3 text-sm text-red-600 dark:text-red-400">{error}</div>
          ) : null}

          {template !== "basic" ? (
            <div className="mt-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-semibold">{getTemplateLabel(template)} content</div>
                  <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    Structured fields defined by this template.
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAllPanelsOpen(true)}
                    className="inline-flex h-8 items-center justify-center rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
                  >
                    Expand all
                  </button>
                  <button
                    type="button"
                    onClick={() => setAllPanelsOpen(false)}
                    className="inline-flex h-8 items-center justify-center rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
                  >
                    Collapse all
                  </button>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap items-center gap-2">
                {sectionDefs.map((d) => (
                  <button
                    key={d.key}
                    type="button"
                    onClick={() => addSection(d.key)}
                    className="inline-flex h-8 items-center justify-center rounded-full border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
                  >
                    Add {d.label}
                  </button>
                ))}
              </div>

              {template === "drillVisualization" && drillTheme ? (
                <div className="mt-6 rounded-2xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-black">
                  <div className="text-sm font-semibold">Design simulation</div>
                  <div className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                    CaseFLEET visual tokens. Changes are reflected in live preview and persisted with page content.
                  </div>
                  {!isAdminEditor ? (
                    <div className="mt-2 text-xs text-amber-700 dark:text-amber-400">
                      Style controls are locked to admin users.
                    </div>
                  ) : null}
                  <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {DRILL_THEME_FIELDS.map((f) => (
                      <label key={f.key} className="flex flex-col gap-1">
                        <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">{f.label}</span>
                        {f.key === "preset" ? (
                          <select
                            value={drillTheme.preset}
                            onChange={(e) => setDrillThemeField("preset", e.target.value)}
                            disabled={!isAdminEditor}
                            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                          >
                            <option value="casefleet">CaseFLEET</option>
                          </select>
                        ) : (
                          <input
                            value={String(drillTheme[f.key] ?? "")}
                            onChange={(e) => setDrillThemeField(f.key, e.target.value)}
                            disabled={!isAdminEditor}
                            placeholder={f.placeholder}
                            className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                          />
                        )}
                      </label>
                    ))}
                  </div>
                </div>
              ) : null}

              <div className="mt-4 grid grid-cols-1 gap-3 xl:grid-cols-12">
                <div className="xl:col-span-4 rounded-xl border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black">
                  <div className="mb-2 flex items-center justify-between">
                    <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                      Layers
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => setAllPanelsOpen(true)}
                        className="inline-flex h-6 items-center justify-center rounded border border-zinc-200 bg-white px-2 text-[10px] font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
                      >
                        + all
                      </button>
                      <button
                        type="button"
                        onClick={() => setAllPanelsOpen(false)}
                        className="inline-flex h-6 items-center justify-center rounded border border-zinc-200 bg-white px-2 text-[10px] font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
                      >
                        - all
                      </button>
                    </div>
                  </div>
                  <div className="max-h-[62vh] overflow-y-auto pr-1">
                    {sectionContainers.map((container) => {
                      const sectionsInContainer = container.sectionIds
                        .map((sectionId) => sectionById.get(sectionId))
                        .filter((section): section is SectionInstance => Boolean(section));
                      const containerIsOpen = openContainers[container.key] ?? true;
                      const isContainerSelected =
                        layerSelection?.kind === "container" &&
                        layerSelection.containerKey === container.key;

                      return (
                        <div key={container.id} className="mb-1">
                          <div
                            className={`flex items-center gap-1 rounded px-1 py-0.5 ${
                              isContainerSelected
                                ? "bg-zinc-200 dark:bg-zinc-800"
                                : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => toggleContainer(container.key)}
                              className="inline-flex h-5 w-5 items-center justify-center rounded text-[11px] text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                              aria-label={containerIsOpen ? "Collapse container" : "Expand container"}
                            >
                              {containerIsOpen ? "▾" : "▸"}
                            </button>
                            <button
                              type="button"
                              onClick={() => setLayerSelection({ kind: "container", containerKey: container.key })}
                              className="flex min-w-0 flex-1 items-center justify-between text-left"
                            >
                              <span className="truncate text-xs font-medium">{container.label}</span>
                              <span className="ml-2 text-[10px] text-zinc-600 dark:text-zinc-400">
                                {sectionsInContainer.length}
                              </span>
                            </button>
                          </div>

                          {!containerIsOpen ? null : (
                            <div className="ml-5 mt-0.5 flex flex-col gap-0.5">
                              {sectionsInContainer.map((inst) => {
                                const def = defsByType.get(inst.type);
                                if (!def) return null;
                                const sectionIsOpen = openSections[inst.id] ?? true;
                                const isSectionSelected =
                                  layerSelection?.kind !== "container" &&
                                  layerSelection?.sectionId === inst.id;
                                const groups = getFieldGroupsForSection(inst);
                                return (
                                  <div key={inst.id}>
                                    <div
                                      className={`flex items-center gap-1 rounded px-1 py-0.5 ${
                                        isSectionSelected
                                          ? "bg-zinc-200 dark:bg-zinc-800"
                                          : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                                      }`}
                                    >
                                      <button
                                        type="button"
                                        onClick={() => toggleSection(inst.id)}
                                        className="inline-flex h-5 w-5 items-center justify-center rounded text-[11px] text-zinc-600 hover:bg-zinc-200 dark:text-zinc-300 dark:hover:bg-zinc-800"
                                        aria-label={sectionIsOpen ? "Collapse section" : "Expand section"}
                                      >
                                        {sectionIsOpen ? "▾" : "▸"}
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          setLayerSelection({
                                            kind: "section",
                                            containerKey: container.key,
                                            sectionId: inst.id,
                                          })
                                        }
                                        className="min-w-0 flex-1 truncate text-left text-xs"
                                      >
                                        {inst.label ?? def.label}
                                      </button>
                                    </div>

                                    {!sectionIsOpen ? null : (
                                      <div className="ml-5 mt-0.5 flex flex-col gap-0.5">
                                        {groups.map((group) => {
                                          const mediaMap = coerceSectionMediaMap(inst.data._media);
                                          const mediaCount = (mediaMap[group.key] ?? []).length;
                                          const isGroupSelected =
                                            layerSelection?.kind === "group" &&
                                            layerSelection.sectionId === inst.id &&
                                            layerSelection.groupKey === group.key;
                                          return (
                                            <button
                                              key={`${inst.id}.${group.key}`}
                                              type="button"
                                              onClick={() =>
                                                setLayerSelection({
                                                  kind: "group",
                                                  containerKey: container.key,
                                                  sectionId: inst.id,
                                                  groupKey: group.key,
                                                })
                                              }
                                              className={`flex items-center justify-between rounded px-1 py-0.5 text-left text-[11px] ${
                                                isGroupSelected
                                                  ? "bg-zinc-200 dark:bg-zinc-800"
                                                  : "hover:bg-zinc-100 dark:hover:bg-zinc-900"
                                              }`}
                                            >
                                              <span className="truncate">{group.label}</span>
                                              <span className="ml-2 text-[10px] text-zinc-600 dark:text-zinc-400">
                                                {group.fields.length}
                                                {group.allowImageComponents ? `+${mediaCount}` : ""}
                                              </span>
                                            </button>
                                          );
                                        })}
                                      </div>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="xl:col-span-8 rounded-xl border border-zinc-200 bg-white p-3 dark:border-zinc-800 dark:bg-zinc-950">
                  {!selectedContainer ? (
                    <div className="text-xs text-zinc-600 dark:text-zinc-400">Select a layer to edit properties.</div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                          {layerSelection?.kind === "group"
                            ? "Group Properties"
                            : layerSelection?.kind === "section"
                              ? "Section Properties"
                              : "Container Properties"}
                        </div>
                        <div className="text-[11px] text-zinc-600 dark:text-zinc-400">
                          {selectedContainer.label}
                        </div>
                      </div>

                      {layerSelection?.kind === "container" || !layerSelection ? (
                        <div className="flex flex-col gap-3">
                          <label className="flex flex-col gap-1">
                            <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                              Container Name
                            </span>
                            <input
                              value={selectedContainer.label}
                              onChange={(e) => renameContainerLabel(selectedContainer.key, e.target.value)}
                              className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                            />
                          </label>
                          <div className="flex flex-wrap gap-1.5">
                            {sectionDefs
                              .filter((d) => {
                                const containerDef = containerDefs.find((def) => def.key === selectedContainer.key);
                                if (!containerDef?.allowedSectionTypes?.length) return true;
                                return containerDef.allowedSectionTypes.includes(d.key);
                              })
                              .map((d) => (
                                <button
                                  key={d.key}
                                  type="button"
                                  onClick={() => addSection(d.key, selectedContainer.key)}
                                  className="inline-flex h-7 items-center justify-center rounded border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-900 hover:bg-zinc-100 dark:border-zinc-800 dark:bg-black dark:text-zinc-50 dark:hover:bg-zinc-900"
                                >
                                  Add {d.label}
                                </button>
                              ))}
                          </div>
                          <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black">
                            <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                              Sections
                            </div>
                            <div className="flex flex-col gap-1">
                              {selectedSectionsInContainer.map((section, index) => {
                                const def = defsByType.get(section.type);
                                if (!def) return null;
                                return (
                                  <div key={section.id} className="flex items-center gap-1 rounded border border-zinc-200 bg-white px-2 py-1 dark:border-zinc-800 dark:bg-zinc-950">
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setLayerSelection({
                                          kind: "section",
                                          containerKey: selectedContainer.key,
                                          sectionId: section.id,
                                        })
                                      }
                                      className="min-w-0 flex-1 truncate text-left text-xs"
                                    >
                                      {section.label ?? def.label}
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === 0}
                                      onClick={() => moveSectionWithinContainer(selectedContainer.key, section.id, -1)}
                                      className="h-6 rounded border border-zinc-200 px-2 text-[11px] disabled:opacity-50 dark:border-zinc-800"
                                    >
                                      ↑
                                    </button>
                                    <button
                                      type="button"
                                      disabled={index === selectedSectionsInContainer.length - 1}
                                      onClick={() => moveSectionWithinContainer(selectedContainer.key, section.id, 1)}
                                      className="h-6 rounded border border-zinc-200 px-2 text-[11px] disabled:opacity-50 dark:border-zinc-800"
                                    >
                                      ↓
                                    </button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ) : null}

                      {(() => {
                        const activeSelection = layerSelection;
                        if (!activeSelection || activeSelection.kind === "container") return null;

                        const section = sectionById.get(activeSelection.sectionId);
                        if (!section) {
                          return (
                            <div className="text-xs text-zinc-600 dark:text-zinc-400">
                              Select a section in the layer tree.
                            </div>
                          );
                        }
                        const def = defsByType.get(section.type);
                        if (!def) {
                          return (
                            <div className="text-xs text-zinc-600 dark:text-zinc-400">
                              Unknown section type.
                            </div>
                          );
                        }
                        const groups = getFieldGroupsForSection(section);
                        const targetGroupKey =
                          activeSelection.kind === "group"
                            ? activeSelection.groupKey
                            : groups[0]?.key;
                        const group = groups.find((item) => item.key === targetGroupKey) ?? groups[0];
                        if (!group) {
                          return (
                            <div className="text-xs text-zinc-600 dark:text-zinc-400">
                              No groups configured for this section.
                            </div>
                          );
                        }

                        const sectionValue = section.data;
                        const mediaMap = coerceSectionMediaMap(sectionValue._media);
                        const mediaItems = mediaMap[group.key] ?? [];
                        const fieldIsOpenDefault = true;

                        const updateSectionData = (
                          updater: (prevData: Record<string, unknown>) => Record<string, unknown>,
                        ) => {
                          const next = (sectionInstances ?? []).map((s) =>
                            s.id === section.id ? { ...s, data: updater(s.data ?? {}) } : s,
                          );
                          setSectionInstances(next);
                        };

                        const updateGroupMedia = (
                          groupKey: string,
                          updater: (items: SectionMediaItem[]) => SectionMediaItem[],
                        ) => {
                          updateSectionData((prevData) => {
                            const currentMap = coerceSectionMediaMap(prevData._media);
                            const current = currentMap[groupKey] ?? [];
                            return {
                              ...prevData,
                              _media: {
                                ...currentMap,
                                [groupKey]: updater(current),
                              },
                            };
                          });
                        };

                        return (
                          <div className="flex flex-col gap-3">
                            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black">
                              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                Section
                              </div>
                              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                <input
                                  value={section.label ?? ""}
                                  onChange={(e) => renameSectionLabel(section.id, e.target.value)}
                                  placeholder={def.label}
                                  className="h-8 rounded-lg border border-zinc-200 bg-white px-2 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                                />
                                <div className="flex items-center gap-1">
                                  <button
                                    type="button"
                                    onClick={() => duplicateSection(section.id)}
                                    className="h-8 rounded border border-zinc-200 px-2 text-[11px] dark:border-zinc-800"
                                  >
                                    Duplicate
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => removeSection(section.id)}
                                    className="h-8 rounded border border-red-200 px-2 text-[11px] text-red-700 dark:border-red-900 dark:text-red-400"
                                  >
                                    Delete
                                  </button>
                                  <select
                                    value={selectedContainer.key}
                                    onChange={(e) => moveSectionToContainer(section.id, e.target.value)}
                                    className="h-8 rounded border border-zinc-200 bg-white px-2 text-[11px] outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                                  >
                                    {containerDefs.map((target) => (
                                      <option key={target.key} value={target.key}>
                                        {target.label}
                                      </option>
                                    ))}
                                  </select>
                                </div>
                              </div>
                            </div>

                            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black">
                              <div className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                Groups
                              </div>
                              <div className="flex flex-wrap gap-1">
                                {groups.map((g) => {
                                  const isActive = g.key === group.key;
                                  return (
                                    <button
                                      key={g.key}
                                      type="button"
                                      onClick={() =>
                                        setLayerSelection({
                                          kind: "group",
                                          containerKey: selectedContainer.key,
                                          sectionId: section.id,
                                          groupKey: g.key,
                                        })
                                      }
                                      className={`h-7 rounded px-2 text-[11px] ${
                                        isActive
                                          ? "bg-zinc-900 text-white dark:bg-zinc-100 dark:text-black"
                                          : "border border-zinc-200 bg-white text-zinc-900 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50"
                                      }`}
                                    >
                                      {g.label}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="rounded-lg border border-zinc-200 bg-zinc-50 p-2 dark:border-zinc-800 dark:bg-black">
                              <div className="mb-2 flex items-center justify-between">
                                <div className="text-[11px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                  {group.label}
                                </div>
                                <div className="flex items-center gap-1">
                                  {group.allowImageComponents ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() =>
                                          updateGroupMedia(group.key, (items) => [
                                            ...items,
                                            {
                                              id: `${group.key}-${Date.now().toString(36)}-${Math.random()
                                                .toString(36)
                                                .slice(2, 6)}`,
                                              url: "",
                                              alt: "",
                                              caption: "",
                                            },
                                          ])
                                        }
                                        className="h-6 rounded border border-zinc-200 bg-white px-2 text-[10px] dark:border-zinc-800 dark:bg-zinc-950"
                                      >
                                        + sub
                                      </button>
                                      <button
                                        type="button"
                                        disabled={mediaItems.length === 0}
                                        onClick={() =>
                                          updateGroupMedia(group.key, (items) => items.slice(0, -1))
                                        }
                                        className="h-6 rounded border border-zinc-200 bg-white px-2 text-[10px] disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950"
                                      >
                                        - sub
                                      </button>
                                    </>
                                  ) : null}
                                </div>
                              </div>

                              {group.allowImageComponents && mediaItems.length > 0 ? (
                                <div className="mb-2 flex flex-col gap-2">
                                  {mediaItems.map((item) => (
                                    <div key={item.id} className="rounded border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
                                      <div className="mb-1 flex items-center justify-between">
                                        <div className="text-[10px] font-semibold uppercase tracking-wide text-zinc-600 dark:text-zinc-400">
                                          Sub Component
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() =>
                                            updateGroupMedia(group.key, (items) =>
                                              items.filter((x) => x.id !== item.id),
                                            )
                                          }
                                          className="text-[10px] font-medium text-red-700 underline dark:text-red-400"
                                        >
                                          Remove
                                        </button>
                                      </div>
                                      <TemplateImageField
                                        sessionToken={sessionToken}
                                        value={item.url}
                                        placeholder="https://..."
                                        disabled={isUploadingTemplateImage}
                                        error={templateImageUploadError}
                                        onChange={(nextUrl) =>
                                          updateGroupMedia(group.key, (items) =>
                                            items.map((x) =>
                                              x.id === item.id ? { ...x, url: nextUrl } : x,
                                            ),
                                          )
                                        }
                                        onUpload={uploadImage}
                                      />
                                    </div>
                                  ))}
                                </div>
                              ) : null}

                              <div className="flex flex-col gap-2">
                                {group.fields.map((f: TemplateField) => {
                                  const v = sectionValue ? sectionValue[f.key] : undefined;
                                  const fieldKey = `${section.id}.${f.key}`;
                                  const fieldIsOpen = openFields[fieldKey] ?? fieldIsOpenDefault;
                                  const summary =
                                    f.type === "stringList"
                                      ? Array.isArray(v)
                                        ? `${v.length} items`
                                        : "0 items"
                                      : typeof v === "string"
                                        ? v.trim()
                                          ? v
                                              .trim()
                                              .replaceAll(/<[^>]+>/g, "")
                                              .replaceAll(/\s+/g, " ")
                                              .slice(0, 60)
                                          : "—"
                                        : "—";

                                  const setSectionField = (value: unknown) => {
                                    updateSectionData((prevData) => ({ ...prevData, [f.key]: value }));
                                  };

                                  return (
                                    <div key={f.key} className="rounded border border-zinc-200 bg-white p-2 dark:border-zinc-800 dark:bg-zinc-950">
                                      <button
                                        type="button"
                                        className="flex w-full items-center justify-between text-left"
                                        onClick={() => toggleField(section.id, f.key)}
                                      >
                                        <div className="min-w-0">
                                          <div className="text-xs font-semibold">{f.label}</div>
                                          <div className="truncate text-[11px] text-zinc-600 dark:text-zinc-400">
                                            {summary}
                                          </div>
                                        </div>
                                        <div className="text-[11px] text-zinc-600 dark:text-zinc-400">
                                          {fieldIsOpen ? "Hide" : "Show"}
                                        </div>
                                      </button>

                                      {!fieldIsOpen ? null : (
                                        <div className="mt-2">
                                          {f.type === "text" ? (
                                            <RichTextEditor
                                              value={typeof v === "string" ? v : ""}
                                              onChange={setSectionField}
                                              placeholder={f.placeholder}
                                              minHeightClassName="min-h-[140px]"
                                            />
                                          ) : f.type === "image" ? (
                                            <TemplateImageField
                                              sessionToken={sessionToken}
                                              value={typeof v === "string" ? v : ""}
                                              placeholder={f.placeholder}
                                              disabled={isUploadingTemplateImage}
                                              error={templateImageUploadError}
                                              onChange={setSectionField}
                                              onUpload={uploadImage}
                                            />
                                          ) : f.type === "stringList" ? (
                                            <textarea
                                              value={
                                                Array.isArray(v)
                                                  ? v.filter((x) => typeof x === "string").join("\n")
                                                  : ""
                                              }
                                              onChange={(e) =>
                                                setSectionField(
                                                  e.target.value
                                                    .split("\n")
                                                    .map((s) => s.trim())
                                                    .filter(Boolean),
                                                )
                                              }
                                              placeholder={f.placeholder}
                                              className="min-h-[96px] w-full rounded border border-zinc-200 bg-white p-2 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                                            />
                                          ) : (
                                            <input
                                              value={typeof v === "string" ? v : ""}
                                              onChange={(e) => setSectionField(e.target.value)}
                                              placeholder={f.placeholder}
                                              className="h-8 w-full rounded border border-zinc-200 bg-white px-2 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
                                            />
                                          )}
                                        </div>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <label className="mt-6 flex flex-col gap-1">
              <span className="text-xs font-medium text-zinc-600 dark:text-zinc-400">
                Body
              </span>
              <RichTextEditor value={body} onChange={setBody} placeholder="Write something…" />
            </label>
          )}
            </form>
        </div>

        <aside className="min-h-0 w-full border-t border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950 lg:w-1/2 lg:border-l lg:border-t-0">
          <div className="flex h-full min-h-0 flex-col">
            <div className="flex items-center justify-between gap-4 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <div className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">
                Live preview
              </div>
              <div className="text-right text-[11px] text-zinc-600 dark:text-zinc-400">
                <div>
                  {inlineEditingEnabled ? "Inline edit: on" : "Inline edit: off"} •{" "}
                  {canUseInlineStyleTools ? "Style tools: admin" : "Style tools: limited"}
                </div>
                <div>
                  {previewLatencyMs !== null ? `Latency ${previewLatencyMs}ms` : "Latency --"} •{" "}
                  {previewUpdatesPerMin}/min
                </div>
              </div>
            </div>
            <div className="min-h-0 flex-1">
              <iframe
                ref={iframeRef}
                src="/cms/preview"
                className="h-full w-full bg-white dark:bg-black"
                onLoad={() => {
                  // In case the iframe loads before we receive the ready message.
                  sendPreviewUpdate();
                }}
              />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

function TemplateImageField({
  sessionToken,
  value,
  placeholder,
  disabled,
  error,
  onChange,
  onUpload,
}: {
  sessionToken: string;
  value: string;
  placeholder?: string;
  disabled: boolean;
  error: string | null;
  onChange: (nextUrl: string) => void;
  onUpload: (file: File) => Promise<string>;
}) {
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);
  const trimmed = value.trim();
  const hasImage = Boolean(trimmed);
  const [isLibraryOpen, setIsLibraryOpen] = React.useState(false);

  return (
    <div className="flex flex-col gap-3">
      {hasImage ? (
        <div className="overflow-hidden rounded-2xl border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-black">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={trimmed} alt="" className="h-48 w-full object-cover" />
        </div>
      ) : (
        <div className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 p-6 text-xs text-zinc-600 dark:border-zinc-800 dark:bg-black dark:text-zinc-400">
          No image set.
        </div>
      )}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => setIsLibraryOpen(true)}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
        >
          Browse…
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          className="hidden"
          onChange={async (e) => {
            const file = e.target.files?.[0] ?? null;
            e.target.value = "";
            if (!file) return;
            const url = await onUpload(file);
            onChange(url);
          }}
        />
        <button
          type="button"
          disabled={disabled}
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex h-10 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
        >
          {disabled ? "Uploading…" : "Upload"}
        </button>
        {hasImage ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex h-10 shrink-0 items-center justify-center rounded-full px-4 text-sm font-medium text-red-700 hover:bg-red-50 dark:text-red-400 dark:hover:bg-zinc-900"
          >
            Clear
          </button>
        ) : null}
      </div>

      {error ? <div className="text-xs text-red-600 dark:text-red-400">{error}</div> : null}

      <MediaLibraryModal
        sessionToken={sessionToken}
        open={isLibraryOpen}
        onClose={() => setIsLibraryOpen(false)}
        onSelectUrl={(url) => onChange(url)}
      />
    </div>
  );
}

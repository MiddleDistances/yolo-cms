"use client";

import * as React from "react";
import { emitCmsTelemetry } from "@/lib/cmsTelemetry";
import { isTemplateKey, RenderTemplate, type TemplateKey } from "@/lib/templates";
import { CmsPreviewFloatingToolbar } from "@/lib/templates/cmsPreviewBridge";

type PreviewState = {
  template?: string;
  title?: string;
  slug?: string;
  body?: string;
  content?: unknown;
  inlineEditing?: {
    enabled?: boolean;
    canStyle?: boolean;
  };
  _previewMeta?: {
    msgId?: number;
    sentAt?: number;
  };
};

export default function CmsPreviewPage() {
  const [state, setState] = React.useState<PreviewState>({});

  React.useEffect(() => {
    type CmsPreviewMessage =
      | { type: "cmsPreviewUpdate"; payload?: PreviewState }
      | { type: string; payload?: unknown };

    function onMessage(e: MessageEvent) {
      if (e.origin !== window.location.origin) return;
      if (!e.data || typeof e.data !== "object") return;
      const data = e.data as CmsPreviewMessage;
      if (data.type === "cmsPreviewUpdate") {
        const payload = (data.payload ?? {}) as PreviewState;
        setState(payload);
        const msgId =
          typeof payload._previewMeta?.msgId === "number" ? payload._previewMeta.msgId : undefined;
        if (msgId !== undefined) {
          window.parent.postMessage(
            { type: "cmsPreviewApplied", payload: { msgId, appliedAt: Date.now() } },
            window.location.origin,
          );
          emitCmsTelemetry("preview_update_applied", { msgId });
        }
      }
    }

    window.addEventListener("message", onMessage);
    window.parent.postMessage({ type: "cmsPreviewReady" }, window.location.origin);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const rawTemplate = typeof state.template === "string" ? state.template : "";
  const template: TemplateKey | undefined =
    rawTemplate === "basic" ? "basic" : isTemplateKey(rawTemplate) ? rawTemplate : undefined;
  const fallback = (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900">
      <div className="mx-auto w-full max-w-3xl">
        <div className="text-xs text-zinc-600">Preview</div>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">{state.title || "Untitled"}</h1>
        <div className="mt-2 text-sm text-zinc-600">/{state.slug || ""}</div>
        <pre className="mt-8 whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-white p-4 text-sm leading-6">
          {state.body || " "}
        </pre>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen">
      <RenderTemplate template={template} content={state.content} fallback={fallback} preview />
      <CmsPreviewFloatingToolbar
        enabled={Boolean(state.inlineEditing?.enabled)}
        canStyle={Boolean(state.inlineEditing?.canStyle)}
        template={template}
      />
    </div>
  );
}

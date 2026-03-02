import * as React from "react";
import { RichHtml, RichSpan, coerceToHtml, sanitizeRichHtml } from "@/components/RichTextEditor";
import { isInlineEditingEnabled } from "@/lib/cmsFlags";

type CmsFieldRef = {
  sectionId: string;
  fieldKey: string;
  itemIndex?: number;
};

type InlineEditPayload = CmsFieldRef & {
  value: string;
  format?: "text" | "html";
};

function postPreviewMessage(message: { type: string; payload: unknown }) {
  if (typeof window === "undefined") return;
  window.parent?.postMessage(message, window.location.origin);
}

function postSelect(payload: CmsFieldRef) {
  postPreviewMessage({ type: "cmsSelect", payload });
}

function postInlineEdit(payload: InlineEditPayload) {
  postPreviewMessage({ type: "cmsInlineEdit", payload });
}

function normalizeInlineValue(value: string, multiline: boolean) {
  let next = value.replace(/\u00a0/g, " ").replace(/\r\n/g, "\n");
  if (!multiline) next = next.replace(/\n+/g, " ");
  return next;
}

function toInlineSafeHtml(value: string) {
  const html = coerceToHtml(value);
  const safe = typeof window === "undefined" ? html : sanitizeRichHtml(html);
  return safe
    .replaceAll(/<\/?p>/gi, "")
    .replaceAll(/<p><\/p>/gi, "")
    .replaceAll(/<\/p>\s*<p>/gi, "<br>");
}

function closestEditable(el: EventTarget | null) {
  if (!(el instanceof Node)) return null;
  const host = el instanceof HTMLElement ? el : el.parentElement;
  if (!host) return null;
  const editable = host.closest<HTMLElement>("[data-cms-editable='1']");
  return editable;
}

function parseEditableRef(el: HTMLElement): CmsFieldRef | null {
  const sectionId = el.dataset.cmsSectionId?.trim() ?? "";
  const fieldKey = el.dataset.cmsFieldKey?.trim() ?? "";
  const rawIdx = el.dataset.cmsItemIndex;
  const itemIndex =
    rawIdx !== undefined && rawIdx !== "" && Number.isFinite(Number(rawIdx))
      ? Number(rawIdx)
      : undefined;
  if (!sectionId || !fieldKey) return null;
  return { sectionId, fieldKey, itemIndex };
}

function commitFromEditable(el: HTMLElement) {
  const ref = parseEditableRef(el);
  if (!ref) return;
  const rich = el.dataset.cmsRich === "1";

  if (rich) {
    const safeHtml = sanitizeRichHtml(el.innerHTML || "");
    postInlineEdit({ ...ref, value: safeHtml, format: "html" });
    return;
  }

  const multiline = el.dataset.cmsMultiline === "1";
  const nextValue = normalizeInlineValue(el.innerText ?? "", multiline);
  postInlineEdit({ ...ref, value: nextValue, format: "text" });
}

function isSelectionInside(el: HTMLElement) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const anchor = sel.anchorNode;
  if (!anchor) return false;
  return el.contains(anchor);
}

function getSelectionRect() {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  const rect = range.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return null;
  return rect;
}

function execCommand(command: string, value?: string) {
  try {
    return document.execCommand(command, false, value);
  } catch {
    return false;
  }
}

function wrapSelectionStyle(styleProp: string, styleValue: string) {
  const sel = window.getSelection();
  if (!sel || sel.rangeCount === 0) return false;
  const range = sel.getRangeAt(0);
  if (range.collapsed) return false;

  const span = document.createElement("span");
  span.style.setProperty(styleProp, styleValue);

  try {
    range.surroundContents(span);
  } catch {
    const frag = range.extractContents();
    span.appendChild(frag);
    range.insertNode(span);
  }

  sel.removeAllRanges();
  const nextRange = document.createRange();
  nextRange.selectNodeContents(span);
  sel.addRange(nextRange);
  return true;
}

export function CmsSelectable({
  enabled,
  sectionId,
  fieldKey,
  itemIndex,
  children,
  className,
}: {
  enabled: boolean;
  sectionId: string;
  fieldKey: string;
  itemIndex?: number;
  children: React.ReactNode;
  className?: string;
}) {
  if (!enabled) return <>{children}</>;

  return (
    <span
      role="button"
      tabIndex={0}
      data-cms-editable="1"
      data-cms-section-id={sectionId}
      data-cms-field-key={fieldKey}
      data-cms-item-index={itemIndex !== undefined ? String(itemIndex) : undefined}
      className={[
        "inline-block cursor-pointer hover:outline hover:outline-2 hover:outline-blue-500 hover:outline-offset-2",
        className ?? "",
      ].join(" ")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        postSelect({ sectionId, fieldKey, itemIndex });
      }}
      onKeyDown={(e) => {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        postSelect({ sectionId, fieldKey, itemIndex });
      }}
    >
      {children}
    </span>
  );
}

export function CmsInlineText({
  enabled,
  sectionId,
  fieldKey,
  itemIndex,
  value,
  className,
  as = "span",
  multiline = false,
  rich,
  canStyle = true,
}: {
  enabled: boolean;
  sectionId: string;
  fieldKey: string;
  itemIndex?: number;
  value: string;
  className?: string;
  as?: "span" | "div";
  multiline?: boolean;
  rich?: boolean;
  canStyle?: boolean;
}) {
  const effectiveEnabled = enabled && isInlineEditingEnabled();
  const text = typeof value === "string" ? value : "";
  const richMode = rich ?? multiline;

  if (!enabled) {
    if (!richMode) return <>{text}</>;
    if (as === "div") {
      return <RichHtml html={text} className={className} />;
    }
    return <RichSpan html={toInlineSafeHtml(text)} className={className} />;
  }

  if (!effectiveEnabled) {
    const display =
      !richMode ? (
        text
      ) : as === "div" ? (
        <RichHtml html={text} className={className} />
      ) : (
        <RichSpan html={toInlineSafeHtml(text)} className={className} />
      );
    return (
      <CmsSelectable
        enabled
        sectionId={sectionId}
        fieldKey={fieldKey}
        itemIndex={itemIndex}
        className={className}
      >
        {display}
      </CmsSelectable>
    );
  }

  const Tag = as;
  const normalizedInitial = normalizeInlineValue(text, multiline);
  const initialHtml = toInlineSafeHtml(text);

  return (
    <Tag
      data-cms-editable="1"
      data-cms-section-id={sectionId}
      data-cms-field-key={fieldKey}
      data-cms-item-index={itemIndex !== undefined ? String(itemIndex) : undefined}
      data-cms-multiline={multiline ? "1" : "0"}
      data-cms-rich={richMode ? "1" : "0"}
      data-cms-style-enabled={canStyle ? "1" : "0"}
      contentEditable
      suppressContentEditableWarning
      className={[
        "cursor-text rounded-[4px] outline-none hover:outline hover:outline-2 hover:outline-blue-500 hover:outline-offset-2 focus:outline focus:outline-2 focus:outline-blue-600 focus:outline-offset-2",
        multiline ? "whitespace-pre-wrap" : "",
        className ?? "",
      ].join(" ")}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        postSelect({ sectionId, fieldKey, itemIndex });
      }}
      onFocus={() => {
        postSelect({ sectionId, fieldKey, itemIndex });
      }}
      onBlur={(e) => {
        const el = e.currentTarget as HTMLElement;
        if (richMode) {
          const safeHtml = sanitizeRichHtml(el.innerHTML || "");
          const baseline = sanitizeRichHtml(initialHtml);
          if (safeHtml !== baseline) {
            postInlineEdit({ sectionId, fieldKey, itemIndex, value: safeHtml, format: "html" });
          }
          return;
        }

        const raw = el.innerText ?? "";
        const nextValue = normalizeInlineValue(raw, multiline);
        if (nextValue !== normalizedInitial) {
          postInlineEdit({ sectionId, fieldKey, itemIndex, value: nextValue, format: "text" });
        }
      }}
      onKeyDown={(e) => {
        if (!multiline && e.key === "Enter") {
          e.preventDefault();
          (e.currentTarget as HTMLElement).blur();
          return;
        }

        if (e.key === "Escape") {
          e.preventDefault();
          const el = e.currentTarget as HTMLElement;
          if (richMode) {
            el.innerHTML = initialHtml;
          } else {
            el.innerText = normalizedInitial;
          }
          el.blur();
        }
      }}
      {...(richMode ? { dangerouslySetInnerHTML: { __html: initialHtml } } : {})}
    >
      {richMode ? undefined : text}
    </Tag>
  );
}

export function CmsPreviewFloatingToolbar({
  enabled,
  canStyle,
  template,
}: {
  enabled: boolean;
  canStyle: boolean;
  template?: string;
}) {
  const [activeEditable, setActiveEditable] = React.useState<HTMLElement | null>(null);
  const [position, setPosition] = React.useState<{ top: number; left: number } | null>(null);
  const [themeTokenKey, setThemeTokenKey] = React.useState("primaryColor");
  const [themeTokenColor, setThemeTokenColor] = React.useState("#4f48e4");
  const [themeBaseFontSize, setThemeBaseFontSize] = React.useState("16px");

  const updatePosition = React.useCallback(() => {
    if (!enabled || !activeEditable) {
      setPosition(null);
      return;
    }
    if (!document.contains(activeEditable)) {
      setActiveEditable(null);
      setPosition(null);
      return;
    }

    const selectionRect = isSelectionInside(activeEditable) ? getSelectionRect() : null;
    const rect = selectionRect ?? activeEditable.getBoundingClientRect();
    if (!rect) {
      setPosition(null);
      return;
    }

    setPosition({
      top: Math.max(8, rect.top + window.scrollY - 44),
      left: Math.max(8, rect.left + window.scrollX),
    });
  }, [enabled, activeEditable]);

  React.useEffect(() => {
    if (!enabled) {
      setActiveEditable(null);
      setPosition(null);
      return;
    }

    function refreshActive(target?: EventTarget | null) {
      const candidate = target ? closestEditable(target) : null;
      if (candidate && candidate.dataset.cmsRich === "1") {
        setActiveEditable(candidate);
      } else if (!candidate) {
        const sel = window.getSelection();
        const node = sel?.anchorNode ?? null;
        const fromSel = closestEditable(node);
        if (fromSel && fromSel.dataset.cmsRich === "1") {
          setActiveEditable(fromSel);
          return;
        }
        setActiveEditable(null);
      } else {
        setActiveEditable(null);
      }
    }

    const onSelectionChange = () => {
      refreshActive();
      updatePosition();
    };
    const onFocusIn = (e: FocusEvent) => {
      refreshActive(e.target);
      updatePosition();
    };
    const onMouseUp = (e: MouseEvent) => {
      refreshActive(e.target);
      updatePosition();
    };
    const onKeyUp = () => {
      updatePosition();
    };
    const onScrollOrResize = () => {
      updatePosition();
    };
    const onShortcut = (e: KeyboardEvent) => {
      if (!activeEditable) return;
      if (!isSelectionInside(activeEditable)) return;
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "b") {
        e.preventDefault();
        execCommand("bold");
        commitFromEditable(activeEditable);
      }
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "i") {
        e.preventDefault();
        execCommand("italic");
        commitFromEditable(activeEditable);
      }
      if (e.key === "Escape") {
        setActiveEditable(null);
        setPosition(null);
      }
    };

    document.addEventListener("selectionchange", onSelectionChange);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("mouseup", onMouseUp);
    document.addEventListener("keyup", onKeyUp);
    document.addEventListener("keydown", onShortcut);
    window.addEventListener("scroll", onScrollOrResize, true);
    window.addEventListener("resize", onScrollOrResize);

    return () => {
      document.removeEventListener("selectionchange", onSelectionChange);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("keyup", onKeyUp);
      document.removeEventListener("keydown", onShortcut);
      window.removeEventListener("scroll", onScrollOrResize, true);
      window.removeEventListener("resize", onScrollOrResize);
    };
  }, [enabled, updatePosition, activeEditable]);

  React.useEffect(() => {
    updatePosition();
  }, [activeEditable, updatePosition]);

  const commitActive = React.useCallback(() => {
    if (!activeEditable) return;
    commitFromEditable(activeEditable);
  }, [activeEditable]);

  if (!enabled || !activeEditable || !position) return null;

  const styleAllowed = canStyle && activeEditable.dataset.cmsStyleEnabled === "1";

  function onBold() {
    execCommand("bold");
    commitActive();
  }

  function onItalic() {
    execCommand("italic");
    commitActive();
  }

  function onLink() {
    const raw = window.prompt("Enter URL", "https://");
    const url = raw?.trim() ?? "";
    if (!url) return;
    execCommand("createLink", url);
    commitActive();
  }

  function onUnlink() {
    execCommand("unlink");
    commitActive();
  }

  function onColor(color: string) {
    if (!styleAllowed) return;
    wrapSelectionStyle("color", color);
    commitActive();
    postPreviewMessage({
      type: "cmsInlineStyleApplied",
      payload: { style: "color", value: color },
    });
  }

  function onFontSize(size: string) {
    if (!styleAllowed) return;
    wrapSelectionStyle("font-size", size);
    commitActive();
    postPreviewMessage({
      type: "cmsInlineStyleApplied",
      payload: { style: "font-size", value: size },
    });
  }

  function onThemeColorApply() {
    if (template !== "drillVisualization" || !canStyle) return;
    postPreviewMessage({
      type: "cmsThemeTokenEdit",
      payload: { key: themeTokenKey, value: themeTokenColor },
    });
  }

  function onThemeColorReset() {
    if (template !== "drillVisualization" || !canStyle) return;
    const defaults: Record<string, string> = {
      primaryColor: "#4f48e4",
      secondaryColor: "#6962e8",
      textColor: "#111827",
      textMutedColor: "#5b6474",
      backgroundColor: "#ffffff",
    };
    const resetValue = defaults[themeTokenKey] ?? "#4f48e4";
    setThemeTokenColor(resetValue);
    postPreviewMessage({
      type: "cmsThemeTokenEdit",
      payload: { key: themeTokenKey, value: resetValue },
    });
  }

  function onThemeFontApply() {
    if (template !== "drillVisualization" || !canStyle) return;
    postPreviewMessage({
      type: "cmsThemeTokenEdit",
      payload: { key: "baseFontSize", value: themeBaseFontSize },
    });
  }

  function onThemeFontReset() {
    if (template !== "drillVisualization" || !canStyle) return;
    setThemeBaseFontSize("16px");
    postPreviewMessage({
      type: "cmsThemeTokenEdit",
      payload: { key: "baseFontSize", value: "16px" },
    });
  }

  return (
    <div
      className="fixed z-[90] flex flex-wrap items-center gap-2 rounded-lg border border-zinc-200 bg-white px-2 py-1 text-xs shadow-lg"
      style={{ top: `${position.top}px`, left: `${position.left}px` }}
      onMouseDown={(e) => {
        // Keep focus in contentEditable while toolbar is used.
        e.preventDefault();
      }}
    >
      <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onBold}>
        Bold
      </button>
      <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onItalic}>
        Italic
      </button>
      <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onLink}>
        Link
      </button>
      <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onUnlink}>
        Unlink
      </button>

      {styleAllowed ? (
        <>
          <span className="ml-1 text-[10px] text-zinc-500">Text</span>
          <select
            value={""}
            onChange={(e) => {
              if (!e.target.value) return;
              onFontSize(e.target.value);
              e.target.value = "";
            }}
            className="h-7 rounded border border-zinc-200 bg-white px-1"
          >
            <option value="">Size</option>
            <option value="12px">12</option>
            <option value="14px">14</option>
            <option value="16px">16</option>
            <option value="18px">18</option>
            <option value="20px">20</option>
            <option value="24px">24</option>
          </select>
          <input
            type="color"
            value={themeTokenColor}
            onChange={(e) => {
              setThemeTokenColor(e.target.value);
              onColor(e.target.value);
            }}
            className="h-7 w-7 rounded border border-zinc-200"
            aria-label="Text color"
          />
        </>
      ) : null}

      {template === "drillVisualization" && canStyle ? (
        <>
          <span className="ml-2 text-[10px] text-zinc-500">Theme</span>
          <select
            value={themeTokenKey}
            onChange={(e) => setThemeTokenKey(e.target.value)}
            className="h-7 rounded border border-zinc-200 bg-white px-1"
          >
            <option value="primaryColor">Primary</option>
            <option value="secondaryColor">Secondary</option>
            <option value="textColor">Text</option>
            <option value="textMutedColor">Muted text</option>
            <option value="backgroundColor">Background</option>
          </select>
          <input
            type="color"
            value={themeTokenColor}
            onChange={(e) => setThemeTokenColor(e.target.value)}
            className="h-7 w-7 rounded border border-zinc-200"
            aria-label="Theme color"
          />
          <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onThemeColorApply}>
            Apply
          </button>
          <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onThemeColorReset}>
            Reset
          </button>

          <select
            value={themeBaseFontSize}
            onChange={(e) => setThemeBaseFontSize(e.target.value)}
            className="h-7 rounded border border-zinc-200 bg-white px-1"
          >
            <option value="14px">14px</option>
            <option value="15px">15px</option>
            <option value="16px">16px</option>
            <option value="18px">18px</option>
            <option value="20px">20px</option>
          </select>
          <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onThemeFontApply}>
            Font
          </button>
          <button type="button" className="rounded px-2 py-1 hover:bg-zinc-100" onClick={onThemeFontReset}>
            Reset
          </button>
        </>
      ) : null}
    </div>
  );
}

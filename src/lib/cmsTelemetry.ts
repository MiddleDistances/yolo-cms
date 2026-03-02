export type CmsTelemetryEvent =
  | "preview_update_sent"
  | "preview_update_applied"
  | "inline_edit_committed"
  | "inline_edit_undo"
  | "inline_edit_redo"
  | "inline_style_applied"
  | "inline_theme_token_changed"
  | "save_success"
  | "save_error"
  | "save_conflict";

export function emitCmsTelemetry(event: CmsTelemetryEvent, payload?: Record<string, unknown>) {
  if (typeof window === "undefined") return;
  const detail = { event, payload: payload ?? {}, at: Date.now() };
  window.dispatchEvent(new CustomEvent("cms:telemetry", { detail }));

  // Debug hook for rollout. Quiet by default unless explicitly enabled.
  if (window.localStorage.getItem("cmsTelemetryDebug") === "1") {
    console.debug("[cms:telemetry]", detail);
  }
}

export function isInlineEditingEnabled() {
  return process.env.NEXT_PUBLIC_CMS_INLINE_EDITING !== "0";
}

export function isInlineStyleEditingEnabled() {
  return process.env.NEXT_PUBLIC_CMS_INLINE_STYLE_EDITING !== "0";
}

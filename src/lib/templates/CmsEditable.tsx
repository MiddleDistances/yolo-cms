import type { ReactNode } from "react";

export function CmsEditable({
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
  children: ReactNode;
  className?: string;
}) {
  if (!enabled) return <>{children}</>;

  return (
    <span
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
        window.parent?.postMessage(
          { type: "cmsSelect", payload: { sectionId, fieldKey, itemIndex } },
          window.location.origin,
        );
      }}
    >
      {children}
    </span>
  );
}


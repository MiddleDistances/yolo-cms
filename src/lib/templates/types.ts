export type TemplateFieldType = "string" | "text" | "url" | "image" | "stringList";

export type TemplateField = {
  key: string;
  label: string;
  type: TemplateFieldType;
  placeholder?: string;
  helpText?: string;
};

export type TemplateFieldGroupDefinition = {
  key: string;
  label: string;
  fieldKeys: readonly string[];
  allowImageComponents?: boolean;
};

export type TemplateSectionDefinition<TSection extends object> = {
  key: string;
  label: string;
  fields: readonly TemplateField[];
  fieldGroups?: readonly TemplateFieldGroupDefinition[];
  defaultContent: TSection;
};

export type TemplateContainerDefinition = {
  key: string;
  label: string;
  description?: string;
  allowedSectionTypes?: readonly string[];
};

export type TemplateSectionContainer = {
  id: string;
  key: string;
  label: string;
  sectionIds: string[];
};

export type TemplateDefinition<TContent extends object> = {
  key: string;
  label: string;
  defaultContent: TContent;
  /**
   * For simple templates, you can define flat fields.
   * For composed templates, prefer `sections`.
   */
  fields?: readonly TemplateField[];
  sections?: readonly TemplateSectionDefinition<Record<string, unknown>>[];
  containers?: readonly TemplateContainerDefinition[];
};

export function mergeWithDefaults<T extends object>(
  defaults: T,
  incoming: unknown,
): T {
  if (!incoming || typeof incoming !== "object") return { ...defaults } as T;
  return { ...defaults, ...(incoming as Partial<T>) } as T;
}

function dedupeStringList(values: string[]) {
  return [...new Set(values.filter(Boolean))];
}

export function orderSectionsByContainers<T extends { id: string }>(
  sections: T[],
  containers?: TemplateSectionContainer[],
) {
  if (!Array.isArray(containers) || containers.length === 0) return sections;
  const byId = new Map(sections.map((s) => [s.id, s]));
  const ordered: T[] = [];
  const used = new Set<string>();

  for (const c of containers) {
    const ids = Array.isArray(c.sectionIds) ? dedupeStringList(c.sectionIds) : [];
    for (const id of ids) {
      const section = byId.get(id);
      if (!section || used.has(id)) continue;
      ordered.push(section);
      used.add(id);
    }
  }

  for (const s of sections) {
    if (!used.has(s.id)) ordered.push(s);
  }
  return ordered;
}

export function coerceTemplateContainers(
  rawContainers: unknown,
  sections: Array<{ id: string; type: string }>,
  containerDefs: readonly TemplateContainerDefinition[],
): TemplateSectionContainer[] {
  const sectionIds = new Set(sections.map((s) => s.id));
  const sectionTypeById = new Map(sections.map((s) => [s.id, s.type]));
  const used = new Set<string>();
  const containers: TemplateSectionContainer[] = [];
  const defByKey = new Map(containerDefs.map((d) => [d.key, d]));

  if (Array.isArray(rawContainers)) {
    for (const raw of rawContainers) {
      if (!raw || typeof raw !== "object") continue;
      const item = raw as Record<string, unknown>;
      const key = typeof item.key === "string" ? item.key.trim() : "";
      if (!key) continue;
      const def = defByKey.get(key);
      const id = typeof item.id === "string" && item.id.trim() ? item.id.trim() : key;
      const label =
        typeof item.label === "string" && item.label.trim()
          ? item.label.trim()
          : def?.label ?? key;

      const idsRaw = Array.isArray(item.sectionIds)
        ? item.sectionIds.filter((x): x is string => typeof x === "string")
        : [];
      const deduped = dedupeStringList(idsRaw);
      const filtered = deduped.filter((sid) => {
        if (!sectionIds.has(sid) || used.has(sid)) return false;
        if (!def?.allowedSectionTypes?.length) return true;
        const t = sectionTypeById.get(sid);
        return typeof t === "string" && def.allowedSectionTypes.includes(t);
      });
      for (const sid of filtered) used.add(sid);
      containers.push({ id, key, label, sectionIds: filtered });
    }
  }

  for (const def of containerDefs) {
    if (containers.some((c) => c.key === def.key)) continue;
    containers.push({
      id: def.key,
      key: def.key,
      label: def.label,
      sectionIds: [],
    });
  }

  for (const sid of sectionIds) {
    if (used.has(sid)) continue;
    const sectionType = sectionTypeById.get(sid);
    const target = containers.find((c) => {
      const def = defByKey.get(c.key);
      if (!def?.allowedSectionTypes?.length) return false;
      return typeof sectionType === "string" && def.allowedSectionTypes.includes(sectionType);
    });
    if (target) {
      target.sectionIds.push(sid);
      used.add(sid);
      continue;
    }
    const fallback = containers[0];
    if (fallback) {
      fallback.sectionIds.push(sid);
      used.add(sid);
      continue;
    }
    containers.push({
      id: "main",
      key: "main",
      label: "Main",
      sectionIds: [sid],
    });
    used.add(sid);
  }

  return containers;
}

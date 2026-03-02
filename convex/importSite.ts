import { mutationGeneric } from "convex/server";
import { v } from "convex/values";
import { requireSession } from "./authUtils";
import type { Id } from "./_generated/dataModel";

function nowMs() {
  return Date.now();
}

function normalizeSlug(slug: string) {
  const trimmed = slug.trim().toLowerCase();
  const replaced = trimmed
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+/, "")
    .replace(/-+$/, "");
  return replaced || "untitled";
}

function rewriteAssetString(s: string) {
  const raw = s.trim();
  if (!raw) return s;

  if (raw.startsWith("asset:")) {
    const rest = raw.slice("asset:".length).trim().replace(/^\/+/, "");
    return rest ? `/${rest}` : s;
  }

  // Light HTML support: src="asset:..." / href="asset:..."
  return raw
    .replaceAll(/(src|href)=(['"])asset:([^'"]+)\2/gi, (_m, attr, q, val) => {
      const rest = String(val).trim().replace(/^\/+/, "");
      return `${attr}=${q}/${rest}${q}`;
    });
}

function rewriteAssetRefsDeep(value: unknown): unknown {
  if (typeof value === "string") return rewriteAssetString(value);
  if (Array.isArray(value)) return value.map(rewriteAssetRefsDeep);
  if (!value || typeof value !== "object") return value;
  const rec = value as Record<string, unknown>;
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(rec)) out[k] = rewriteAssetRefsDeep(v);
  return out;
}

const importPage = v.object({
  slug: v.string(),
  title: v.optional(v.string()),
  body: v.optional(v.string()),
  template: v.optional(v.string()),
  content: v.optional(v.any()),
  published: v.optional(v.boolean()),
});

const navbarItemSpec = v.union(
  v.object({ type: v.literal("page"), slug: v.string() }),
  v.object({ type: v.literal("link"), label: v.string(), url: v.string() }),
);

export const run = mutationGeneric({
  args: {
    sessionToken: v.string(),
    mode: v.optional(v.union(v.literal("create"), v.literal("upsert"))),
    dryRun: v.optional(v.boolean()),
    strict: v.optional(v.boolean()),
    pages: v.optional(v.array(importPage)),
    navbar: v.optional(
      v.object({
        key: v.optional(v.string()),
        template: v.optional(v.string()),
        items: v.array(navbarItemSpec),
      }),
    ),
  },
  handler: async (ctx, args) => {
    const { user } = await requireSession(ctx.db, args.sessionToken);
    if (user.role !== "admin") throw new Error("Forbidden");

    const ts = nowMs();
    const mode = args.mode ?? "create";
    const dryRun = Boolean(args.dryRun);
    const strict = args.strict ?? true;

    const pages = args.pages ?? [];
    const importSlugs = new Set(pages.map((p) => normalizeSlug(p.slug)));
    const details: Array<
      | { type: "page"; slug: string; action: "create" | "update" | "skip"; pageId?: string }
      | { type: "navbar"; key: string; action: "set" | "skip"; itemCount: number }
    > = [];

    let created = 0;
    let updated = 0;
    let skipped = 0;

    const slugToId = new Map<string, Id<"pages">>();

    async function lookupPageIdBySlug(slug: string): Promise<Id<"pages"> | null> {
      const normalized = normalizeSlug(slug);
      const existing = await ctx.db
        .query("pages")
        .withIndex("by_slug", (q) => q.eq("slug", normalized))
        .unique();
      if (!existing) return null;
      slugToId.set(normalized, existing._id);
      return existing._id;
    }

    for (const p of pages) {
      const slug = normalizeSlug(p.slug);
      const existing = await ctx.db
        .query("pages")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();

      const body = p.body !== undefined ? rewriteAssetString(p.body) : undefined;
      const content = p.content !== undefined ? rewriteAssetRefsDeep(p.content) : undefined;

      if (!existing) {
        created += 1;
        details.push({ type: "page", slug, action: "create" });
        if (!dryRun) {
          const title = (p.title ?? "").trim() || slug;
          const template = (p.template ?? "").trim() || "basic";
          const published = p.published ?? false;
          const id = await ctx.db.insert("pages", {
            slug,
            title,
            body: body ?? "",
            template,
            content: content ?? {},
            published,
            createdAt: ts,
            updatedAt: ts,
          });
          slugToId.set(slug, id);
        }
        continue;
      }

      slugToId.set(slug, existing._id);

      if (mode === "create") {
        skipped += 1;
        details.push({ type: "page", slug, action: "skip", pageId: existing._id as string });
        continue;
      }

      updated += 1;
      details.push({ type: "page", slug, action: "update", pageId: existing._id as string });
      if (!dryRun) {
        const patch: Partial<typeof existing> & { updatedAt: number } = { updatedAt: ts };
        if (p.title !== undefined) patch.title = p.title.trim() || "Untitled";
        if (body !== undefined) patch.body = body;
        if (p.template !== undefined) patch.template = p.template.trim() || "basic";
        if (content !== undefined) patch.content = content;
        if (p.published !== undefined) patch.published = p.published;
        await ctx.db.patch(existing._id, patch);
      }
    }

    if (args.navbar) {
      const key = (args.navbar.key ?? "main").trim() || "main";
      const template = args.navbar.template?.trim();
      const itemsSpec = args.navbar.items ?? [];

      if (dryRun) {
        let itemCount = 0;
        for (const it of itemsSpec) {
          if (it.type === "link") {
            const label = it.label.trim();
            const url = rewriteAssetString(it.url.trim());
            if (!label || !url) continue;
            itemCount += 1;
            continue;
          }

          const slug = normalizeSlug(it.slug);
          const exists =
            importSlugs.has(slug) || Boolean(slugToId.get(slug) ?? (await lookupPageIdBySlug(slug)));
          if (!exists) {
            if (strict) throw new Error(`Navbar references missing page slug "${slug}"`);
            continue;
          }
          itemCount += 1;
        }
        details.push({ type: "navbar", key, action: "set", itemCount });
      } else {
        const items: Array<
          | { type: "page"; pageId: Id<"pages"> }
          | { type: "link"; label: string; url: string }
        > = [];

        for (const it of itemsSpec) {
          if (it.type === "link") {
            const label = it.label.trim();
            const url = rewriteAssetString(it.url.trim());
            if (!label || !url) continue;
            items.push({ type: "link", label, url });
            continue;
          }

          const slug = normalizeSlug(it.slug);
          const pageId = slugToId.get(slug) ?? (await lookupPageIdBySlug(slug));
          if (!pageId) {
            if (strict) throw new Error(`Navbar references missing page slug "${slug}"`);
            continue;
          }
          items.push({ type: "page", pageId });
        }

        const existingNavbar = await ctx.db
          .query("navbars")
          .withIndex("by_key", (q) => q.eq("key", key))
          .unique();

        if (!existingNavbar) {
          await ctx.db.insert("navbars", {
            key,
            template: template ?? "nav",
            items,
            createdAt: ts,
            updatedAt: ts,
          });
          details.push({ type: "navbar", key, action: "set", itemCount: items.length });
        } else {
          const patch: Partial<typeof existingNavbar> & { updatedAt: number } = {
            items,
            updatedAt: ts,
          };
          if (template) patch.template = template;
          await ctx.db.patch(existingNavbar._id, patch);
          details.push({ type: "navbar", key, action: "set", itemCount: items.length });
        }
      }
    }

    return { mode, dryRun, strict, created, updated, skipped, details };
  },
});

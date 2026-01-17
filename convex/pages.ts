import { mutationGeneric, queryGeneric } from "convex/server";
import { v } from "convex/values";
import { requireSession } from "./authUtils";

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

export const list = queryGeneric({
  args: { sessionToken: v.string() },
  handler: async (ctx, args) => {
    await requireSession(ctx.db, args.sessionToken);
    return await ctx.db.query("pages").withIndex("by_updatedAt").order("desc").collect();
  },
});

export const hasAny = queryGeneric({
  args: {},
  handler: async (ctx) => {
    const one = await ctx.db.query("pages").take(1);
    return one.length > 0;
  },
});

export const listPublished = queryGeneric({
  args: {},
  handler: async (ctx) => {
    return await ctx.db
      .query("pages")
      .withIndex("by_published_updatedAt", (q) => q.eq("published", true))
      .order("desc")
      .collect();
  },
});

export const get = queryGeneric({
  args: { sessionToken: v.string(), id: v.id("pages") },
  handler: async (ctx, args) => {
    await requireSession(ctx.db, args.sessionToken);
    return await ctx.db.get(args.id);
  },
});

export const getBySlug = queryGeneric({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const slug = normalizeSlug(args.slug);
    return await ctx.db
      .query("pages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
  },
});

export const create = mutationGeneric({
  args: {
    sessionToken: v.string(),
    slug: v.optional(v.string()),
    title: v.string(),
    body: v.optional(v.string()),
    template: v.optional(v.string()),
    content: v.optional(v.any()),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx.db, args.sessionToken);
    const ts = nowMs();
    const title = args.title.trim() || "Untitled";
    const slug = normalizeSlug(args.slug ?? title);
    const existing = await ctx.db
      .query("pages")
      .withIndex("by_slug", (q) => q.eq("slug", slug))
      .unique();
    if (existing) {
      throw new Error(`Page with slug "${slug}" already exists`);
    }
    return await ctx.db.insert("pages", {
      slug,
      title,
      body: args.body ?? "",
      template: args.template ?? "basic",
      content: args.content ?? {},
      published: false,
      createdAt: ts,
      updatedAt: ts,
    });
  },
});

export const update = mutationGeneric({
  args: {
    sessionToken: v.string(),
    id: v.id("pages"),
    slug: v.optional(v.string()),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    template: v.optional(v.string()),
    content: v.optional(v.any()),
    published: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    await requireSession(ctx.db, args.sessionToken);
    const page = await ctx.db.get(args.id);
    if (!page) throw new Error("Page not found");

    const patch: Partial<typeof page> & { updatedAt: number } = {
      updatedAt: nowMs(),
    };

    if (args.title !== undefined) patch.title = args.title.trim() || "Untitled";
    if (args.body !== undefined) patch.body = args.body;
    if (args.template !== undefined) patch.template = args.template;
    if (args.content !== undefined) patch.content = args.content;
    if (args.published !== undefined) patch.published = args.published;

    if (args.slug !== undefined) {
      const nextSlug = normalizeSlug(args.slug);
      const existing = await ctx.db
        .query("pages")
        .withIndex("by_slug", (q) => q.eq("slug", nextSlug))
        .unique();
      if (existing && existing._id !== args.id) {
        throw new Error(`Page with slug "${nextSlug}" already exists`);
      }
      patch.slug = nextSlug;
    }

    await ctx.db.patch(args.id, patch);
  },
});

export const remove = mutationGeneric({
  args: { sessionToken: v.string(), id: v.id("pages") },
  handler: async (ctx, args) => {
    await requireSession(ctx.db, args.sessionToken);
    await ctx.db.delete(args.id);
  },
});

type SeedProduct = {
  slug: string;
  title: string;
  content: {
    name: string;
    brand: string;
    category: string;
    priceCents: number;
    compareAtCents?: number;
    description: string;
    highlights: string[];
    specs: { label: string; value: string }[];
    images: string[];
    featured: boolean;
    inStock: boolean;
  };
};

const demoProducts: SeedProduct[] = [
  {
    slug: "bianchi-oltre-rc",
    title: "Bianchi Oltre RC",
    content: {
      name: "Oltre RC (Dura‑Ace Di2)",
      brand: "Bianchi",
      category: "Road Bikes",
      priceCents: 1299900,
      compareAtCents: 1399900,
      description: "Flagship aero road bike tuned for speed and efficiency.",
      highlights: ["Aero carbon frame", "Race-ready geometry", "Electronic shifting"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Groupset", value: "Shimano Dura‑Ace Di2" },
      ],
      images: [
        "/catalog/elite/Bianchi_Oltre_RC_Dura-Ace_Di2_2025.webp",
        "/catalog/elite/Bianchi_Oltre_RC_Dura-Ace_Di2_2025_1.webp",
        "/catalog/elite/Bianchi_Oltre_RC_Dura-Ace_Di2_2025_2.webp",
      ],
      featured: true,
      inStock: true,
    },
  },
  {
    slug: "bianchi-specialissima-rc-pantani",
    title: "Bianchi Specialissima RC (Pantani)",
    content: {
      name: "Specialissima RC (Pantani)",
      brand: "Bianchi",
      category: "Road Bikes",
      priceCents: 1499900,
      compareAtCents: 1599900,
      description: "Ultra-light climbing machine in a legendary homage paint scheme.",
      highlights: ["Featherweight build", "Climbing-focused stiffness", "Iconic livery"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Focus", value: "Climbing" },
      ],
      images: [
        "/catalog/elite/Bianchi_Specialissima_RC_Pantani.webp",
        "/catalog/elite/gallery-pantani-3.jpg",
        "/catalog/elite/gallery-pantani-5.jpg",
      ],
      featured: true,
      inStock: false,
    },
  },
  {
    slug: "cervelo-s5-ultegra-di2",
    title: "Cervélo S5 Ultegra Di2",
    content: {
      name: "S5 (Ultegra Di2, 2026)",
      brand: "Cervélo",
      category: "Road Bikes",
      priceCents: 1049900,
      description: "Aero performance platform built for flat-out speed.",
      highlights: ["Aero frame integration", "Electronic shifting", "Race proven"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Groupset", value: "Shimano Ultegra Di2" },
      ],
      images: [
        "/catalog/elite/CerveloS5UltegraDi2_2026_-FiveBlack.webp",
        "/catalog/elite/CerveloS5Frameset_2026_-Lithium.webp",
      ],
      featured: true,
      inStock: true,
    },
  },
  {
    slug: "cervelo-p5-frameset",
    title: "Cervélo P5 Frameset",
    content: {
      name: "P5 Frameset (2026)",
      brand: "Cervélo",
      category: "TT & Tri",
      priceCents: 699900,
      description: "A pure TT/Tri frameset for uncompromising aerodynamics.",
      highlights: ["Time trial focused", "Aero storage integration", "Built for speed"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Use", value: "Triathlon / TT" },
      ],
      images: [
        "/catalog/elite/Cervelo_P5_Frameset_2026_Five_Black.webp",
        "/catalog/elite/Cervelo_P5_Frameset_2026_Red_Hot.webp",
      ],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "focus-izalco-max-9-9",
    title: "Focus Izalco Max 9.9",
    content: {
      name: "Izalco Max 9.9",
      brand: "Focus",
      category: "Road Bikes",
      priceCents: 499900,
      description: "Modern race bike that balances stiffness, weight, and comfort.",
      highlights: ["Race-tuned carbon", "Responsive handling", "All-day capable"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Focus", value: "All-round race" },
      ],
      images: ["/catalog/elite/FocusIzalcoMax9.9.webp"],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "focus-atlas-8-9",
    title: "Focus Atlas 8.9",
    content: {
      name: "Atlas 8.9",
      brand: "Focus",
      category: "Gravel Bikes",
      priceCents: 279900,
      description: "Gravel-ready geometry with confident handling off the pavement.",
      highlights: ["Gravel geometry", "Adventure-ready", "Versatile mounts"],
      specs: [
        { label: "Frame", value: "Aluminum" },
        { label: "Use", value: "Gravel / Adventure" },
      ],
      images: ["/catalog/elite/FocusAtlas8.9gold-brown.webp"],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "kalkhoff-entice-7b-move",
    title: "Kalkhoff Entice 7.B Move",
    content: {
      name: "Entice 7.B Move (2024)",
      brand: "Kalkhoff",
      category: "E-Bikes",
      priceCents: 359900,
      description: "Comfortable e-bike setup for commuting and weekend exploring.",
      highlights: ["E-assist ready", "Comfort geometry", "Everyday utility"],
      specs: [
        { label: "Category", value: "E-bike" },
        { label: "Use", value: "Commuter" },
      ],
      images: ["/catalog/elite/KalkhoffEntice7.BMove_2024_MoonstoneGrey.webp"],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "mongoose-rockadile-24",
    title: "Mongoose Rockadile 24",
    content: {
      name: "Rockadile 24",
      brand: "Mongoose",
      category: "Kids Bikes",
      priceCents: 29999,
      description: "A sturdy kids MTB-style bike for first adventures on dirt.",
      highlights: ["Kid-sized fit", "Trail-inspired style", "Tough build"],
      specs: [
        { label: "Wheel size", value: "24 in" },
        { label: "Use", value: "Kids" },
      ],
      images: ["/catalog/elite/MongooseRockadile24_Kids_MountainBikeBlack.webp"],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "garmin-bike-computer",
    title: "Garmin Bike Computer",
    content: {
      name: "Garmin Bike Computer",
      brand: "Garmin",
      category: "Accessories",
      priceCents: 49999,
      description: "Compact GPS computer for rides, routes, and training.",
      highlights: ["GPS navigation", "Training metrics", "Compact mount"],
      specs: [
        { label: "Category", value: "Electronics" },
        { label: "Use", value: "Training / Navigation" },
      ],
      images: ["/catalog/elite/Garmin_563c5df0-9d09-4e53-b2ab-dcae24e8a965.webp"],
      featured: false,
      inStock: true,
    },
  },
  {
    slug: "bianchi-sprint-105-di2",
    title: "Bianchi Sprint 105 Di2",
    content: {
      name: "Sprint 105 Di2",
      brand: "Bianchi",
      category: "Road Bikes",
      priceCents: 399900,
      description: "Fast, clean road package with electronic shifting.",
      highlights: ["Race-inspired handling", "Electronic shifting", "Everyday speed"],
      specs: [
        { label: "Frame", value: "Carbon" },
        { label: "Groupset", value: "Shimano 105 Di2" },
      ],
      images: [
        "/catalog/elite/BianchiSprint105Di2.webp",
        "/catalog/elite/Bianchi-Sprint-105-Di2-1080x1080.png",
      ],
      featured: false,
      inStock: true,
    },
  },
];

export const seedDemoCatalog = mutationGeneric({
  args: { sessionToken: v.string(), setNavbarIfEmpty: v.optional(v.boolean()) },
  handler: async (ctx, args) => {
    const { user: actor } = await requireSession(ctx.db, args.sessionToken);
    if (actor.role !== "admin") throw new Error("Forbidden");

    const ts = nowMs();
    let created = 0;
    let existing = 0;

    async function ensurePage(opts: {
      slug: string;
      title: string;
      template: string;
      content: unknown;
      body?: string;
      published?: boolean;
    }) {
      const slug = normalizeSlug(opts.slug);
      const found = await ctx.db
        .query("pages")
        .withIndex("by_slug", (q) => q.eq("slug", slug))
        .unique();
      if (found) {
        existing += 1;
        return found._id;
      }

      created += 1;
      return await ctx.db.insert("pages", {
        slug,
        title: opts.title,
        body: opts.body ?? "",
        template: opts.template,
        content: opts.content ?? {},
        published: opts.published ?? true,
        createdAt: ts,
        updatedAt: ts,
      });
    }

    const shopPageId = await ensurePage({
      slug: "shop",
      title: "Shop",
      template: "shop",
      content: {
        headline: "Elite Racing Cycles",
        subheadline: "A demo catalog built from local assets. Pick a product to see the page template UI.",
      },
      published: true,
    });

    for (const p of demoProducts) {
      await ensurePage({
        slug: p.slug,
        title: p.title,
        template: "product",
        content: p.content,
        body: p.content.description,
        published: true,
      });
    }

    let navbarUpdated = false;
    if (args.setNavbarIfEmpty ?? true) {
      const key = "main";
      const navbar = await ctx.db
        .query("navbars")
        .withIndex("by_key", (q) => q.eq("key", key))
        .unique();

      if (!navbar || navbar.items.length === 0) {
        const items = [
          { type: "page" as const, pageId: shopPageId },
          { type: "link" as const, label: "CMS", url: "/cms" },
        ];

        if (!navbar) {
          await ctx.db.insert("navbars", { key, items, createdAt: ts, updatedAt: ts });
        } else {
          await ctx.db.patch(navbar._id, { items, updatedAt: ts });
        }
        navbarUpdated = true;
      }
    }

    return { created, existing, shopPageId, navbarUpdated };
  },
});

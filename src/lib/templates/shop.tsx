"use client";

/* eslint-disable @next/next/no-img-element */

import Link from "next/link";
import * as React from "react";
import { useQuery } from "convex/react";
import { anyApi } from "convex/server";
import type { TemplateDefinition, TemplateField } from "./types";
import { CmsEditable } from "./CmsEditable";
import { coerceProductContent } from "./product";
import type { PageDoc } from "@/lib/cmsTypes";
import { formatUsd } from "@/lib/money";

const api = anyApi;

export type ShopTemplateContent = {
  headline: string;
  subheadline: string;
};

const shopFields: readonly TemplateField[] = [
  { key: "headline", label: "Headline", type: "string", placeholder: "Shop" },
  {
    key: "subheadline",
    label: "Subheadline",
    type: "text",
    placeholder: "Browse bikes and gear.",
  },
];

export const shopTemplate: TemplateDefinition<ShopTemplateContent> = {
  key: "shop",
  label: "Shop",
  fields: shopFields,
  defaultContent: {
    headline: "Shop",
    subheadline: "Browse bikes and gear.",
  },
};

export function coerceShopContent(content: unknown): ShopTemplateContent {
  const defaults = shopTemplate.defaultContent;
  if (!content || typeof content !== "object") return defaults;
  const o = content as Record<string, unknown>;
  return {
    headline: typeof o.headline === "string" ? o.headline : defaults.headline,
    subheadline: typeof o.subheadline === "string" ? o.subheadline : defaults.subheadline,
  };
}

type PageWithTemplate = PageDoc & { template?: string; content?: unknown };

export function ShopTemplate({
  content,
  preview = false,
}: {
  content: ShopTemplateContent;
  preview?: boolean;
}) {
  const pages = useQuery(api.pages.listPublished, {}) as PageWithTemplate[] | undefined;

  const products = React.useMemo(() => {
    const items = (pages ?? [])
      .filter((p) => typeof p?.template === "string" && p.template === "product" && p.published)
      .map((p) => ({
        page: p,
        content: coerceProductContent(p.content),
      }));

    items.sort((a, b) => {
      if (a.content.featured !== b.content.featured) return a.content.featured ? -1 : 1;
      return a.content.name.localeCompare(b.content.name);
    });

    return items;
  }, [pages]);

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <header className="flex flex-col gap-3">
          <h1 className="text-balance text-3xl font-semibold tracking-tight">
            <CmsEditable enabled={preview} sectionId="shop" fieldKey="headline">
              {content.headline}
            </CmsEditable>
          </h1>
          <p className="max-w-2xl text-sm leading-7 text-zinc-600">
            <CmsEditable enabled={preview} sectionId="shop" fieldKey="subheadline" className="block">
              {content.subheadline}
            </CmsEditable>
          </p>
        </header>

        <section className="mt-10">
          {pages === undefined ? (
            <div className="text-sm text-zinc-600">Loading products…</div>
          ) : products.length === 0 ? (
            <div className="rounded-3xl border border-zinc-200 bg-white p-6">
              <div className="text-sm font-medium">No products yet</div>
              <div className="mt-2 text-sm text-zinc-600">
                Create published pages using the <span className="font-mono">product</span> template.
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map(({ page, content: p }) => {
                const image = p.images?.[0] || "/catalog/road-bike.svg";
                const showCompare =
                  typeof p.compareAtCents === "number" &&
                  p.compareAtCents > 0 &&
                  p.compareAtCents > p.priceCents;
                return (
                  <Link
                    key={page._id}
                    href={`/${page.slug}`}
                    className="group overflow-hidden rounded-3xl border border-zinc-200 bg-white hover:shadow-sm"
                  >
                    <div className="relative">
                      <img
                        src={image}
                        alt={p.name}
                        className="aspect-[4/3] w-full object-cover"
                        loading="lazy"
                      />
                      {p.featured ? (
                        <div className="absolute left-4 top-4 rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                          Featured
                        </div>
                      ) : null}
                    </div>
                    <div className="p-5">
                      <div className="flex items-center justify-between gap-3">
                        <div className="min-w-0">
                          <div className="truncate text-xs text-zinc-600">
                            {p.category}
                            {p.brand ? ` • ${p.brand}` : ""}
                          </div>
                          <div className="mt-1 truncate text-base font-semibold text-zinc-900">
                            {p.name}
                          </div>
                        </div>
                        <div
                          className={`shrink-0 rounded-full px-3 py-1 text-xs font-medium ${
                            p.inStock ? "bg-emerald-50 text-emerald-700" : "bg-zinc-100 text-zinc-600"
                          }`}
                        >
                          {p.inStock ? "In stock" : "Out"}
                        </div>
                      </div>
                      <div className="mt-4 flex items-baseline gap-2">
                        <div className="text-sm font-semibold">{formatUsd(p.priceCents)}</div>
                        {showCompare ? (
                          <div className="text-xs text-zinc-500 line-through">
                            {formatUsd(p.compareAtCents as number)}
                          </div>
                        ) : null}
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}


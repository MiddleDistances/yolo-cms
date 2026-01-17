/* eslint-disable @next/next/no-img-element */

import type { TemplateDefinition, TemplateField } from "./types";
import { CmsEditable } from "./CmsEditable";
import { formatUsd } from "@/lib/money";

export type ProductSpec = { label: string; value: string };

export type ProductTemplateContent = {
  name: string;
  brand: string;
  category: string;
  priceCents: number;
  compareAtCents?: number;
  description: string;
  highlights: string[];
  specs: ProductSpec[];
  images: string[];
  featured: boolean;
  inStock: boolean;
};

const productFields: readonly TemplateField[] = [
  { key: "name", label: "Name", type: "string", placeholder: "Domane AL 2" },
  { key: "brand", label: "Brand", type: "string", placeholder: "Trek" },
  { key: "category", label: "Category", type: "string", placeholder: "Road Bikes" },
  { key: "priceCents", label: "Price (cents)", type: "string", placeholder: "119999" },
  { key: "compareAtCents", label: "Compare at (cents)", type: "string", placeholder: "129999" },
  { key: "description", label: "Description", type: "text", placeholder: "Short description…" },
  {
    key: "highlights",
    label: "Highlights (one per line)",
    type: "stringList",
    placeholder: "Endurance geometry\n2x drivetrain\nRack/fender compatible",
  },
];

export const productTemplate: TemplateDefinition<ProductTemplateContent> = {
  key: "product",
  label: "Product",
  fields: productFields,
  defaultContent: {
    name: "Demo Bike",
    brand: "YOLO",
    category: "Bikes",
    priceCents: 99999,
    compareAtCents: 0,
    description: "A clean, fast demo product used for previews.",
    highlights: ["Fast setup", "Editable fields", "Nice default UI"],
    specs: [
      { label: "Frame", value: "Aluminum" },
      { label: "Drivetrain", value: "2x" },
    ],
    images: ["/catalog/road-bike.svg"],
    featured: true,
    inStock: true,
  },
};

export function coerceProductContent(content: unknown): ProductTemplateContent {
  const defaults = productTemplate.defaultContent;
  if (!content || typeof content !== "object") return defaults;
  const o = content as Record<string, unknown>;

  function coerceStringList(x: unknown, fallback: string[]) {
    if (!Array.isArray(x)) return fallback;
    return x
      .filter((v): v is string => typeof v === "string")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function coerceSpecs(x: unknown) {
    if (!Array.isArray(x)) return defaults.specs;
    return x
      .map((it) => {
        if (!it || typeof it !== "object") return null;
        const rec = it as Record<string, unknown>;
        const label = typeof rec.label === "string" ? rec.label.trim() : "";
        const value = typeof rec.value === "string" ? rec.value.trim() : "";
        if (!label || !value) return null;
        return { label, value };
      })
      .filter(Boolean) as ProductTemplateContent["specs"];
  }

  return {
    name: typeof o.name === "string" ? o.name : defaults.name,
    brand: typeof o.brand === "string" ? o.brand : defaults.brand,
    category: typeof o.category === "string" ? o.category : defaults.category,
    priceCents: typeof o.priceCents === "number" ? o.priceCents : defaults.priceCents,
    compareAtCents: typeof o.compareAtCents === "number" ? o.compareAtCents : 0,
    description: typeof o.description === "string" ? o.description : defaults.description,
    highlights: coerceStringList(o.highlights, defaults.highlights),
    specs: coerceSpecs(o.specs),
    images: coerceStringList(o.images, defaults.images),
    featured: typeof o.featured === "boolean" ? o.featured : defaults.featured,
    inStock: typeof o.inStock === "boolean" ? o.inStock : defaults.inStock,
  };
}

export function ProductTemplate({
  content,
  preview = false,
}: {
  content: ProductTemplateContent;
  preview?: boolean;
}) {
  const image = content.images?.[0] || "/catalog/road-bike.svg";
  const showCompare =
    typeof content.compareAtCents === "number" &&
    content.compareAtCents > 0 &&
    content.compareAtCents > content.priceCents;

  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <main className="mx-auto w-full max-w-5xl px-6 py-12">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <div className="overflow-hidden rounded-3xl border border-zinc-200 bg-white">
              <img
                src={image}
                alt={content.name}
                className="aspect-[4/3] w-full object-cover"
                loading="lazy"
              />
            </div>

            {content.highlights?.length ? (
              <section className="mt-8 rounded-3xl border border-zinc-200 bg-white p-6">
                <h2 className="text-sm font-semibold">Highlights</h2>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm text-zinc-700">
                  {(content.highlights ?? []).map((h, idx) => (
                    <li key={`${h}-${idx}`}>
                      <CmsEditable
                        enabled={preview}
                        sectionId="product"
                        fieldKey="highlights"
                        itemIndex={idx}
                      >
                        {h}
                      </CmsEditable>
                    </li>
                  ))}
                </ul>
              </section>
            ) : null}
          </div>

          <div className="lg:col-span-5">
            <div className="flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
                  <span
                    className={`inline-block h-2 w-2 rounded-full ${
                      content.inStock ? "bg-emerald-500" : "bg-zinc-400"
                    }`}
                  />
                  <span>{content.inStock ? "In stock" : "Out of stock"}</span>
                </div>
                {content.featured ? (
                  <div className="rounded-full bg-zinc-900 px-3 py-1 text-xs font-medium text-white">
                    Featured
                  </div>
                ) : null}
              </div>

              <header>
                <div className="text-xs font-medium text-zinc-600">
                  <CmsEditable enabled={preview} sectionId="product" fieldKey="category">
                    {content.category}
                  </CmsEditable>
                  {content.brand ? (
                    <>
                      {" "}
                      •{" "}
                      <CmsEditable enabled={preview} sectionId="product" fieldKey="brand">
                        {content.brand}
                      </CmsEditable>
                    </>
                  ) : null}
                </div>
                <h1 className="mt-2 text-pretty text-3xl font-semibold tracking-tight">
                  <CmsEditable enabled={preview} sectionId="product" fieldKey="name" className="block">
                    {content.name}
                  </CmsEditable>
                </h1>
                <div className="mt-4 flex items-baseline gap-3">
                  <div className="text-2xl font-semibold">{formatUsd(content.priceCents)}</div>
                  {showCompare ? (
                    <div className="text-sm text-zinc-500 line-through">
                      {formatUsd(content.compareAtCents as number)}
                    </div>
                  ) : null}
                </div>
              </header>

              <section className="rounded-3xl border border-zinc-200 bg-white p-6">
                <h2 className="text-sm font-semibold">Description</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-700">
                  <CmsEditable enabled={preview} sectionId="product" fieldKey="description" className="block">
                    {content.description}
                  </CmsEditable>
                </p>
              </section>

              {content.specs?.length ? (
                <section className="rounded-3xl border border-zinc-200 bg-white p-6">
                  <h2 className="text-sm font-semibold">Specs</h2>
                  <div className="mt-4 divide-y divide-zinc-200">
                    {(content.specs ?? []).map((s, idx) => (
                      <div key={`${s.label}-${idx}`} className="flex items-start justify-between gap-6 py-3">
                        <div className="text-xs font-semibold text-zinc-600">
                          <CmsEditable enabled={preview} sectionId="product" fieldKey="specs" itemIndex={idx}>
                            {s.label}
                          </CmsEditable>
                        </div>
                        <div className="text-right text-sm text-zinc-700">
                          {s.value}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}

              <div className="rounded-3xl border border-zinc-200 bg-white p-6">
                <button
                  type="button"
                  disabled
                  className="inline-flex h-11 w-full items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white opacity-60"
                >
                  Add to cart (coming soon)
                </button>
                <div className="mt-3 text-xs text-zinc-600">
                  Catalog-only demo: wire checkout later.
                </div>
              </div>

              {preview ? (
                <div className="text-xs text-zinc-600">
                  Tip: click highlighted text to jump to its field in the CMS editor.
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

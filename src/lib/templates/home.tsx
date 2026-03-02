import Link from "next/link";
import * as React from "react";
import { CmsInlineText, CmsSelectable } from "./cmsPreviewBridge";
import {
  orderSectionsByContainers,
  type TemplateDefinition,
  type TemplateSectionContainer,
  type TemplateSectionDefinition,
} from "./types";

export type HomeHeroContent = {
  kicker: string;
  headline: string;
  subheadline: string;
  imageUrl?: string;
  primaryCtaText: string;
  primaryCtaHref: string;
  secondaryCtaText: string;
  secondaryCtaHref: string;
};

export type HomeHighlightsContent = { items: string[] };
export type HomeFeaturesContent = { title: string; items: string[] };
export type HomeNewsletterContent = {
  title: string;
  blurb: string;
  placeholder: string;
  buttonText: string;
};
export type HomeFooterContent = {
  leftText: string;
  link1Text: string;
  link1Href: string;
  link2Text: string;
  link2Href: string;
};

export type HomeSectionType = "hero" | "highlights" | "features" | "newsletter" | "footer";

type HomeSectionBase = {
  id: string;
  label?: string;
};

export type HomeSectionInstance =
  | (HomeSectionBase & { type: "hero"; data: HomeHeroContent })
  | (HomeSectionBase & { type: "highlights"; data: HomeHighlightsContent })
  | (HomeSectionBase & { type: "features"; data: HomeFeaturesContent })
  | (HomeSectionBase & { type: "newsletter"; data: HomeNewsletterContent })
  | (HomeSectionBase & { type: "footer"; data: HomeFooterContent });

export type HomeTemplateContent = {
  _sections: HomeSectionInstance[];
  _containers: TemplateSectionContainer[];
};

const heroSection: TemplateSectionDefinition<HomeHeroContent> = {
  key: "hero",
  label: "Hero",
  fields: [
    { key: "kicker", label: "Kicker", type: "string", placeholder: "New" },
    { key: "headline", label: "Headline", type: "string", placeholder: "Ship a beautiful home page — fully editable." },
    { key: "subheadline", label: "Subheadline", type: "text", placeholder: "A minimal CMS starter powered by Next.js + Convex." },
    { key: "imageUrl", label: "Hero image", type: "image", placeholder: "/yolo-1.png or https://…" },
    { key: "primaryCtaText", label: "Primary CTA text", type: "string", placeholder: "Open CMS" },
    { key: "primaryCtaHref", label: "Primary CTA href", type: "url", placeholder: "/cms" },
    { key: "secondaryCtaText", label: "Secondary CTA text", type: "string", placeholder: "View pages" },
    { key: "secondaryCtaHref", label: "Secondary CTA href", type: "url", placeholder: "/" },
  ],
  defaultContent: {
    kicker: "New",
    headline: "Ship a beautiful home page — fully editable.",
    subheadline: "This template is composed of sections, each with its own schema + editor UI.",
    imageUrl: "/yolo-1.png",
    primaryCtaText: "Open CMS",
    primaryCtaHref: "/cms",
    secondaryCtaText: "View pages",
    secondaryCtaHref: "/",
  },
};

const highlightsSection: TemplateSectionDefinition<HomeHighlightsContent> = {
  key: "highlights",
  label: "Highlights",
  fields: [
    {
      key: "items",
      label: "Highlight pills (one per line)",
      type: "stringList",
      placeholder: "Next.js App Router\nConvex database\nTemplate-driven content",
    },
  ],
  defaultContent: {
    items: ["Next.js App Router", "Convex database", "Template-driven content"],
  },
};

const featuresSection: TemplateSectionDefinition<HomeFeaturesContent> = {
  key: "features",
  label: "Features",
  fields: [
    { key: "title", label: "Section title", type: "string", placeholder: "What you get" },
    {
      key: "items",
      label: "Feature cards (one per line)",
      type: "stringList",
      placeholder: "Simple schema-driven editing\nNice default UI\nFast iteration loop",
    },
  ],
  defaultContent: {
    title: "What you get",
    items: ["Simple schema-driven editing", "Nice default UI", "Fast iteration loop"],
  },
};

const newsletterSection: TemplateSectionDefinition<HomeNewsletterContent> = {
  key: "newsletter",
  label: "Newsletter",
  fields: [
    { key: "title", label: "Title", type: "string", placeholder: "Stay in the loop" },
    { key: "blurb", label: "Blurb", type: "text", placeholder: "A tiny email list for updates. No spam." },
    { key: "placeholder", label: "Email placeholder", type: "string", placeholder: "you@example.com" },
    { key: "buttonText", label: "Button text", type: "string", placeholder: "Notify me" },
  ],
  defaultContent: {
    title: "Stay in the loop",
    blurb: "A tiny email list for updates. No spam, unsubscribe anytime.",
    placeholder: "you@example.com",
    buttonText: "Notify me",
  },
};

const footerSection: TemplateSectionDefinition<HomeFooterContent> = {
  key: "footer",
  label: "Footer",
  fields: [
    { key: "leftText", label: "Left text", type: "string", placeholder: "© 2026 yolo-cms" },
    { key: "link1Text", label: "Link 1 text", type: "string", placeholder: "Index" },
    { key: "link1Href", label: "Link 1 href", type: "url", placeholder: "/" },
    { key: "link2Text", label: "Link 2 text", type: "string", placeholder: "CMS" },
    { key: "link2Href", label: "Link 2 href", type: "url", placeholder: "/cms" },
  ],
  defaultContent: {
    leftText: `© ${new Date().getFullYear()} yolo-cms`,
    link1Text: "Index",
    link1Href: "/",
    link2Text: "CMS",
    link2Href: "/cms",
  },
};

export const homeSections = [
  heroSection,
  highlightsSection,
  featuresSection,
  newsletterSection,
  footerSection,
] as const;

export const homeTemplate: TemplateDefinition<HomeTemplateContent> = {
  key: "home",
  label: "Home",
  sections: homeSections,
  containers: [{ key: "main", label: "Main", description: "Primary page flow" }],
  defaultContent: {
    _sections: [
      { id: "hero-1", type: "hero", data: heroSection.defaultContent },
      { id: "highlights-1", type: "highlights", data: highlightsSection.defaultContent },
      { id: "features-1", type: "features", data: featuresSection.defaultContent },
      { id: "newsletter-1", type: "newsletter", data: newsletterSection.defaultContent },
      { id: "footer-1", type: "footer", data: footerSection.defaultContent },
    ],
    _containers: [
      {
        id: "main",
        key: "main",
        label: "Main",
        sectionIds: ["hero-1", "highlights-1", "features-1", "newsletter-1", "footer-1"],
      },
    ],
  },
};

export function HomeTemplate({
  content,
  preview = false,
}: {
  content: HomeTemplateContent;
  preview?: boolean;
}) {
  const sections = orderSectionsByContainers(content._sections ?? [], content._containers ?? []);
  return (
    <div className="min-h-screen bg-zinc-50 font-sans text-zinc-900">
      <main className="mx-auto w-full max-w-5xl px-6 py-16">
        <div className="flex flex-col gap-14">
          {sections.map((s) => {
            if (s.type === "hero")
              return <HomeHeroSection key={s.id} id={s.id} content={s.data} preview={preview} />;
            if (s.type === "highlights")
              return (
                <HomeHighlightsSection key={s.id} id={s.id} content={s.data} preview={preview} />
              );
            if (s.type === "features")
              return (
                <HomeFeaturesSection key={s.id} id={s.id} content={s.data} preview={preview} />
              );
            if (s.type === "newsletter")
              return (
                <HomeNewsletterSection key={s.id} id={s.id} content={s.data} preview={preview} />
              );
            return <HomeFooterSection key={s.id} id={s.id} content={s.data} preview={preview} />;
          })}
        </div>
      </main>
    </div>
  );
}

function HomeHeroSection({
  id,
  content,
  preview,
}: {
  id: string;
  content: HomeHeroContent;
  preview: boolean;
}) {
  const heroImg = typeof content.imageUrl === "string" ? content.imageUrl.trim() : "";
  return (
    <header className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs font-medium text-zinc-700">
          <span className="inline-block h-2 w-2 rounded-full bg-emerald-500" />
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="kicker" value={content.kicker} />
        </div>
        <Link className="text-sm font-medium underline" href="/cms">
          CMS
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
        <div className={heroImg ? "lg:col-span-7" : "lg:col-span-8"}>
          <h1 className="text-pretty text-4xl font-semibold tracking-tight sm:text-5xl">
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="headline"
              value={content.headline}
              as="span"
              className="block"
            />
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-zinc-600">
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="subheadline"
              value={content.subheadline}
              as="span"
              className="block"
              multiline
            />
          </p>
        </div>
        {heroImg ? (
          <div className="lg:col-span-5">
            <CmsSelectable enabled={preview} sectionId={id} fieldKey="imageUrl" className="block">
              <img
                src={heroImg}
                alt=""
                className="w-full rounded-3xl border border-zinc-200 bg-white object-cover shadow-sm"
              />
            </CmsSelectable>
          </div>
        ) : null}
        <div className="flex flex-col gap-3 lg:col-span-4 lg:items-end">
          <Link
            href={content.primaryCtaHref || "/"}
            className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-700"
            onClick={preview ? (e) => e.preventDefault() : undefined}
          >
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="primaryCtaText"
              value={content.primaryCtaText}
            />
          </Link>
          <Link
            href={content.secondaryCtaHref || "/"}
            className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100"
            onClick={preview ? (e) => e.preventDefault() : undefined}
          >
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="secondaryCtaText"
              value={content.secondaryCtaText}
            />
          </Link>
        </div>
      </div>
    </header>
  );
}

function HomeHighlightsSection({
  id,
  content,
  preview,
}: {
  id: string;
  content: HomeHighlightsContent;
  preview: boolean;
}) {
  return (
    <section className="flex flex-wrap gap-2">
      {(content.items ?? []).map((h, idx) => (
        <div
          key={`${h}-${idx}`}
          className="rounded-full border border-zinc-200 bg-white px-3 py-1 text-xs text-zinc-700"
        >
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="items" itemIndex={idx} value={h} />
        </div>
      ))}
    </section>
  );
}

function HomeFeaturesSection({
  id,
  content,
  preview,
}: {
  id: string;
  content: HomeFeaturesContent;
  preview: boolean;
}) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-lg font-semibold tracking-tight">
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="title" value={content.title} />
        </h2>
        <div className="text-xs text-zinc-600">Template: home</div>
      </div>
      <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(content.items ?? []).map((f, idx) => (
          <div
            key={`${f}-${idx}`}
            className="rounded-2xl border border-zinc-200 bg-zinc-50 p-4"
          >
            <div className="text-sm font-medium">
              <CmsInlineText enabled={preview} sectionId={id} fieldKey="items" itemIndex={idx} value={f} />
            </div>
            <div className="mt-2 text-xs text-zinc-600">Edit this item in the CMS.</div>
          </div>
        ))}
      </div>
    </section>
  );
}

function HomeNewsletterSection({
  id,
  content,
  preview,
}: {
  id: string;
  content: HomeNewsletterContent;
  preview: boolean;
}) {
  return (
    <section className="rounded-3xl border border-zinc-200 bg-white p-6">
      <div className="grid grid-cols-1 gap-6 md:grid-cols-12 md:items-center">
        <div className="md:col-span-7">
          <h3 className="text-lg font-semibold tracking-tight">
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="title" value={content.title} />
          </h3>
          <p className="mt-2 text-sm leading-6 text-zinc-600">
            <CmsInlineText
              enabled={preview}
              sectionId={id}
              fieldKey="blurb"
              value={content.blurb}
              as="span"
              className="block"
              multiline
            />
          </p>
        </div>
        <form className="flex flex-col gap-3 md:col-span-5" onSubmit={(e) => e.preventDefault()}>
          <input
            className="h-10 w-full rounded-xl border border-zinc-200 bg-white px-3 text-sm outline-none ring-zinc-400 focus:ring-2"
            placeholder={content.placeholder}
          />
          <button
            type="submit"
            className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-700"
          >
            <CmsInlineText enabled={preview} sectionId={id} fieldKey="buttonText" value={content.buttonText} />
          </button>
          <div className="text-xs text-zinc-600">Demo only (no email integration).</div>
        </form>
      </div>
    </section>
  );
}

function HomeFooterSection({
  id,
  content,
  preview,
}: {
  id: string;
  content: HomeFooterContent;
  preview: boolean;
}) {
  return (
    <footer className="flex items-center justify-between gap-4 border-t border-zinc-200 pt-8 text-xs text-zinc-600">
      <div>
        <CmsInlineText enabled={preview} sectionId={id} fieldKey="leftText" value={content.leftText} />
      </div>
      <div className="flex items-center gap-3">
        <Link
          className="underline"
          href={content.link1Href || "/"}
          onClick={preview ? (e) => e.preventDefault() : undefined}
        >
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="link1Text" value={content.link1Text} />
        </Link>
        <Link
          className="underline"
          href={content.link2Href || "/cms"}
          onClick={preview ? (e) => e.preventDefault() : undefined}
        >
          <CmsInlineText enabled={preview} sectionId={id} fieldKey="link2Text" value={content.link2Text} />
        </Link>
      </div>
    </footer>
  );
}

# Site Import (YAML) — v1

This repo is **Convex-first**: the source of truth is the Convex database (`pages`, `navbars`).

The YAML importer is an **AI-friendly input format** to bulk create/update content. After import,
humans can continue editing pages and navigation in the CMS UI.

## Quick Start

1. Create a YAML file (example below) at `content/site.yml`.
2. In the CMS, open `/cms/import` and paste the YAML (or use the CLI importer if you prefer).
3. Run a dry-run first, then apply.

## Import Semantics

- `mode: create`: creates missing pages; skips existing pages.
- `mode: upsert`: creates missing pages; updates **only fields provided** on existing pages (`title`, `template`, `published`, `body`, `content`).

## YAML Shape

```yml
version: 1
mode: create # create | upsert

pages:
  - slug: home
    title: Home
    published: true
    template: home
    # body can be plain text or HTML; RichHtml sanitizes on render.
    body: |
      <p>Welcome to the site.</p>
    # content is template-specific (for `home`, it’s a `_sections` array).
    content:
      _sections:
        - id: hero-1
          type: hero
          data:
            kicker: New
            headline: Elite Racing Cycles
            subheadline: High-end bikes, built fast.
            imageUrl: asset:yolo-1.png
            primaryCtaText: Shop
            primaryCtaHref: /shop
            secondaryCtaText: CMS
            secondaryCtaHref: /cms

  - slug: shop
    title: Shop
    published: true
    template: basic
    body: |
      <h1>Shop</h1>
      <p>Catalog coming soon.</p>

  - slug: drill-visualization
    title: Drill Visualization
    published: true
    template: drillVisualization
    content:
      _theme:
        preset: casefleet
        baseFontSize: "16px"
        primaryColor: "#4f48e4"
        borderColor: "#dde1fb"
        sectionPadding: "72px"
      _sections:
        - id: hero-1
          type: hero
          data:
            kicker: Feature: 3D Drill Visualization
            headline: Verify geometry before narratives harden.
            primaryCtaText: Get Early Access
            primaryCtaHref: https://www.canetoad.ai/sign-in

navbar:
  key: main
  template: nav # nav | dark-nav
  items:
    - type: page
      slug: home
    - type: page
      slug: shop
    - type: link
      label: CMS
      url: /cms
```

### Asset References

In YAML you can use strings starting with `asset:` to reference files under `public/`.

Examples:
- `asset:yolo-1.png` → `/yolo-1.png`
- `asset:catalog/elite/CerveloS5.webp` → `/catalog/elite/CerveloS5.webp`

The CMS importer does **not** search your filesystem; it only rewrites `asset:` to `/...`.
The CLI importer can optionally resolve `asset:` values by searching under `public/`.

## CLI Importer

The repo includes a small CLI wrapper that calls the Convex import mutation.

Examples:

```bash
# Dry run (recommended first)
CMS_EMAIL="admin@example.com" CMS_PASSWORD="..." npm run import:site -- --file content/site.yml --dry-run

# Apply (upsert updates existing pages)
CMS_EMAIL="admin@example.com" CMS_PASSWORD="..." npm run import:site -- --file content/site.yml --mode upsert
```

Flags:
- `--file <path>` (defaults to `content/site.yml`)
- `--mode create|upsert`
- `--dry-run`
- `--no-strict` (don’t error if navbar references a missing slug)
- `--no-resolve-assets` (don’t scan `public/` for `asset:` matches)

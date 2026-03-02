"use client";

import Link from "next/link";
import * as React from "react";
import { useMutation } from "convex/react";
import { anyApi } from "convex/server";
import { clearCmsSessionToken, readCmsSessionToken } from "@/lib/cmsSession";

const api = anyApi;

type ImportPageSpec = {
  slug: string;
  title?: string;
  body?: string;
  template?: string;
  content?: unknown;
  published?: boolean;
};

type ImportNavbarSpec =
  | {
      key?: string;
      template?: string;
      items: Array<
        | { type: "page"; slug: string }
        | { type: "link"; label: string; url: string }
      >;
    }
  | undefined;

type ImportSpec = {
  version?: number;
  mode?: "create" | "upsert";
  pages?: ImportPageSpec[];
  navbar?: ImportNavbarSpec;
};

function parseMaybeJson(text: string): unknown {
  const t = text.trim();
  if (!t) return null;
  if (!t.startsWith("{") && !t.startsWith("[")) return null;
  return JSON.parse(t);
}

function isRecord(x: unknown): x is Record<string, unknown> {
  return Boolean(x) && typeof x === "object" && !Array.isArray(x);
}

function normalizeImportSpec(raw: unknown): { ok: true; spec: Required<Pick<ImportSpec, "mode">> & ImportSpec } | { ok: false; error: string } {
  if (!isRecord(raw)) return { ok: false, error: "Top-level must be an object." };
  const modeRaw = raw.mode;
  const mode: "create" | "upsert" =
    modeRaw === "upsert" ? "upsert" : "create";

  const pagesRaw = raw.pages;
  if (pagesRaw !== undefined && !Array.isArray(pagesRaw)) {
    return { ok: false, error: "`pages` must be an array." };
  }

  const navbarRaw = raw.navbar;
  if (navbarRaw !== undefined && navbarRaw !== null && !isRecord(navbarRaw)) {
    return { ok: false, error: "`navbar` must be an object." };
  }

  return { ok: true, spec: { ...(raw as ImportSpec), mode } };
}

const EXAMPLE_YAML = `version: 1
mode: create # create | upsert

pages:
  - slug: home
    title: Home
    published: true
    template: home
    body: |
      <p>Welcome to YOLO CMS.</p>
    content:
      _sections:
        - id: hero-1
          type: hero
          data:
            kicker: New
            headline: Ship fast. Edit later.
            subheadline: This home page was imported from YAML.
            imageUrl: asset:yolo-1.png
            primaryCtaText: Open CMS
            primaryCtaHref: /cms
            secondaryCtaText: View pages
            secondaryCtaHref: /

navbar:
  key: main
  template: nav
  items:
    - type: page
      slug: home
    - type: link
      label: CMS
      url: /cms
`;

export default function CmsImportPage() {
  const sessionToken = readCmsSessionToken() ?? "";
  const logout = useMutation(api.auth.logout);
  const importSite = useMutation(api.importSite.run);

  const [text, setText] = React.useState("");
  const [parseError, setParseError] = React.useState<string | null>(null);
  const [spec, setSpec] = React.useState<ImportSpec | null>(null);
  const [strict, setStrict] = React.useState(true);

  const [result, setResult] = React.useState<unknown>(null);
  const [runError, setRunError] = React.useState<string | null>(null);
  const [isRunning, setIsRunning] = React.useState(false);

  async function parseInput(value: string) {
    setParseError(null);
    setSpec(null);
    setResult(null);
    setRunError(null);

    const trimmed = value.trim();
    if (!trimmed) return;

    try {
      // Prefer JSON if it looks like JSON; otherwise parse YAML.
      const json = parseMaybeJson(trimmed);
      const raw =
        json !== null
          ? json
          : (await import("yaml")).parse(trimmed);
      const normalized = normalizeImportSpec(raw);
      if (!normalized.ok) {
        setParseError(normalized.error);
        return;
      }
      setSpec(normalized.spec);
    } catch (err) {
      setParseError(err instanceof Error ? err.message : "Failed to parse input");
    }
  }

  async function run(dryRun: boolean) {
    setRunError(null);
    setResult(null);
    if (!spec) {
      setRunError("Nothing to import. Paste YAML first.");
      return;
    }
    setIsRunning(true);
    try {
      const pages = Array.isArray(spec.pages) ? spec.pages : [];
      const navbar = spec.navbar ?? undefined;
      const res = await importSite({
        sessionToken,
        mode: spec.mode ?? "create",
        dryRun,
        strict,
        pages,
        navbar,
      });
      setResult(res);
    } catch (err) {
      setRunError(err instanceof Error ? err.message : "Import failed");
    } finally {
      setIsRunning(false);
    }
  }

  const pageCount = Array.isArray(spec?.pages) ? spec!.pages!.length : 0;
  const hasNavbar = Boolean(spec?.navbar);

  return (
    <div className="min-h-screen bg-zinc-50 px-6 py-16 font-sans text-zinc-900 dark:bg-black dark:text-zinc-50">
      <div className="mx-auto w-full max-w-3xl">
        <header className="flex items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Import</h1>
            <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
              Paste a YAML site spec to bulk create/update pages and navbar.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-3">
            <Link className="text-sm font-medium underline" href="/cms">
              CMS
            </Link>
            <Link className="text-sm font-medium underline" href="/cms/templates">
              Templates
            </Link>
            <button
              type="button"
              className="text-sm font-medium underline"
              onClick={async () => {
                try {
                  if (sessionToken) await logout({ sessionToken });
                } finally {
                  clearCmsSessionToken();
                  window.location.href = "/cms/login";
                }
              }}
            >
              Sign out
            </button>
          </div>
        </header>

        <section className="mt-10 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm font-semibold">YAML</div>
            <button
              type="button"
              className="text-sm font-medium underline"
              onClick={() => {
                setText(EXAMPLE_YAML);
                void parseInput(EXAMPLE_YAML);
              }}
            >
              Load example
            </button>
          </div>

          <textarea
            value={text}
            onChange={(e) => {
              const v = e.target.value;
              setText(v);
              void parseInput(v);
            }}
            className="mt-3 min-h-[280px] w-full rounded-2xl border border-zinc-200 bg-white p-3 font-mono text-xs leading-6 outline-none ring-zinc-400 focus:ring-2 dark:border-zinc-800 dark:bg-zinc-950"
            placeholder="Paste YAML here…"
          />

          {parseError ? (
            <div className="mt-3 text-sm text-red-600 dark:text-red-400">{parseError}</div>
          ) : spec ? (
            <div className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
              Parsed: {pageCount} page(s){hasNavbar ? ", navbar" : ""} • mode:{" "}
              <span className="font-mono">{spec.mode ?? "create"}</span>
            </div>
          ) : null}

          <div className="mt-4 flex flex-wrap items-center justify-between gap-4">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={strict}
                onChange={(e) => setStrict(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 dark:border-zinc-700"
              />
              Strict navbar refs
            </label>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={isRunning || !spec}
                onClick={() => void run(true)}
                className="inline-flex h-10 items-center justify-center rounded-full border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-50 dark:hover:bg-zinc-900"
              >
                {isRunning ? "Running…" : "Dry run"}
              </button>
              <button
                type="button"
                disabled={isRunning || !spec}
                onClick={() => {
                  if (spec?.mode === "upsert") {
                    if (!confirm("Upsert mode will update existing pages. Continue?")) return;
                  }
                  void run(false);
                }}
                className="inline-flex h-10 items-center justify-center rounded-full bg-zinc-900 px-4 text-sm font-medium text-white hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-50 dark:text-black dark:hover:bg-zinc-200"
              >
                Apply
              </button>
            </div>
          </div>

          {runError ? (
            <div className="mt-3 text-sm text-red-600 dark:text-red-400">{runError}</div>
          ) : null}
        </section>

        {result ? (
          <section className="mt-6 rounded-2xl border border-zinc-200 bg-white p-5 dark:border-zinc-800 dark:bg-zinc-950">
            <div className="text-sm font-semibold">Result</div>
            <pre className="mt-3 whitespace-pre-wrap rounded-2xl border border-zinc-200 bg-zinc-50 p-3 text-xs leading-6 dark:border-zinc-800 dark:bg-black">
              {JSON.stringify(result, null, 2)}
            </pre>
            <div className="mt-3 text-xs text-zinc-600 dark:text-zinc-400">
              Tip: open <span className="font-mono">docs/import-site.md</span> for the full spec.
            </div>
          </section>
        ) : null}
      </div>
    </div>
  );
}


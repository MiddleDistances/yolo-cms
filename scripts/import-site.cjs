#!/usr/bin/env node
/* eslint-disable @typescript-eslint/no-require-imports */

const fs = require("node:fs");
const path = require("node:path");
const { ConvexHttpClient } = require("convex/browser");

function readText(filePath) {
  return fs.readFileSync(filePath, "utf8");
}

function parseEnvFile(text) {
  const out = {};
  for (const line of text.split(/\r?\n/g)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const idx = trimmed.indexOf("=");
    if (idx === -1) continue;
    const key = trimmed.slice(0, idx).trim();
    const val = trimmed.slice(idx + 1).trim();
    out[key] = val;
  }
  return out;
}

function loadConvexUrl() {
  if (process.env.NEXT_PUBLIC_CONVEX_URL) return process.env.NEXT_PUBLIC_CONVEX_URL;
  const envLocalPath = path.join(process.cwd(), ".env.local");
  if (fs.existsSync(envLocalPath)) {
    const parsed = parseEnvFile(readText(envLocalPath));
    if (parsed.NEXT_PUBLIC_CONVEX_URL) return parsed.NEXT_PUBLIC_CONVEX_URL;
  }
  return "";
}

function parseArgs(argv) {
  const args = {
    file: "",
    mode: "",
    dryRun: false,
    strict: true,
    resolveAssets: true,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a) continue;
    if (a === "--file") args.file = argv[++i] || "";
    else if (a === "--mode") args.mode = argv[++i] || "";
    else if (a === "--dry-run") args.dryRun = true;
    else if (a === "--no-strict") args.strict = false;
    else if (a === "--strict") args.strict = true;
    else if (a === "--no-resolve-assets") args.resolveAssets = false;
    else if (a === "--resolve-assets") args.resolveAssets = true;
  }
  return args;
}

function isRecord(x) {
  return Boolean(x) && typeof x === "object" && !Array.isArray(x);
}

function normalizeSpec(raw) {
  if (!isRecord(raw)) throw new Error("Top-level YAML must be an object");
  const mode = raw.mode === "upsert" ? "upsert" : "create";
  const pages = Array.isArray(raw.pages) ? raw.pages : [];
  const navbar = isRecord(raw.navbar) ? raw.navbar : undefined;
  return { ...raw, mode, pages, navbar };
}

function walkPublicFiles(publicDir) {
  /** @type {string[]} */
  const out = [];
  /** @type {string[]} */
  const stack = [publicDir];
  while (stack.length) {
    const dir = stack.pop();
    if (!dir) continue;
    for (const ent of fs.readdirSync(dir, { withFileTypes: true })) {
      if (ent.name.startsWith(".")) continue;
      const full = path.join(dir, ent.name);
      if (ent.isDirectory()) stack.push(full);
      else if (ent.isFile()) out.push(full);
    }
  }
  return out;
}

function toWebPath(publicDir, absolutePath) {
  const rel = path.relative(publicDir, absolutePath).replaceAll(path.sep, "/");
  return `/${rel.replace(/^\/+/, "")}`;
}

function wildcardToRegex(pattern) {
  const escaped = pattern.replaceAll(/[.+^${}()|[\]\\]/g, "\\$&");
  const withWildcards = escaped.replaceAll(/\\\*/g, ".*").replaceAll(/\\\?/g, ".");
  return new RegExp(`^${withWildcards}$`, "i");
}

function resolveAssetValue(value, publicDir, index) {
  const raw = value.trim();
  if (!raw.toLowerCase().startsWith("asset:")) return value;
  const needle = raw.slice("asset:".length).trim().replace(/^\/+/, "");
  if (!needle) return value;

  // If already a path under public, prefer it.
  const exact = path.join(publicDir, needle);
  if (fs.existsSync(exact) && fs.statSync(exact).isFile()) return toWebPath(publicDir, exact);

  // If it's just a filename, try to find it anywhere under public.
  const hasSlash = needle.includes("/") || needle.includes("\\");
  const hasWildcard = needle.includes("*") || needle.includes("?");

  const candidates = index
    .filter((abs) => {
      const rel = path.relative(publicDir, abs).replaceAll(path.sep, "/");
      if (hasWildcard) return wildcardToRegex(needle).test(rel);
      if (hasSlash) return rel.toLowerCase() === needle.toLowerCase();
      return path.basename(rel).toLowerCase() === needle.toLowerCase();
    })
    .sort((a, b) => a.length - b.length);

  if (candidates.length === 0) return `/${needle}`;
  return toWebPath(publicDir, candidates[0]);
}

function resolveAssetsInHtml(html, publicDir, index) {
  return String(html).replaceAll(
    /(src|href)=(['"])asset:([^'"]+)\2/gi,
    (_m, attr, q, val) => {
      const resolved = resolveAssetValue(`asset:${val}`, publicDir, index);
      return `${attr}=${q}${resolved}${q}`;
    },
  );
}

function resolveAssetsDeep(value, publicDir, index) {
  if (typeof value === "string") {
    const v = value.trim();
    if (v.toLowerCase().startsWith("asset:")) return resolveAssetValue(value, publicDir, index);
    if (/asset:/i.test(v)) return resolveAssetsInHtml(value, publicDir, index);
    return value;
  }
  if (Array.isArray(value)) return value.map((v) => resolveAssetsDeep(v, publicDir, index));
  if (!isRecord(value)) return value;
  const out = {};
  for (const [k, v] of Object.entries(value)) out[k] = resolveAssetsDeep(v, publicDir, index);
  return out;
}

async function main() {
  const argv = process.argv.slice(2);
  const args = parseArgs(argv);

  const file = args.file || path.join(process.cwd(), "content", "site.yml");
  if (!fs.existsSync(file)) {
    throw new Error(`Missing input file: ${file}`);
  }

  const convexUrl = loadConvexUrl();
  if (!convexUrl) throw new Error("Missing NEXT_PUBLIC_CONVEX_URL (set env var or .env.local)");

  const YAML = require("yaml");
  const raw = YAML.parse(readText(file));
  let spec = normalizeSpec(raw);
  if (args.mode === "create" || args.mode === "upsert") spec.mode = args.mode;

  const publicDir = path.join(process.cwd(), "public");
  const publicIndex = args.resolveAssets && fs.existsSync(publicDir) ? walkPublicFiles(publicDir) : [];
  if (args.resolveAssets) {
    spec = resolveAssetsDeep(spec, publicDir, publicIndex);
  }

  const client = new ConvexHttpClient(convexUrl, { skipConvexDeploymentUrlCheck: true });

  const sessionToken =
    process.env.CMS_SESSION_TOKEN ||
    (await (async () => {
      const email = process.env.CMS_EMAIL;
      const password = process.env.CMS_PASSWORD;
      if (!email || !password) {
        throw new Error(
          "Set CMS_SESSION_TOKEN or CMS_EMAIL + CMS_PASSWORD to run imports from the CLI.",
        );
      }
      const res = await client.mutation("auth:login", { email, password });
      if (!res || typeof res !== "object" || !res.sessionToken) {
        throw new Error("Login failed");
      }
      return res.sessionToken;
    })());

  const result = await client.mutation("importSite:run", {
    sessionToken,
    mode: spec.mode,
    dryRun: Boolean(args.dryRun),
    strict: Boolean(args.strict),
    pages: Array.isArray(spec.pages) ? spec.pages : [],
    navbar: spec.navbar || undefined,
  });

  console.log(JSON.stringify(result, null, 2));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});

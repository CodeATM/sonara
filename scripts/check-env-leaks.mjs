#!/usr/bin/env node
/**
 * check-env-leaks — repository-wide guard against secret/env exposure in the
 * browser bundle.
 *
 * What it checks (source code + root .env* files, excluding build artifacts):
 *   1. Every `process.env.<NAME>` / `import.meta.env.<NAME>` reference.
 *   2. Public-framework prefixes (NEXT_PUBLIC_/VITE_/REACT_APP_/EXPO_PUBLIC_/
 *      PUBLIC_) and fails any variable that is NOT on the approved CLIENT-SAFE
 *      allowlist, or whose name smells like a secret (API_KEY, SECRET, TOKEN,
 *      PASSWORD, DATABASE, PRIVATE_KEY, ENCRYPTION, CREDENTIAL, CONNECTION).
 *   3. Accidental serialization hazards: `...process.env` spreads and
 *      `JSON.stringify(process.env)` / `res.json(process.env)` patterns.
 *   4. Any `import.meta.env` usage (Vite-style; must not appear in this app).
 *
 * Add a new variable here ONLY when it is genuinely public data that is safe
 * for end users to see in the browser bundle. Everything else must stay
 * server-only without a public prefix.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** The ONLY approved public-prefixed (client-bundled) variables. */
const APPROVED_PUBLIC = new Set(["NEXT_PUBLIC_APP_URL"]);

/** Sub-string markers that make a public-prefixed name an outright secret. */
const SECRET_MARKERS =
  /(API_KEY|SECRET|PASSWORD|TOKEN|DATABASE|PRIVATE_KEY|ENCRYPTION|CREDENTIAL|CONNECTION)/i;

const PUBLIC_PREFIX = /^(NEXT_PUBLIC_|VITE_|REACT_APP_|EXPO_PUBLIC_|PUBLIC_)(.+)$/;

const ENV_VAR = /\b(process\.env|import\.meta\.env)\.([A-Za-z0-9_]+)(?![A-Za-z0-9_])/g;
const ENV_SPREAD = /\.\.\.\s*process\.env/g;
const ENV_SERIALIZE = /(?:JSON\.stringify|res\.json|res\.send)\(\s*process\.env\b/g;
const IMPORT_META_BARE = /import\.meta\.env\b/g;

const SCAN_DIRS = ["app", "components", "config", "lib", "schemas", "scripts"];
const SCAN_FILES = ["middleware.ts", "next.config.ts"];
const SKIP_DIRS = new Set([
  "node_modules",
  ".next",
  "dist",
  "public",
  "docs",
  ".kiro",
  ".git",
]);
const TEXT_EXT = new Set([
  ".ts",
  ".tsx",
  ".js",
  ".jsx",
  ".mjs",
  ".cjs",
  ".json",
]);

const violations = [];
const seenNames = new Map();

function note(name, file, line, message) {
  if (!seenNames.has(name)) seenNames.set(name, []);
  seenNames.get(name).push(`${file}:${line}`);
  violations.push(`  ${file}:${line}: ${message}`);
}

function scanText(text, file) {
  const lines = text.split("\n");

  for (const [regex, kind] of [
    [ENV_VAR, "env-var"],
    [ENV_SPREAD, "spread"],
    [ENV_SERIALIZE, "serialize"],
    [IMPORT_META_BARE, "import-meta"],
  ]) {
    regex.lastIndex = 0;
    let match;
    while ((match = regex.exec(text)) !== null) {
      const lineNo = text.slice(0, match.index).split("\n").length;
      const name = match[2];
      const lineText = lines[lineNo - 1]?.trim() ?? "";

      if (kind === "spread") {
        violations.push(
          `  ${file}:${lineNo}: \`...process.env\` spread — can serialize secrets (${lineText.slice(0, 80)})`,
        );
        continue;
      }
      if (kind === "serialize") {
        violations.push(
          `  ${file}:${lineNo}: \`process.env\` serialized into output — potential secret leak (${lineText.slice(0, 80)})`,
        );
        continue;
      }
      if (kind === "import-meta") {
        violations.push(
          `  ${file}:${lineNo}: \`import.meta.env\` used — Vite-style bundling, forbidden here (${lineText.slice(0, 80)})`,
        );
        continue;
      }

      // env-var: classify by name
      const publicMatch = PUBLIC_PREFIX.exec(name);
      if (publicMatch) {
        if (APPROVED_PUBLIC.has(name)) {
          continue; // vetted CLIENT-SAFE
        }
        if (SECRET_MARKERS.test(name)) {
          note(
            name,
            file,
            lineNo,
            `PUBLIC-prefixed SECRET "${name}" — would be inlined into the browser bundle. Remove the public prefix and access it server-only.`,
          );
        } else {
          note(
            name,
            file,
            lineNo,
            `Unapproved public-prefixed variable "${name}". Add to APPROVED_PUBLIC only if it is safe public data, otherwise keep it server-only without the prefix.`,
          );
        }
      } else if (SECRET_MARKERS.test(name)) {
        // Server-only variable (no public prefix) — fine wherever it is used.
        continue;
      }
    }
  }
}

function scanFile(filePath) {
  const text = readFileSync(filePath, "utf8");
  scanText(text, filePath);
}

function walk(dir) {
  for (const entry of readdirSync(dir)) {
    if (SKIP_DIRS.has(entry)) continue;
    const full = join(dir, entry);
    const stat = statSync(full);
    if (stat.isDirectory()) {
      walk(full);
    } else if (
      TEXT_EXT.has(entry.slice(entry.lastIndexOf("."))) &&
      !full.replace(/\\/g, "/").endsWith("scripts/check-env-leaks.mjs")
    ) {
      scanFile(full);
    }
  }
}

function scanEnvFiles(root) {
  for (const entry of readdirSync(root)) {
    if (!/^\.env/.test(entry) || entry === ".env.production") continue;
    const text = readFileSync(join(root, entry), "utf8");
    for (const line of text.split("\n")) {
      const m = /^([A-Z_][A-Z0-9_]*)=/.exec(line.trim());
      if (!m) continue;
      const name = m[1];
      const publicMatch = PUBLIC_PREFIX.exec(name);
      if (!publicMatch) continue;
      if (APPROVED_PUBLIC.has(name)) continue;
      if (SECRET_MARKERS.test(name)) {
        violations.push(
          `  ${entry}:1: PUBLIC-prefixed SECRET "${name}" declared in env file. Remove the prefix; keep it server-only.`,
        );
      } else {
        violations.push(
          `  ${entry}:1: Unapproved public-prefixed variable "${name}" in env file. Remove it unless it is vetted public data.`,
        );
      }
    }
  }
}

const root = process.cwd();
for (const dir of SCAN_DIRS) {
  if (statSyncSafe(join(root, dir))) walk(join(root, dir));
}
for (const file of SCAN_FILES) {
  const p = join(root, file);
  if (statSyncSafe(p)) scanFile(p);
}
scanEnvFiles(root);

if (violations.length > 0) {
  console.error(`[check-env] ❌ ${violations.length} violation(s) found:`);
  console.error(violations.join("\n"));
  console.error(
    "\n[check-env] Fix these before building. Secrets must be server-only (no public prefix).",
  );
  process.exit(1);
}

console.log("[check-env] ✅ No public-prefixed or serialized environment variables found.");
console.log("[check-env] Approved CLIENT-SAFE vars: " + [...APPROVED_PUBLIC].join(", "));

function statSyncSafe(p) {
  try {
    return statSync(p);
  } catch {
    return null;
  }
}
#!/usr/bin/env node
// Public-hygiene scanner: secrets, personal emails, infrastructure IDs, tracked .env files.
// Usage:
//   node check-public.mjs --all        scan every tracked file
//   node check-public.mjs --staged     scan files staged for commit
//   node check-public.mjs <files...>   scan the given files
// Exit code 1 when findings are reported. No dependencies.

import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const PATTERNS = [
  { id: "private-key", re: /-----BEGIN [A-Z ]*PRIVATE KEY-----/ },
  { id: "anthropic-key", re: /\bsk-ant-[A-Za-z0-9_-]{20,}/ },
  { id: "openai-key", re: /\bsk-(?:proj-)?[A-Za-z0-9_-]{32,}/ },
  { id: "github-token", re: /\b(?:ghp|gho|ghu|ghs|ghr)_[A-Za-z0-9]{30,}\b|\bgithub_pat_[A-Za-z0-9_]{40,}/ },
  { id: "aws-access-key", re: /\bAKIA[0-9A-Z]{16}\b/ },
  { id: "stripe-live-key", re: /\b(?:sk|rk)_live_[A-Za-z0-9]{20,}/ },
  { id: "slack-token", re: /\bxox[abprs]-[A-Za-z0-9-]{10,}/ },
  { id: "jwt", re: /\beyJ[A-Za-z0-9_-]{10,}\.eyJ[A-Za-z0-9_-]{10,}\.[A-Za-z0-9_-]{10,}/ },
  { id: "supabase-key", re: /\bsb_(?:secret|publishable)_[A-Za-z0-9_-]{10,}/ },
  { id: "supabase-project-url", re: /\b[a-z0-9]{20}\.supabase\.(?:co|in)\b/ },
  {
    id: "hardcoded-secret",
    re: /\b(?:api[_-]?key|secret|password|passwd|access[_-]?token|auth[_-]?token)\b\s*[:=]\s*["'`][^"'`\s]{12,}["'`]/i,
  },
  { id: "email", re: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g },
];

// Emails that are safe to publish.
const EMAIL_ALLOW = [
  /@example\.(?:com|org|net)$/i,
  /@[a-z0-9.-]+\.(?:test|invalid|example|localhost)$/i,
  /@users\.noreply\.github\.com$/i,
  /^noreply@anthropic\.com$/i,
  /^(?:git|npm)@/i,
];

const SKIP_EXT = new Set([
  ".png", ".jpg", ".jpeg", ".gif", ".webp", ".ico", ".svg", ".pdf", ".woff", ".woff2",
  ".ttf", ".otf", ".mp3", ".mp4", ".webm", ".zip", ".gz", ".lockb",
]);
const SKIP_NAMES = new Set(["package-lock.json", "bun.lockb", "yarn.lock", "pnpm-lock.yaml"]);
const MAX_BYTES = 1_000_000;

export function loadIgnore(root) {
  const file = path.join(root, ".publicignore");
  const ignore = { paths: [], lines: [] };
  if (!existsSync(file)) return ignore;
  for (const raw of readFileSync(file, "utf8").split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    if (line.startsWith("path:")) ignore.paths.push(line.slice(5).trim());
    else ignore.lines.push(new RegExp(line));
  }
  return ignore;
}

function isEnvFile(file) {
  const base = path.basename(file);
  return /^\.env(\..+)?$/.test(base) && !/\.(example|sample|template)$/.test(base);
}

function mask(s) {
  return s.length <= 8 ? "****" : `${s.slice(0, 4)}…${s.slice(-2)}`;
}

/** Scan a text blob. Returns [{file, line, id, match}] */
export function scanText(text, file = "<text>", ignore = { paths: [], lines: [] }) {
  const findings = [];
  const lines = text.split("\n");
  lines.forEach((content, i) => {
    if (ignore.lines.some((re) => re.test(content))) return;
    if (/public-hygiene:\s*allow/.test(content)) return;
    for (const { id, re } of PATTERNS) {
      const global = new RegExp(re.source, re.flags.includes("g") ? re.flags : re.flags + "g");
      for (const m of content.matchAll(global)) {
        if (id === "email" && EMAIL_ALLOW.some((a) => a.test(m[0]))) continue;
        findings.push({ file, line: i + 1, id, match: mask(m[0]) });
      }
    }
  });
  return findings;
}

export function scanFiles(files, root = process.cwd()) {
  const ignore = loadIgnore(root);
  const findings = [];
  for (const rel of files) {
    if (ignore.paths.some((p) => rel === p || rel.startsWith(p.endsWith("/") ? p : p + "/"))) continue;
    if (isEnvFile(rel)) {
      findings.push({ file: rel, line: 0, id: "env-file-tracked", match: path.basename(rel) });
      continue;
    }
    if (SKIP_NAMES.has(path.basename(rel)) || SKIP_EXT.has(path.extname(rel).toLowerCase())) continue;
    const abs = path.resolve(root, rel);
    if (!existsSync(abs) || !statSync(abs).isFile() || statSync(abs).size > MAX_BYTES) continue;
    const buf = readFileSync(abs);
    if (buf.includes(0)) continue; // binary
    findings.push(...scanText(buf.toString("utf8"), rel, ignore));
  }
  return findings;
}

function git(args, cwd) {
  return execFileSync("git", args, { cwd, encoding: "utf8" }).split("\n").filter(Boolean);
}

export function main(argv = process.argv.slice(2), cwd = process.cwd()) {
  let files;
  if (argv.includes("--staged")) files = git(["diff", "--cached", "--name-only", "--diff-filter=ACMR"], cwd);
  else if (argv.includes("--all") || argv.length === 0) files = git(["ls-files"], cwd);
  else files = argv.filter((a) => !a.startsWith("--"));

  const findings = scanFiles(files, cwd);
  if (findings.length === 0) {
    console.log(`public-hygiene: OK (${files.length} files scanned)`);
    return 0;
  }
  console.error(`public-hygiene: ${findings.length} finding(s)`);
  for (const f of findings) console.error(`  ${f.file}:${f.line}  [${f.id}]  ${f.match}`);
  console.error(
    "\nRemove the value (use an env var), or if it is a false positive add a pattern to .publicignore\n" +
      "or append the comment `public-hygiene: allow` on that line with a reason.",
  );
  return 1;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  process.exit(main());
}

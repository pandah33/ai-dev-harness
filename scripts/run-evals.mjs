#!/usr/bin/env node
// Minimal eval runner. Finds *.eval.json files, runs each case through the suite's adapter,
// scores it, writes a Markdown report and exits 1 if any suite is below its threshold.
//
// Suite file:
// {
//   "name": "faq-bot",
//   "adapter": "./adapter.mjs",        // default export: async (input) => string
//   "threshold": 0.8,                   // share of graded (non-skipped) cases that must pass
//   "judgeModel": "claude-sonnet-5-5",  // optional; default EVAL_JUDGE_MODEL or claude-haiku-5-5; a case can override
//   "requiresEnv": ["ANTHROPIC_API_KEY"], // optional; if any is missing, every case is skipped (never passed)
//   "cases": [
//     { "id": "greets", "input": "hello", "expect": { "type": "contains", "value": "hi" } },
//     { "id": "tone", "input": "…", "expect": { "type": "judge", "rubric": "Answer is polite and under 50 words." } }
//   ]
// }
//
// Usage: node run-evals.mjs [dir=evals] [--report-dir evals/reports] [--require-judge]

import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

export function findSuites(dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = path.join(dir, name);
    if (name === "node_modules" || name === "reports") continue;
    if (statSync(p).isDirectory()) out.push(...findSuites(p));
    else if (name.endsWith(".eval.json")) out.push(p);
  }
  return out.sort();
}

async function judge(output, rubric, input, model) {
  const key = process.env.ANTHROPIC_API_KEY;
  if (!key) return { status: "skipped", reason: "no ANTHROPIC_API_KEY" };
  model = model || process.env.EVAL_JUDGE_MODEL || "claude-haiku-5-5";
  const prompt =
    `You are grading an AI system's output against a rubric. Be strict.\n\n` +
    `<input>\n${input}\n</input>\n<output>\n${output}\n</output>\n<rubric>\n${rubric}\n</rubric>\n\n` +
    `Reply with JSON only: {"pass": true|false, "reason": "<one sentence>"}`;
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model, max_tokens: 200, messages: [{ role: "user", content: prompt }] }),
  });
  if (!res.ok) return { status: "error", reason: `judge HTTP ${res.status}` };
  const body = await res.json();
  const text = body?.content?.[0]?.text ?? "";
  const m = text.match(/\{[\s\S]*\}/);
  try {
    const verdict = JSON.parse(m?.[0] ?? "");
    return { status: verdict.pass ? "pass" : "fail", reason: verdict.reason };
  } catch {
    return { status: "error", reason: "judge returned non-JSON" };
  }
}

export async function grade(output, expect, input, judgeFn = judge, judgeModel) {
  const out = String(output ?? "");
  switch (expect.type) {
    case "equals":
      return { status: out.trim() === String(expect.value).trim() ? "pass" : "fail" };
    case "contains":
      return { status: out.toLowerCase().includes(String(expect.value).toLowerCase()) ? "pass" : "fail" };
    case "not_contains":
      return { status: out.toLowerCase().includes(String(expect.value).toLowerCase()) ? "fail" : "pass" };
    case "regex":
      return { status: new RegExp(expect.value, expect.flags ?? "i").test(out) ? "pass" : "fail" };
    case "judge":
      return judgeFn(out, expect.rubric, typeof input === "string" ? input : JSON.stringify(input), expect.judgeModel ?? judgeModel);
    default:
      return { status: "error", reason: `unknown expect.type "${expect.type}"` };
  }
}

export async function runSuite(file, { judgeFn } = {}) {
  const suite = JSON.parse(readFileSync(file, "utf8"));
  const missing = (suite.requiresEnv ?? []).filter((k) => !process.env[k]);
  if (missing.length) {
    const results = suite.cases.map((c) => ({ id: c.id, expect: c.expect.type, status: "skipped", reason: `missing ${missing.join(", ")}` }));
    return { name: suite.name ?? path.basename(file), file, threshold: suite.threshold ?? 1, total: results.length, graded: 0, passed: 0, skipped: results.length, rate: null, ok: true, results };
  }
  const adapterPath = path.resolve(path.dirname(file), suite.adapter);
  const { default: adapter } = await import(pathToFileURL(adapterPath).href);
  const results = [];
  for (const c of suite.cases) {
    let output;
    let verdict;
    try {
      output = await adapter(c.input);
      verdict = await grade(output, c.expect, c.input, judgeFn, suite.judgeModel);
    } catch (err) {
      verdict = { status: "error", reason: err.message };
    }
    results.push({ id: c.id, expect: c.expect.type, output, ...verdict });
  }
  const graded = results.filter((r) => r.status !== "skipped");
  const passed = graded.filter((r) => r.status === "pass").length;
  const rate = graded.length ? passed / graded.length : null;
  const threshold = suite.threshold ?? 1;
  return {
    name: suite.name ?? path.basename(file),
    file,
    threshold,
    total: results.length,
    graded: graded.length,
    passed,
    skipped: results.length - graded.length,
    rate,
    ok: rate === null ? true : rate >= threshold,
    results,
  };
}

export function toMarkdown(r) {
  const pct = r.rate === null ? "n/a" : `${Math.round(r.rate * 100)}%`;
  const lines = [
    `# Eval report — ${r.name}`,
    "",
    `- Run: ${new Date().toISOString()}`,
    `- Result: **${r.graded === 0 ? "SKIPPED (no evidence)" : r.ok ? "PASS" : "FAIL"}** — ${r.passed}/${r.graded} graded cases passed (${pct}), threshold ${Math.round(r.threshold * 100)}%`,
    `- Skipped: ${r.skipped}`,
    "",
    "| Case | Check | Status | Note |",
    "|------|-------|--------|------|",
    ...r.results.map((x) => `| ${x.id} | ${x.expect} | ${x.status} | ${(x.reason ?? "").replace(/\|/g, "/")} |`),
    "",
  ];
  return lines.join("\n");
}

export async function main(argv = process.argv.slice(2)) {
  const ri = argv.indexOf("--report-dir");
  const positional = argv.filter((a, i) => !a.startsWith("--") && !(ri >= 0 && i === ri + 1));
  const dir = positional[0] ?? "evals";
  const reportDir = ri >= 0 ? argv[ri + 1] : path.join(dir, "reports");
  const requireJudge = argv.includes("--require-judge");

  const suites = findSuites(dir);
  if (suites.length === 0) {
    console.log(`evals: no *.eval.json found in ${dir}`);
    return 0;
  }
  mkdirSync(reportDir, { recursive: true });
  let failed = false;
  for (const file of suites) {
    const r = await runSuite(file);
    writeFileSync(path.join(reportDir, `${r.name}.md`), toMarkdown(r));
    const pct = r.rate === null ? "n/a" : `${Math.round(r.rate * 100)}%`;
    const label = r.graded === 0 ? "SKIP" : r.ok ? "PASS" : "FAIL";
    console.log(`${label}  ${r.name}: ${r.passed}/${r.graded} (${pct}, threshold ${Math.round(r.threshold * 100)}%), ${r.skipped} skipped`);
    if (!r.ok || (requireJudge && r.skipped > 0)) failed = true;
  }
  return failed ? 1 : 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  main().then((code) => process.exit(code));
}

#!/usr/bin/env node
// SessionStart hook: injects the project's living context (CONTEXT.md) and the harness rule index,
// so every session starts from the same written state instead of chat memory.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const rulesDir = path.join(here, "..", "rules");
const projectDir = process.env.CLAUDE_PROJECT_DIR || process.cwd();
const MAX = 8000;

const out = ["# ai-dev-harness — session context", ""];

const rules = existsSync(rulesDir) ? readdirSync(rulesDir).filter((f) => f.endsWith(".md")).sort() : [];
out.push("Layer 0 rules (read the relevant one before acting):");
for (const r of rules) out.push(`- ${path.join(rulesDir, r)}`);
out.push("");

const ctx = path.join(projectDir, "CONTEXT.md");
if (existsSync(ctx)) {
  const text = readFileSync(ctx, "utf8");
  out.push("## Project CONTEXT.md (layer 2)", "", text.length > MAX ? text.slice(0, MAX) + "\n…(truncated)" : text);
} else {
  out.push("No CONTEXT.md in this project yet. Run the `harness-init` skill to set the project up.");
}
out.push("", "Reminder: update CONTEXT.md at the end of any session that changed a decision, the state or the plan.");

console.log(out.join("\n"));

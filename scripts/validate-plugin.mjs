#!/usr/bin/env node
// Validates the plugin layout: manifests parse, required fields exist, every skill and agent
// has front matter with name + description, hooks reference files that exist.

import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const errors = [];
const json = (p) => {
  try {
    return JSON.parse(readFileSync(path.join(root, p), "utf8"));
  } catch (e) {
    errors.push(`${p}: ${e.message}`);
    return {};
  }
};

const plugin = json(".claude-plugin/plugin.json");
for (const k of ["name", "version", "description"]) if (!plugin[k]) errors.push(`plugin.json: missing "${k}"`);
const market = json(".claude-plugin/marketplace.json");
if (!market.plugins?.some((p) => p.name === plugin.name)) errors.push("marketplace.json: plugin not listed");

function frontMatter(file) {
  const m = readFileSync(file, "utf8").match(/^---\n([\s\S]*?)\n---/);
  if (!m) return null;
  return Object.fromEntries(
    m[1].split("\n").map((l) => l.match(/^(\w[\w-]*):\s*(.*)$/)).filter(Boolean).map((x) => [x[1], x[2]]),
  );
}

for (const dir of readdirSync(path.join(root, "skills"))) {
  const f = path.join(root, "skills", dir, "SKILL.md");
  const fm = existsSync(f) ? frontMatter(f) : null;
  if (!fm?.name || !fm?.description) errors.push(`skills/${dir}/SKILL.md: needs front matter name + description`);
  else if (fm.name !== dir) errors.push(`skills/${dir}: name "${fm.name}" must match folder`);
}
for (const f of readdirSync(path.join(root, "agents")).filter((x) => x.endsWith(".md"))) {
  const fm = frontMatter(path.join(root, "agents", f));
  if (!fm?.name || !fm?.description) errors.push(`agents/${f}: needs front matter name + description`);
  else if (!["haiku", "sonnet", "opus", "fable", "inherit"].includes(fm.model))
    errors.push(`agents/${f}: model must be one of haiku, sonnet, opus, fable, inherit (rules/50-model-routing.md)`);
}

const hooks = json("hooks/hooks.json");
for (const groups of Object.values(hooks.hooks ?? {}))
  for (const g of groups)
    for (const h of g.hooks ?? []) {
      const m = h.command?.match(/\$\{CLAUDE_PLUGIN_ROOT\}\/([^"\s]+)/);
      if (m && !existsSync(path.join(root, m[1]))) errors.push(`hooks.json: missing file ${m[1]}`);
    }

if (errors.length) {
  console.error(errors.map((e) => `✗ ${e}`).join("\n"));
  process.exit(1);
}
console.log("plugin layout: OK");

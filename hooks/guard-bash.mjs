#!/usr/bin/env node
// PreToolUse hook for the Bash tool. Blocks risky git and shell commands and runs the
// public-hygiene scan before commits and pushes. Exit code 2 = block (stderr is shown to the agent).

import { execFileSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const CHECK = path.join(here, "..", "scripts", "check-public.mjs");
const PROTECTED = ["main", "master"];

/** Pure policy check. Returns { block: boolean, reason?: string, scan?: "staged"|"all" } */
export function evaluate(command, { branch } = {}) {
  const cmd = ` ${command.replace(/\s+/g, " ")} `;
  const segments = command.split(/&&|\|\||;|\n/).map((s) => s.trim());

  if (/\bgit\b/.test(cmd) && /\s--no-verify\b/.test(cmd)) {
    return { block: true, reason: "`--no-verify` is not allowed: fix what the check reports instead." };
  }
  if (/\brm\s+-[a-z]*r[a-z]*\s+(?:-[a-z]+\s+)*(?:\/|~\/?|\$HOME\/?|\S*\.git\/?)(?:\s|$)/i.test(cmd)) {
    return { block: true, reason: "Refusing to recursively delete `/`, `~` or a `.git` folder." };
  }

  let scan;
  for (const seg of segments) {
    const push = seg.match(/^git\s+push\b(.*)$/);
    if (push) {
      const args = push[1].trim().split(/\s+/).filter(Boolean);
      if (args.some((a) => a === "-f" || a.startsWith("--force"))) {
        return { block: true, reason: "Force-push is not allowed. Open a new commit or a new branch instead." };
      }
      const refs = args.filter((a) => !a.startsWith("-")).slice(1); // drop remote name
      const targets = refs.map((r) => (r.includes(":") ? r.split(":").pop() : r)).map((r) => r.replace(/^\+/, "").replace(/^refs\/heads\//, ""));
      const pushesProtected =
        targets.some((t) => PROTECTED.includes(t)) || (targets.length === 0 && PROTECTED.includes(branch ?? ""));
      if (pushesProtected) {
        return {
          block: true,
          reason: "Direct push to main is not allowed. Push a branch (feat/…, fix/…) and open a PR.",
        };
      }
      scan = "all";
    } else if (/^git\s+commit\b/.test(seg) && scan !== "all") {
      scan = "staged";
    }
  }
  return { block: false, scan };
}

function currentBranch(cwd) {
  try {
    return execFileSync("git", ["rev-parse", "--abbrev-ref", "HEAD"], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
  } catch {
    return undefined;
  }
}

async function readStdin() {
  let data = "";
  for await (const chunk of process.stdin) data += chunk;
  return data;
}

async function run() {
  let input = {};
  try {
    input = JSON.parse((await readStdin()) || "{}");
  } catch {
    return 0; // never break the agent on malformed input
  }
  const command = input?.tool_input?.command;
  if (typeof command !== "string") return 0;
  const cwd = input.cwd || process.env.CLAUDE_PROJECT_DIR || process.cwd();

  const verdict = evaluate(command, { branch: currentBranch(cwd) });
  if (verdict.block) {
    console.error(`[ai-dev-harness] Blocked: ${verdict.reason}`);
    return 2;
  }
  if (verdict.scan) {
    try {
      execFileSync("node", [CHECK, verdict.scan === "staged" ? "--staged" : "--all"], { cwd, stdio: ["ignore", "ignore", "pipe"] });
    } catch (err) {
      if (err.status === 1) {
        console.error(`[ai-dev-harness] Blocked by public-hygiene check:\n${err.stderr?.toString() ?? ""}`);
        return 2;
      }
      // Not a git repo or git unavailable: let the command run, CI will catch it.
    }
  }
  return 0;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === path.resolve(process.argv[1])) {
  run().then((code) => process.exit(code));
}

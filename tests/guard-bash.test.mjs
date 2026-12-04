import { test } from "node:test";
import assert from "node:assert/strict";
import { evaluate } from "../hooks/guard-bash.mjs";

const blocked = (cmd, branch = "feat/x") => evaluate(cmd, { branch }).block;

test("blocks pushes to main, explicit or implicit", () => {
  assert.ok(blocked("git push origin main"));
  assert.ok(blocked("git push origin HEAD:main"));
  assert.ok(blocked("git push origin feat/x:refs/heads/master"));
  assert.ok(blocked("git push", "main"));
  assert.ok(blocked("git add . && git commit -m x && git push origin main"));
});

test("allows pushing a feature branch and asks for a full scan", () => {
  const v = evaluate("git push -u origin feat/login", { branch: "feat/login" });
  assert.equal(v.block, false);
  assert.equal(v.scan, "all");
});

test("blocks force-push and --no-verify", () => {
  assert.ok(blocked("git push --force origin feat/x"));
  assert.ok(blocked("git push -f"));
  assert.ok(blocked("git push --force-with-lease origin feat/x"));
  assert.ok(blocked("git commit --no-verify -m x"));
});

test("commits trigger a staged scan", () => {
  assert.deepEqual(evaluate("git commit -m 'feat: x'", { branch: "feat/x" }), { block: false, scan: "staged" });
});

test("blocks destructive rm", () => {
  assert.ok(blocked("rm -rf /"));
  assert.ok(blocked("rm -rf ~"));
  assert.ok(blocked("rm -rf .git"));
  assert.ok(!blocked("rm -rf node_modules"));
  assert.ok(!blocked("rm -rf ./dist"));
});

test("ignores unrelated commands", () => {
  assert.deepEqual(evaluate("npm test", { branch: "main" }), { block: false, scan: undefined });
  assert.ok(!blocked("git status", "main"));
});

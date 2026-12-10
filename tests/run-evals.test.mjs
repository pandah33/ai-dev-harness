import { test } from "node:test";
import assert from "node:assert/strict";
import path from "node:path";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { fileURLToPath } from "node:url";
import { grade, runSuite } from "../scripts/run-evals.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const suite = path.join(here, "..", "evals", "examples", "study-tips.eval.json");

test("deterministic graders", async () => {
  assert.equal((await grade("Hello World", { type: "contains", value: "world" })).status, "pass");
  assert.equal((await grade("Hello", { type: "not_contains", value: "bye" })).status, "pass");
  assert.equal((await grade("abc", { type: "equals", value: "abd" })).status, "fail");
  assert.equal((await grade("25-minute", { type: "regex", value: "\\d+-minute" })).status, "pass");
  assert.equal((await grade("x", { type: "nope" })).status, "error");
});

test("judge cases are skipped, never passed, without a judge", async () => {
  const skip = async () => ({ status: "skipped" });
  const r = await runSuite(suite, { judgeFn: skip });
  assert.equal(r.skipped, 1);
  assert.equal(r.graded, r.total - 1);
  assert.equal(r.passed, r.graded);
  assert.equal(r.ok, true);
});

test("a failing judge drags the suite below threshold", async () => {
  const fail = async () => ({ status: "fail", reason: "too long" });
  const r = await runSuite(suite, { judgeFn: fail });
  assert.equal(r.ok, false);
});

test("judge model: case overrides suite, suite overrides default", async () => {
  const seen = [];
  const spy = async (_o, _r, _i, model) => (seen.push(model), { status: "pass" });
  await grade("x", { type: "judge", rubric: "r" }, "i", spy, "suite-model");
  await grade("x", { type: "judge", rubric: "r", judgeModel: "case-model" }, "i", spy, "suite-model");
  await grade("x", { type: "judge", rubric: "r" }, "i", spy);
  assert.deepEqual(seen, ["suite-model", "case-model", undefined]);
});

test("suites that require a missing env var are fully skipped, adapter never loaded", async () => {
  const dir = mkdtempSync(path.join(tmpdir(), "ev-"));
  const f = path.join(dir, "x.eval.json");
  writeFileSync(f, JSON.stringify({ name: "x", adapter: "./does-not-exist.mjs", requiresEnv: ["HARNESS_TEST_UNSET_VAR"], cases: [{ id: "a", input: "i", expect: { type: "contains", value: "v" } }] }));
  const r = await runSuite(f);
  assert.equal(r.skipped, 1);
  assert.equal(r.passed, 0);
  assert.equal(r.rate, null);
});

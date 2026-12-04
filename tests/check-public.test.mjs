import { test } from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { scanFiles, scanText } from "../scripts/check-public.mjs";

// Fake secrets are assembled at runtime so this file never contains one.
const fake = {
  anthropic: "sk-" + "ant-" + "a1B2".repeat(8),
  github: "gh" + "p_" + "x".repeat(36),
  aws: "AK" + "IA" + "ABCDEFGHIJKLMNOP",
  jwt: ["eyJ" + "a".repeat(20), "eyJ" + "b".repeat(20), "c".repeat(20)].join("."),
  supabaseUrl: "https://" + "abcdefghijklmnopqrst" + ".supabase" + ".co",
  email: "jane.doe" + "@" + "gmail.com",
};

const ids = (text) => scanText(text).map((f) => f.id);

test("detects common secret formats", () => {
  assert.ok(ids(`KEY=${fake.anthropic}`).includes("anthropic-key"));
  assert.ok(ids(fake.github).includes("github-token"));
  assert.ok(ids(fake.aws).includes("aws-access-key"));
  assert.ok(ids(`const k = "${fake.jwt}"`).includes("jwt"));
  assert.ok(ids(`url: ${fake.supabaseUrl}`).includes("supabase-project-url"));
  assert.ok(ids(`password = "hunter2hunter2"`).includes("hardcoded-secret"));  // public-hygiene: allow (fake test value)
});

test("flags personal emails but allows safe ones", () => {
  assert.deepEqual(ids(`contact ${fake.email}`), ["email"]);
  assert.deepEqual(ids("user@example.com, bot@users.noreply.github.com"), []);
});

test("masks the matched value", () => {
  const [f] = scanText(fake.anthropic);
  assert.ok(!f.match.includes(fake.anthropic));
});

test("inline allow comment suppresses a line", () => {
  assert.deepEqual(ids(`${fake.email} // public-hygiene: allow (public contact)`), []);
});

test("clean text has no findings", () => {
  assert.deepEqual(ids("const url = import.meta.env.VITE_SUPABASE_URL;"), []);
});

test("scanFiles flags tracked .env but not .env.example, and honours .publicignore", () => {
  const dir = mkdtempSync(path.join(tmpdir(), "cp-"));
  writeFileSync(path.join(dir, ".env"), "X=1");
  writeFileSync(path.join(dir, ".env.example"), "X=");
  writeFileSync(path.join(dir, "a.txt"), fake.email);
  writeFileSync(path.join(dir, ".publicignore"), "path:fixtures\n");
  writeFileSync(path.join(dir, "fixtures"), "");
  const found = scanFiles([".env", ".env.example", "a.txt"], dir).map((f) => `${f.file}:${f.id}`);
  assert.deepEqual(found.sort(), [".env:env-file-tracked", "a.txt:email"]);
});

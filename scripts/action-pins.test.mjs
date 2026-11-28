#!/usr/bin/env node
/**
 * Every third-party GitHub Action in .github/workflows/ must be pinned to a
 * full 40-character commit SHA so upstream tag moves cannot alter CI.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const workflowsDir = join(root, ".github", "workflows");
const files = readdirSync(workflowsDir).filter((f) => /\.ya?ml$/.test(f));

const violations = [];
let checked = 0;
for (const file of files) {
  const lines = readFileSync(join(workflowsDir, file), "utf8").split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = /^\s*(?:-\s*)?uses:\s*([^\s#]+)/.exec(lines[i]);
    if (!m) continue;
    const ref = m[1];
    if (ref.startsWith("./")) continue;
    checked++;
    const at = ref.lastIndexOf("@");
    const sha = at > 0 ? ref.slice(at + 1) : "";
    if (!/^[0-9a-f]{40}$/.test(sha)) {
      violations.push(`.github/workflows/${file}:${i + 1}: ${ref} is not pinned to a 40-char commit SHA`);
    }
  }
}

assert.ok(checked > 0, "expected at least one action reference in .github/workflows/");
assert.deepEqual(violations, [], violations.join("\n"));
console.log(`action pins: ok (${checked} references pinned to 40-char SHAs)`);

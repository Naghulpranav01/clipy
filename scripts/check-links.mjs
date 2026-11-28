#!/usr/bin/env node
/**
 * Checks relative Markdown links in READMEs and CONTRIBUTING.md.
 */
import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const markdownFiles = [
  join(root, "README.md"),
  join(root, "CONTRIBUTING.md"),
  join(root, "desktop", "README.md"),
];
const pluginsDir = join(root, "plugins");
for (const name of readdirSync(pluginsDir)) {
  const readme = join(pluginsDir, name, "README.md");
  if (existsSync(readme)) markdownFiles.push(readme);
}

const broken = [];
let checked = 0;
for (const file of markdownFiles) {
  const text = readFileSync(file, "utf8");
  const dir = dirname(file);
  for (const m of text.matchAll(/\[[^\]]*\]\(([^)\s]+)(?:\s+"[^"]*")?\)/g)) {
    const target = m[1];
    if (/^(https?:|mailto:|#)/.test(target)) continue;
    const clean = target.split("#")[0];
    if (!clean) continue;
    checked++;
    const resolved = resolve(dir, clean);
    if (!existsSync(resolved) && !(clean.endsWith("/") && existsSync(resolved) && statSync(resolved).isDirectory())) {
      broken.push(`${relative(root, file)}: broken link "${target}"`);
    }
  }
}

assert.ok(checked > 0, "expected relative links to check");
assert.deepEqual(broken, [], broken.join("\n"));
console.log(`markdown links: ok (${checked} relative links across ${markdownFiles.length} files)`);

#!/usr/bin/env node
/**
 * Every package a plugin runs through npx is pinned to an exact version, and
 * all plugins pin the same @clipy/cli. The Claude plugin directory refuses
 * unpinned npx packages, and a skill pinned to an older CLI than the Record
 * button would behave differently in the same session.
 *
 * When a new @clipy/cli is released, bump every pin in plugins/ together.
 */
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { dirname, join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const pluginsDir = join(root, "plugins");

function walk(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (name === "node_modules") return [];
    return statSync(path).isDirectory() ? walk(path) : [path];
  });
}

const files = walk(pluginsDir).filter((f) => /\.(md|tsx?|json|mjs|js|toml)$/.test(f));
const versions = new Map();
const problems = [];
for (const file of files) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file);
  for (const m of text.matchAll(/npx(?:'|")?\s*,?\s*(?:'|")?(?:-y(?:'|")?\s*,?\s*(?:'|")?)?(@?[a-z0-9@/._-]+)/gi)) {
    const spec = m[1];
    const at = spec.lastIndexOf("@");
    const version = at > 0 ? spec.slice(at + 1) : "";
    if (!/^\d+\.\d+\.\d+$/.test(version)) {
      problems.push(`${rel}: npx ${spec} is not pinned to an exact version`);
      continue;
    }
    const name = spec.slice(0, at);
    if (!versions.has(name)) versions.set(name, new Set());
    versions.get(name).add(`${version} (${rel})`);
  }
}

assert.deepEqual(problems, [], problems.join("\n"));
const cli = [...(versions.get("@clipy/cli") ?? [])];
const distinct = new Set(cli.map((v) => v.split(" ")[0]));
assert.ok(cli.length > 0, "expected the plugins to run @clipy/cli through npx");
assert.equal(distinct.size, 1, `plugins pin different @clipy/cli versions:\n${cli.join("\n")}`);
const pinnedCli = [...distinct][0];

function semverCmp(a, b) {
  const pa = a.split(".").map(Number);
  const pb = b.split(".").map(Number);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] ?? 0) !== (pb[i] ?? 0)) return (pa[i] ?? 0) - (pb[i] ?? 0);
  }
  return 0;
}

// #225: Verify .claude-plugin/marketplace.json matches plugins/ folders.
const marketplacePath = join(root, ".claude-plugin", "marketplace.json");
const marketplace = JSON.parse(readFileSync(marketplacePath, "utf8"));
const listedSources = new Set();
for (const entry of marketplace.plugins ?? []) {
  const sourceDir = join(root, entry.source);
  assert.ok(statSync(sourceDir).isDirectory(), `marketplace source missing: ${entry.source}`);
  listedSources.add(relative(pluginsDir, sourceDir));
  const pluginJsonPath = join(sourceDir, ".claude-plugin", "plugin.json");
  const pluginJson = JSON.parse(readFileSync(pluginJsonPath, "utf8"));
  assert.equal(pluginJson.name, entry.name, `${entry.source}: plugin.json name (${pluginJson.name}) != marketplace name (${entry.name})`);
  assert.ok(statSync(join(sourceDir, "README.md")).isFile(), `${entry.source}: missing README.md`);
  if (pluginJson.icon) {
    assert.ok(statSync(join(sourceDir, pluginJson.icon)).isFile(), `${entry.source}: missing icon ${pluginJson.icon}`);
  }
}
for (const folder of readdirSync(pluginsDir)) {
  const folderPath = join(pluginsDir, folder);
  if (!statSync(folderPath).isDirectory()) continue;
  if (folder === "gemini-watch") {
    assert.ok(statSync(join(folderPath, "gemini-extension.json")).isFile(), "plugins/gemini-watch/gemini-extension.json missing");
    assert.ok(statSync(join(folderPath, "README.md")).isFile(), "plugins/gemini-watch/README.md missing");
    assert.ok(statSync(join(folderPath, "commands", "watch.toml")).isFile(), "plugins/gemini-watch/commands/watch.toml missing");
    const claudeWatch = readFileSync(join(pluginsDir, "watch", "skills", "watch", "SKILL.md"), "utf8").split("---\n", 3)[2].trimStart();
    const geminiWatch = readFileSync(join(folderPath, "GEMINI.md"), "utf8").trimStart();
    assert.equal(geminiWatch, claudeWatch, "plugins/gemini-watch/GEMINI.md drifted from plugins/watch/skills/watch/SKILL.md");
    continue;
  }
  assert.ok(listedSources.has(folder), `plugins/${folder} is not listed in .claude-plugin/marketplace.json`);
}

// #224: Keep minimum CLI version in sync across plugins and flag unnoted newer CLI mentions.
const registerSrc = readFileSync(join(pluginsDir, "clipy-record", "hooks", "register.tsx"), "utf8");
const minMatch = /const MIN_VERSION = '(\d+\.\d+\.\d+)'/.exec(registerSrc);
assert.ok(minMatch, "MIN_VERSION not found in plugins/clipy-record/hooks/register.tsx");
const minVersion = minMatch[1];

const recordSkill = readFileSync(join(pluginsDir, "record", "skills", "record", "SKILL.md"), "utf8");
assert.ok(recordSkill.includes(`${minVersion} or later`), `plugins/record/skills/record/SKILL.md must mention "${minVersion} or later"`);

const clipyRecordReadme = readFileSync(join(pluginsDir, "clipy-record", "README.md"), "utf8");
assert.ok(clipyRecordReadme.includes(`${minVersion} or later`), `plugins/clipy-record/README.md must mention "${minVersion} or later"`);

for (const file of files.filter((f) => f.endsWith(".md"))) {
  const text = readFileSync(file, "utf8");
  const rel = relative(root, file);
  for (const m of text.matchAll(/CLI (\d+\.\d+\.\d+) or later([^\n]*)/g)) {
    const mentioned = m[1];
    const restOfLine = m[2] ?? "";
    if (semverCmp(mentioned, pinnedCli) > 0 && !restOfLine.includes(pinnedCli)) {
      assert.fail(`${rel}: mentions "CLI ${mentioned} or later" newer than pinned @clipy/cli@${pinnedCli} without noting the fallback lacks it`);
    }
  }
}

console.log(`plugin pins & marketplace: ok (@clipy/cli@${pinnedCli} in ${cli.length} places, min ${minVersion})`);

#!/usr/bin/env node
/**
 * Strict AREC (Agent Recording) 1.4 validator for Clipy Local's `recording.arec`.
 * No network at test time; validates both structure and relative asset links.
 *
 * Usage:
 *   node desktop/scripts/validate-arec.mjs --strict <path/to/recording.arec>
 *   node desktop/scripts/validate-arec.mjs --self-test
 */
import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const REQUIRED_HEADINGS = [
  "## Metadata",
  "## Evidence boundaries",
  "## How to use this recording",
  "## Capture gaps",
  "## Important moments and screenshots",
];

export function validateArecDocument(content, dirPath, { strict = true } = {}) {
  const errors = [];
  const warnings = [];

  const fmMatch = content.match(/^<!--\s*arec\r?\n([\s\S]*?)\r?\n-->/);
  if (!fmMatch) {
    errors.push("Missing AREC comment header (`<!-- arec ... -->`) at start of document.");
  } else {
    const fm = fmMatch[1];
    if (!/^spec_version:\s*1\.\d+/m.test(fm)) {
      errors.push("Missing or invalid `spec_version` in AREC header.");
    }
    if (!/^profile:\s*recording\s*$/m.test(fm)) {
      errors.push("Missing or invalid `profile: recording` in AREC header.");
    }
  }

  if (!/^#\s+\S+/m.test(content)) {
    errors.push("Missing top-level H1 heading (`# <Title>`).");
  }

  for (const heading of REQUIRED_HEADINGS) {
    if (!content.includes(`\n${heading}\n`) && !content.includes(`\r\n${heading}\r\n`)) {
      errors.push(`Missing required section: ${heading}`);
    }
  }

  // Verify relative markdown links resolve inside dirPath when dirPath is provided.
  const linkRe = /!?\[[^\]]*\]\(([^)]+)\)/g;
  for (const match of content.matchAll(linkRe)) {
    const target = match[1].trim();
    if (/^(https?:|clipy(?:-local)?:|#)/i.test(target)) continue;
    if (path.isAbsolute(target) || /^[a-zA-Z]:[\\/]/.test(target)) {
      errors.push(`Asset link must be relative, got absolute path: ${target}`);
      continue;
    }
    if (dirPath) {
      const resolved = path.resolve(dirPath, target);
      if (!resolved.startsWith(path.resolve(dirPath))) {
        errors.push(`Asset link escapes recording directory: ${target}`);
      } else if (!fs.existsSync(resolved)) {
        warnings.push(`Linked asset does not exist on disk: ${target}`);
      }
    }
  }

  if (strict && warnings.length > 0) {
    errors.push(...warnings.map((w) => `strict warning: ${w}`));
  }

  return { ok: errors.length === 0, errors, warnings };
}

function runSelfTest() {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "clipy-arec-test-"));
  try {
    fs.writeFileSync(path.join(tmp, "recording.mp4"), "mp4");
    fs.writeFileSync(path.join(tmp, "transcript.json"), "{}");
    fs.writeFileSync(path.join(tmp, "metadata.json"), "{}");
    fs.writeFileSync(path.join(tmp, "frames.json"), "[]");
    const valid = [
      "<!-- arec",
      "spec_version: 1.4",
      "profile: recording",
      "-->",
      "",
      "# Synthetic local take",
      "",
      "Open in Clipy Local: clipy-local://local/test-1",
      "",
      "## Metadata",
      "",
      "- Format: AREC (Agent Recording), recording profile, saved on this device",
      "- Spec version: 1.4",
      "- Status: Complete",
      "- Recording id: test-1",
      "- Duration: 1000 ms",
      "- Video: [recording.mp4](recording.mp4)",
      "- Full transcript: [transcript.json](transcript.json)",
      "- Recording metadata: [metadata.json](metadata.json)",
      "",
      "## Evidence boundaries",
      "",
      "Resolve relative paths against this document's directory.",
      "",
      "## How to use this recording",
      "",
      "1. Read the status above.",
      "",
      "## Capture gaps",
      "",
      "- No general visual analysis or browser diagnostics.",
      "",
      "## Important moments and screenshots",
      "",
      "Machine-readable frame index: [frames.json](frames.json).",
      "",
    ].join("\n");
    const res = validateArecDocument(valid, tmp, { strict: true });
    assert.equal(res.ok, true, `Expected valid AREC, got: ${res.errors.join("; ")}`);

    // Breaking a required field must fail strict validation.
    const broken = valid.replace("profile: recording\n", "");
    const badRes = validateArecDocument(broken, tmp, { strict: true });
    assert.equal(badRes.ok, false, "Expected missing profile to fail validation");
    console.log("AREC strict validator self-test passed.");
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const args = process.argv.slice(2);
  if (args.includes("--self-test")) {
    runSelfTest();
    process.exit(0);
  }
  const strict = args.includes("--strict");
  const fileArg = args.find((a) => !a.startsWith("-"));
  if (!fileArg) {
    console.error("Usage: validate-arec.mjs [--strict] <recording.arec> | --self-test");
    process.exit(2);
  }
  const abs = path.resolve(fileArg);
  const content = fs.readFileSync(abs, "utf8");
  const res = validateArecDocument(content, path.dirname(abs), { strict });
  if (!res.ok) {
    for (const err of res.errors) console.error(`ERROR: ${err}`);
    process.exit(1);
  }
  console.log(`AREC valid (${strict ? "strict" : "normal"}): ${abs}`);
}

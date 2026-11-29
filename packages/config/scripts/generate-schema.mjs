import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { z } from "zod";
import { storedConfigSchema } from "../dist/schema.js";

const dir = dirname(fileURLToPath(import.meta.url));
const outPath = join(dir, "..", "config.schema.json");

export function buildConfigJsonSchema() {
  return z.toJSONSchema(storedConfigSchema, {
    target: "draft-2020-12",
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const schema = buildConfigJsonSchema();
  writeFileSync(outPath, `${JSON.stringify(schema, null, 2)}\n`);
  process.stdout.write(`Wrote ${outPath}\n`);
}

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { readFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { RegistryEntrySchema, type RegistryEntry } from "../schemas.ts";
import { emitRegistry, readPackageVersion } from "./emitter.ts";
import { pathExists } from "./fs.ts";

const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
const SCAN_OUTPUT_PATH = join(ROOT, "src/generated/scan-output.json");
const GENERATED_REGISTRY_PATH = join(ROOT, "src/generated/registry.json");

function parseScanOutput(raw: unknown): RegistryEntry[] {
  if (!Array.isArray(raw)) throw new Error("scan-output.json must be an array");
  return raw.map((entry, idx) => {
    const result = RegistryEntrySchema.safeParse(entry);
    if (!result.success) {
      throw new Error(`Entry ${idx} in scan-output.json: ${result.error.message}`);
    }
    return result.data;
  });
}

async function main(): Promise<void> {
  if (!(await pathExists(SCAN_OUTPUT_PATH))) {
    console.warn("[emit] scan-output.json not found — skipping");
    return;
  }

  const version = await readPackageVersion(ROOT);
  const rawEntries: unknown = JSON.parse(await readFile(SCAN_OUTPUT_PATH, "utf-8"));
  const entries = parseScanOutput(rawEntries);
  await emitRegistry(entries, [GENERATED_REGISTRY_PATH], { version });
  console.log(`[emit] ${entries.length} entries → ${GENERATED_REGISTRY_PATH}`);
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});

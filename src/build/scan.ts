// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { writeFile, mkdir, rm } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { scanAll } from "./scanner.ts";
import { resolveDefaultTargets } from "./targets.ts";
import type { ScanTarget } from "./types.ts";

export async function removeStaleScanOutput(outputPath: string): Promise<void> {
  await rm(outputPath, { force: true });
}

export async function runScan(
  root: string,
  targets: ScanTarget[] = resolveDefaultTargets(root)
): Promise<void> {
  const outputPath = join(root, "src/generated/scan-output.json");

  if (targets.length === 0) {
    console.warn("[scan] no peer packages in node_modules — skipping");
    await removeStaleScanOutput(outputPath);
    return;
  }

  const entries = await scanAll(targets);

  if (entries.length === 0) {
    console.warn("[scan] zero entries from all targets — skipping");
    await removeStaleScanOutput(outputPath);
    return;
  }

  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, JSON.stringify(entries, null, 2) + "\n", "utf-8");
  console.log(`[scan] ${entries.length} entries → ${outputPath}`);
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  const ROOT = dirname(dirname(dirname(fileURLToPath(import.meta.url))));
  runScan(ROOT).catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}

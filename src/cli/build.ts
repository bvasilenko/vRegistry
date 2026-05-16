// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { scanAll } from "../build/scanner.ts";
import { resolveDefaultTargets } from "../build/targets.ts";
import { emitRegistry, readPackageVersion } from "../build/emitter.ts";

const ROOT = join(dirname(fileURLToPath(import.meta.url)), "../..");

export async function runBuild(): Promise<void> {
  const version = await readPackageVersion(ROOT);
  const targets = resolveDefaultTargets(ROOT);

  console.log(`[vregistry] Scanning ${targets.length} package(s)…`);
  const entries = await scanAll(targets);

  const outputPaths = [
    join(ROOT, "src/generated/registry.json"),
    join(ROOT, "dist/registry.json"),
  ];
  await emitRegistry(entries, outputPaths, { version });

  console.log(`[vregistry] Built ${entries.length} entries → registry.json`);
}

const isMain = process.argv[1] === fileURLToPath(import.meta.url);
if (isMain) {
  runBuild().catch((err: unknown) => {
    console.error(err);
    process.exit(1);
  });
}

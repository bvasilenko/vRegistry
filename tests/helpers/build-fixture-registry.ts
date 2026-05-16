// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { scanAll } from "../../src/build/scanner.ts";
import { emitRegistry, readPackageVersion } from "../../src/build/emitter.ts";
import { FIXTURE_TARGETS } from "./fixture-targets.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "../..");
const GENERATED_REGISTRY_PATH = join(ROOT, "src/generated/registry.json");

export async function buildFixtureRegistry(): Promise<void> {
  const version = await readPackageVersion(ROOT);
  const entries = await scanAll(FIXTURE_TARGETS);
  await emitRegistry(entries, [GENERATED_REGISTRY_PATH], { version });
}

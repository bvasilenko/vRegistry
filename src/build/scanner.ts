// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { join } from "path";
import { pathToFileURL } from "url";
import { RegistryEntrySchema, type RegistryEntry } from "../schemas.ts";
import type { ScanTarget } from "./types.ts";
import { pathExists } from "./fs.ts";

const REGISTRY_META_FILENAME = "registry-meta.ts";

function validateEntries(raw: unknown[], metaPath: string): RegistryEntry[] {
  return raw.map((entry, idx) => {
    const result = RegistryEntrySchema.safeParse(entry);
    if (!result.success) {
      throw new Error(
        `Entry ${idx} in ${metaPath} failed validation:\n${result.error.message}`
      );
    }
    return result.data;
  });
}

export async function scanTarget(target: ScanTarget): Promise<RegistryEntry[]> {
  const metaPath = join(target.srcDir, REGISTRY_META_FILENAME);
  if (!(await pathExists(metaPath))) {
    return [];
  }
  const mod = await import(pathToFileURL(metaPath).href);
  const raw: unknown[] = Array.isArray(mod.registryEntries) ? mod.registryEntries : [];
  return validateEntries(raw, metaPath);
}

export async function scanAll(targets: ScanTarget[]): Promise<RegistryEntry[]> {
  const batches = await Promise.all(targets.map(scanTarget));
  return batches.flat().sort((a, b) => a.id.localeCompare(b.id));
}

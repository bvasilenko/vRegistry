// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { readFile, writeFile, mkdir } from "fs/promises";
import { dirname, join } from "path";
import { RegistrySchema, type RegistryEntry, type Registry } from "../schemas.ts";

export type EmitOptions = {
  readonly version: string;
  readonly generatedAt?: string;
};

export async function readPackageVersion(root: string): Promise<string> {
  const pkg = JSON.parse(await readFile(join(root, "package.json"), "utf-8")) as {
    version: string;
  };
  return pkg.version;
}

function resolveGeneratedAt(override?: string): string {
  return override ?? process.env["REGISTRY_GENERATED_AT"] ?? "1970-01-01T00:00:00.000Z";
}

export function buildRegistryContent(
  entries: RegistryEntry[],
  options: EmitOptions
): string {
  const data: Registry = RegistrySchema.parse({
    version: options.version,
    generatedAt: resolveGeneratedAt(options.generatedAt),
    entries: [...entries].sort((a, b) => a.id.localeCompare(b.id)),
  });
  return JSON.stringify(data, null, 2) + "\n";
}

export async function emitToFile(outputPath: string, content: string): Promise<void> {
  await mkdir(dirname(outputPath), { recursive: true });
  await writeFile(outputPath, content, "utf-8");
}

export async function emitRegistry(
  entries: RegistryEntry[],
  outputPaths: string[],
  options: EmitOptions
): Promise<void> {
  const content = buildRegistryContent(entries, options);
  await Promise.all(outputPaths.map((p) => emitToFile(p, content)));
}

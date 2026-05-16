// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { readFile } from "fs/promises";
import { join } from "path";
import { registry } from "../src/index.ts";
import { FIXTURE_TARGETS } from "./helpers/fixture-targets.ts";

const EXPORT_PATTERNS = (name: string): RegExp[] => [
  new RegExp(`export\\s+(?:const|class|function|type|interface|enum)\\s+${name}\\b`),
  new RegExp(`export\\s+\\{[^}]*\\b${name}\\b[^}]*\\}`),
];

async function findExportInFile(filePath: string, exportName: string): Promise<boolean> {
  try {
    const content = await readFile(filePath, "utf-8");
    return EXPORT_PATTERNS(exportName).some((p) => p.test(content));
  } catch {
    return false;
  }
}

async function resolveExport(
  srcDir: string,
  importPath: string,
  exportName: string
): Promise<boolean> {
  const candidates = [
    join(srcDir, importPath + ".ts"),
    join(srcDir, importPath + ".tsx"),
    join(srcDir, importPath, "index.ts"),
    join(srcDir, importPath, "index.tsx"),
  ];
  for (const candidate of candidates) {
    if (await findExportInFile(candidate, exportName)) return true;
  }
  return false;
}

describe("resolveExport — path resolution algorithm", () => {
  const FAKE_VBLOCKS_SRC = FIXTURE_TARGETS.find((t) => t.packageName === "@booga/vblocks")!.srcDir;

  it("resolves a direct .ts file path", async () => {
    const found = await resolveExport(FAKE_VBLOCKS_SRC, "hero/HeroSplit/index", "HeroSplit");
    expect(found).toBe(true);
  });

  it("resolves via index.ts subdirectory fallback when importPath has no extension", async () => {
    const found = await resolveExport(FAKE_VBLOCKS_SRC, "hero/HeroSplit", "HeroSplit");
    expect(found).toBe(true);
  });

  it("returns false for an export name that does not exist in the file", async () => {
    const found = await resolveExport(FAKE_VBLOCKS_SRC, "hero/HeroSplit/index", "NonExistent");
    expect(found).toBe(false);
  });

  it("returns false for a path that does not exist at all", async () => {
    const found = await resolveExport(FAKE_VBLOCKS_SRC, "no/such/path", "AnyExport");
    expect(found).toBe(false);
  });
});

describe("source export resolution — registry entries", () => {
  it("source.exportName exists in the corresponding fixture source file for every entry", async () => {
    const fixturePackageNames = new Set(FIXTURE_TARGETS.map((t) => t.packageName));

    for (const entry of registry.entries) {
      if (!fixturePackageNames.has(entry.source.package)) continue;

      const target = FIXTURE_TARGETS.find((t) => t.packageName === entry.source.package)!;
      const resolved = await resolveExport(
        target.srcDir,
        entry.source.importPath,
        entry.source.exportName
      );

      expect(
        resolved,
        `${entry.id}: export "${entry.source.exportName}" not found at "${entry.source.importPath}"`
      ).toBe(true);
    }
  });

  it("every entry has non-empty source.package, source.importPath, and source.exportName", () => {
    for (const entry of registry.entries) {
      expect(entry.source.package, `${entry.id}: source.package`).not.toBe("");
      expect(entry.source.importPath, `${entry.id}: source.importPath`).not.toBe("");
      expect(entry.source.exportName, `${entry.id}: source.exportName`).not.toBe("");
    }
  });
});

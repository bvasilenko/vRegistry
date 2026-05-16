// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { existsSync } from "fs";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { resolveDefaultTargets } from "../src/build/targets.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, "fixtures");

describe("resolveDefaultTargets", () => {
  it("returns empty array when no configured packages exist in node_modules", () => {
    const targets = resolveDefaultTargets(join(FIXTURES, "fake-vblocks"));
    expect(targets).toEqual([]);
  });

  it("includes only packages whose node_modules/<pkg>/src directory exists", () => {
    const targets = resolveDefaultTargets(join(FIXTURES, "mock-root"));
    expect(targets).toHaveLength(1);
    expect(targets[0].packageName).toBe("@booga/vui");
  });

  it("includes all configured packages when all node_modules/<pkg>/src directories exist", () => {
    const targets = resolveDefaultTargets(join(FIXTURES, "mock-root-full"));
    expect(targets).toHaveLength(2);
    const names = targets.map((t) => t.packageName);
    expect(names).toContain("@booga/vui");
    expect(names).toContain("@booga/vblocks");
  });

  it("each returned target srcDir is exactly node_modules/<pkg>/src under the given root", () => {
    const root = join(FIXTURES, "mock-root-full");
    const targets = resolveDefaultTargets(root);
    for (const t of targets) {
      expect(t.srcDir).toBe(join(root, "node_modules", t.packageName, "src"));
    }
  });

  it("returned srcDir paths point to existing directories", () => {
    const targets = resolveDefaultTargets(join(FIXTURES, "mock-root-full"));
    for (const t of targets) {
      expect(existsSync(t.srcDir), `srcDir not found: ${t.srcDir}`).toBe(true);
    }
  });
});

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { findById, findByCategory, registry } from "../src/index.ts";

describe("findById", () => {
  it("returns the registered hero-split entry (spec-required fixture)", () => {
    const entry = findById("hero-split");
    expect(entry).toBeDefined();
    expect(entry?.id).toBe("hero-split");
    expect(entry?.name).toBe("HeroSplit");
    expect(entry?.category).toBe("block");
  });

  it("returns undefined for an id that does not exist", () => {
    expect(findById("does-not-exist-xyz")).toBeUndefined();
  });

  it("returns undefined for an empty string id", () => {
    expect(findById("")).toBeUndefined();
  });

  it("is consistent with registry.entries — found entry is reference-equal", () => {
    const entry = findById("hero-split");
    const fromEntries = registry.entries.find((e) => e.id === "hero-split");
    expect(entry).toBe(fromEntries);
  });
});

describe("findByCategory", () => {
  it("returns only entries belonging to the requested category", () => {
    for (const entry of registry.entries) {
      const results = findByCategory(entry.category);
      expect(results.every((e) => e.category === entry.category)).toBe(true);
    }
  });

  it("returns a non-empty array for every category present in the registry", () => {
    const presentCategories = [...new Set(registry.entries.map((e) => e.category))];
    for (const cat of presentCategories) {
      expect(findByCategory(cat).length).toBeGreaterThan(0);
    }
  });

  it("returns empty array for a category with no entries", () => {
    const presentCategories = new Set(registry.entries.map((e) => e.category));
    const unused = (["primitive", "block", "form", "chat", "flow", "layout"] as const).find(
      (c) => !presentCategories.has(c)
    );
    if (unused) {
      expect(findByCategory(unused)).toEqual([]);
    }
  });

  it("every entry is reachable via findByCategory using its own category", () => {
    for (const entry of registry.entries) {
      const results = findByCategory(entry.category);
      expect(results.some((e) => e.id === entry.id)).toBe(true);
    }
  });

  it("union of all per-category results equals the full entry set", () => {
    const allCategories = [...new Set(registry.entries.map((e) => e.category))];
    const combined = allCategories.flatMap((c) => findByCategory(c));
    const combinedIds = new Set(combined.map((e) => e.id));
    const registryIds = new Set(registry.entries.map((e) => e.id));
    expect(combinedIds).toEqual(registryIds);
  });
});

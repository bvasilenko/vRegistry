// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { scanTarget, scanAll } from "../src/build/scanner.ts";
import { FIXTURE_TARGETS } from "./helpers/fixture-targets.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, "fixtures");

describe("scanTarget", () => {
  it("returns empty array when no registry-meta.ts exists in srcDir", async () => {
    const entries = await scanTarget({
      packageName: "@test/empty",
      srcDir: join(FIXTURES, "fake-vblocks/src/hero"),
    });
    expect(entries).toEqual([]);
  });

  it("returns empty array when srcDir itself does not exist", async () => {
    const entries = await scanTarget({
      packageName: "@test/ghost",
      srcDir: join(FIXTURES, "does-not-exist", "src"),
    });
    expect(entries).toEqual([]);
  });

  it("returns empty array when registryEntries export is not an array", async () => {
    const entries = await scanTarget({
      packageName: "@test/non-array",
      srcDir: join(FIXTURES, "non-array-entries/src"),
    });
    expect(entries).toEqual([]);
  });

  it("returns empty array when registryEntries export is an empty array", async () => {
    const entries = await scanTarget({
      packageName: "@test/empty-array",
      srcDir: join(FIXTURES, "fake-vblocks/src/cta"),
    });
    expect(entries).toEqual([]);
  });

  it("returns empty array when registryEntries explicitly exports an empty array", async () => {
    const entries = await scanTarget({
      packageName: "@test/empty-entries",
      srcDir: join(FIXTURES, "empty-entries/src"),
    });
    expect(entries).toEqual([]);
  });

  it("throws a descriptive error when entries fail schema validation", async () => {
    await expect(
      scanTarget({
        packageName: "@test/invalid",
        srcDir: join(FIXTURES, "invalid-entries/src"),
      })
    ).rejects.toThrow(/failed validation/);
  });

  it("returns validated RegistryEntry objects from a valid registry-meta.ts", async () => {
    const entries = await scanTarget(FIXTURE_TARGETS[0]);
    expect(entries.length).toBeGreaterThan(0);
    for (const e of entries) {
      expect(e).toMatchObject({
        id: expect.stringMatching(/^[a-z0-9-]+$/),
        name: expect.any(String),
        category: expect.any(String),
        source: expect.objectContaining({
          package: expect.any(String),
          importPath: expect.any(String),
          exportName: expect.any(String),
        }),
      });
    }
  });
});

describe("scanAll", () => {
  it("returns empty array when given no targets", async () => {
    expect(await scanAll([])).toEqual([]);
  });

  it("aggregates entries from all targets", async () => {
    const single = await scanTarget(FIXTURE_TARGETS[0]);
    const all = await scanAll(FIXTURE_TARGETS);
    expect(all.length).toBeGreaterThanOrEqual(single.length);
  });

  it("output is sorted by id regardless of target order", async () => {
    const forward = await scanAll(FIXTURE_TARGETS);
    const reversed = await scanAll([...FIXTURE_TARGETS].reverse());
    expect(forward.map((e) => e.id)).toEqual(reversed.map((e) => e.id));
  });

  it("output ids are in ascending lexicographic order", async () => {
    const entries = await scanAll(FIXTURE_TARGETS);
    const ids = entries.map((e) => e.id);
    expect(ids).toEqual([...ids].sort((a, b) => a.localeCompare(b)));
  });

  it("propagates rejection when any target has schema-invalid entries", async () => {
    await expect(
      scanAll([
        FIXTURE_TARGETS[0],
        { packageName: "@test/invalid", srcDir: join(FIXTURES, "invalid-entries/src") },
      ])
    ).rejects.toThrow(/failed validation/);
  });

  it("returns [] when all targets produce no entries", async () => {
    const noEntryTargets = [
      { packageName: "@test/empty-array", srcDir: join(FIXTURES, "empty-entries/src") },
      { packageName: "@test/non-array", srcDir: join(FIXTURES, "non-array-entries/src") },
    ];
    expect(await scanAll(noEntryTargets)).toEqual([]);
  });

  it("includes entries from non-empty targets only when mixed with zero-entry targets", async () => {
    const fromSingleTarget = await scanAll([FIXTURE_TARGETS[0]]);
    const fromMixed = await scanAll([
      FIXTURE_TARGETS[0],
      { packageName: "@test/empty", srcDir: join(FIXTURES, "empty-entries/src") },
    ]);
    expect(fromMixed).toEqual(fromSingleTarget);
  });
});

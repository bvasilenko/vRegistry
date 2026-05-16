// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect, beforeAll, afterAll, afterEach } from "vitest";
import { readFile, rm, mkdir, writeFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { tmpdir } from "os";
import { runScan, removeStaleScanOutput } from "../src/build/scan.ts";
import { RegistryEntrySchema } from "../src/schemas.ts";
import { FIXTURE_TARGETS } from "./helpers/fixture-targets.ts";
import { pathExists } from "../src/build/fs.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES = join(__dirname, "fixtures");

describe("removeStaleScanOutput", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-stale-test");

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("deletes an existing file", async () => {
    const outputPath = join(tmpDir, "scan-output.json");
    await mkdir(tmpDir, { recursive: true });
    await writeFile(outputPath, "[]", "utf-8");
    await removeStaleScanOutput(outputPath);
    expect(await pathExists(outputPath)).toBe(false);
  });

  it("resolves without error when the target file does not exist", async () => {
    await expect(
      removeStaleScanOutput(join(tmpDir, "nonexistent.json"))
    ).resolves.not.toThrow();
  });

  it("resolves without error when neither file nor parent directory exist", async () => {
    await expect(
      removeStaleScanOutput(join(tmpDir, "deep/nested/nonexistent.json"))
    ).resolves.not.toThrow();
  });
});

describe("runScan — no targets", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-no-targets-test");
  const outputPath = () => join(tmpDir, "src/generated/scan-output.json");

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("does not produce scan-output.json when targets array is empty", async () => {
    await runScan(tmpDir, []);
    expect(await pathExists(outputPath())).toBe(false);
  });

  it("removes a pre-existing stale scan-output.json when targets array is empty", async () => {
    await mkdir(join(tmpDir, "src/generated"), { recursive: true });
    await writeFile(outputPath(), "[]", "utf-8");
    await runScan(tmpDir, []);
    expect(await pathExists(outputPath())).toBe(false);
  });
});

describe("runScan — zero-entry targets", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-empty-entries-test");
  const outputPath = () => join(tmpDir, "src/generated/scan-output.json");

  const ZERO_ENTRY_TARGETS = [
    { packageName: "@test/empty-array", srcDir: join(FIXTURES, "empty-entries/src") },
    { packageName: "@test/non-array", srcDir: join(FIXTURES, "non-array-entries/src") },
  ];

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("does not produce scan-output.json when all targets resolve to zero entries", async () => {
    await runScan(tmpDir, ZERO_ENTRY_TARGETS);
    expect(await pathExists(outputPath())).toBe(false);
  });

  it("removes a pre-existing stale scan-output.json when all targets resolve to zero entries", async () => {
    await mkdir(join(tmpDir, "src/generated"), { recursive: true });
    await writeFile(outputPath(), "[{\"id\": \"stale\"}]", "utf-8");
    await runScan(tmpDir, ZERO_ENTRY_TARGETS);
    expect(await pathExists(outputPath())).toBe(false);
  });
});

describe("runScan — non-empty entries", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-with-entries-test");
  const outputPath = () => join(tmpDir, "src/generated/scan-output.json");

  beforeAll(async () => {
    await runScan(tmpDir, FIXTURE_TARGETS);
  });

  afterAll(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("writes scan-output.json", async () => {
    expect(await pathExists(outputPath())).toBe(true);
  });

  it("creates parent directory when it does not exist", async () => {
    expect(await pathExists(join(tmpDir, "src/generated"))).toBe(true);
  });

  it("output is valid JSON with a trailing newline", async () => {
    const raw = await readFile(outputPath(), "utf-8");
    expect(() => JSON.parse(raw)).not.toThrow();
    expect(raw.endsWith("\n")).toBe(true);
  });

  it("output is a JSON array", async () => {
    const parsed: unknown = JSON.parse(await readFile(outputPath(), "utf-8"));
    expect(Array.isArray(parsed)).toBe(true);
  });

  it("every entry passes RegistryEntrySchema validation", async () => {
    const entries = JSON.parse(await readFile(outputPath(), "utf-8")) as unknown[];
    for (const entry of entries) {
      expect(RegistryEntrySchema.safeParse(entry).success).toBe(true);
    }
  });

  it("entries are sorted in ascending id order", async () => {
    const entries = JSON.parse(await readFile(outputPath(), "utf-8")) as { id: string }[];
    const ids = entries.map((e) => e.id);
    expect(ids).toEqual([...ids].sort((a, b) => a.localeCompare(b)));
  });
});

describe("runScan — overwrites existing scan-output.json on re-run", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-overwrite-test");
  const outputPath = () => join(tmpDir, "src/generated/scan-output.json");

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("subsequent run with fewer targets produces fewer entries than the first run", async () => {
    await runScan(tmpDir, FIXTURE_TARGETS);
    const firstCount = (JSON.parse(await readFile(outputPath(), "utf-8")) as unknown[]).length;

    await runScan(tmpDir, [FIXTURE_TARGETS[0]]);
    const secondCount = (JSON.parse(await readFile(outputPath(), "utf-8")) as unknown[]).length;

    expect(secondCount).toBeLessThan(firstCount);
  });
});

describe("runScan — error propagation", () => {
  const tmpDir = join(tmpdir(), "vregistry-scan-error-propagation-test");

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("rejects when a target contains schema-invalid entries", async () => {
    await expect(
      runScan(tmpDir, [
        { packageName: "@test/invalid", srcDir: join(FIXTURES, "invalid-entries/src") },
      ])
    ).rejects.toThrow(/failed validation/);
  });

  it("does not write scan-output.json when the scan rejects", async () => {
    await runScan(tmpDir, [
      { packageName: "@test/invalid", srcDir: join(FIXTURES, "invalid-entries/src") },
    ]).catch(() => undefined);
    expect(await pathExists(join(tmpDir, "src/generated/scan-output.json"))).toBe(false);
  });
});

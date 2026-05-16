// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect, afterEach } from "vitest";
import { readFile, rm } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { buildRegistryContent, emitRegistry } from "../src/build/emitter.ts";
import { RegistrySchema } from "../src/schemas.ts";
import type { RegistryEntry } from "../src/schemas.ts";

function makeEntry(id: string, category: RegistryEntry["category"] = "primitive"): RegistryEntry {
  return {
    id,
    name: id.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase()),
    category,
    description: `Test entry: ${id}`,
    dependencies: [],
    source: { package: "@test/pkg", importPath: `components/${id}`, exportName: id },
  };
}

describe("buildRegistryContent — version propagation", () => {
  it("output contains the version passed in options", () => {
    const content = buildRegistryContent([], { version: "3.2.1" });
    expect(JSON.parse(content)).toMatchObject({ version: "3.2.1" });
  });
});

describe("buildRegistryContent — generatedAt resolution", () => {
  afterEach(() => {
    delete process.env["REGISTRY_GENERATED_AT"];
  });

  it("uses generatedAt from options when provided", () => {
    const ts = "2024-06-15T12:00:00.000Z";
    const content = buildRegistryContent([], { version: "0.1.0", generatedAt: ts });
    expect(JSON.parse(content)).toMatchObject({ generatedAt: ts });
  });

  it("uses REGISTRY_GENERATED_AT env var when options.generatedAt is absent", () => {
    const ts = "2025-01-01T00:00:00.000Z";
    process.env["REGISTRY_GENERATED_AT"] = ts;
    const content = buildRegistryContent([], { version: "0.1.0" });
    expect(JSON.parse(content)).toMatchObject({ generatedAt: ts });
  });

  it("falls back to epoch when neither options.generatedAt nor env var is set", () => {
    delete process.env["REGISTRY_GENERATED_AT"];
    const content = buildRegistryContent([], { version: "0.1.0" });
    expect(JSON.parse(content)).toMatchObject({ generatedAt: "1970-01-01T00:00:00.000Z" });
  });

  it("options.generatedAt takes precedence over env var", () => {
    process.env["REGISTRY_GENERATED_AT"] = "2025-01-01T00:00:00.000Z";
    const overrideTs = "2024-06-15T12:00:00.000Z";
    const content = buildRegistryContent([], { version: "0.1.0", generatedAt: overrideTs });
    expect(JSON.parse(content)).toMatchObject({ generatedAt: overrideTs });
  });
});

describe("buildRegistryContent — entry sorting", () => {
  it("entries in the output are sorted by id regardless of input order", () => {
    const unsorted = [makeEntry("zebra"), makeEntry("alpha"), makeEntry("mango")];
    const content = buildRegistryContent(unsorted, { version: "0.1.0" });
    const ids = (JSON.parse(content) as { entries: RegistryEntry[] }).entries.map((e) => e.id);
    expect(ids).toEqual(["alpha", "mango", "zebra"]);
  });

  it("already-sorted input produces the same output order", () => {
    const sorted = [makeEntry("alpha"), makeEntry("mango"), makeEntry("zebra")];
    const content = buildRegistryContent(sorted, { version: "0.1.0" });
    const ids = (JSON.parse(content) as { entries: RegistryEntry[] }).entries.map((e) => e.id);
    expect(ids).toEqual(["alpha", "mango", "zebra"]);
  });

  it("two calls with the same entries in different order produce identical JSON", () => {
    const entries = [makeEntry("c"), makeEntry("a"), makeEntry("b")];
    const c1 = buildRegistryContent(entries, { version: "0.1.0" });
    const c2 = buildRegistryContent([...entries].reverse(), { version: "0.1.0" });
    expect(c1).toBe(c2);
  });

  it("does not mutate the caller's input array", () => {
    const entries = [makeEntry("c"), makeEntry("a"), makeEntry("b")];
    const originalOrder = entries.map((e) => e.id);
    buildRegistryContent(entries, { version: "0.1.0" });
    expect(entries.map((e) => e.id)).toEqual(originalOrder);
  });
});

describe("buildRegistryContent — output format", () => {
  it("produces a valid Registry with an empty entries array", () => {
    const content = buildRegistryContent([], { version: "0.1.0" });
    const parsed = JSON.parse(content) as { version: string; entries: unknown[] };
    expect(parsed.version).toBe("0.1.0");
    expect(parsed.entries).toEqual([]);
  });

  it("output is always valid JSON with a trailing newline", () => {
    const content = buildRegistryContent([], { version: "0.1.0" });
    expect(() => JSON.parse(content)).not.toThrow();
    expect(content.endsWith("\n")).toBe(true);
  });

  it("output validates against RegistrySchema for any non-empty entry set", () => {
    const entries = [makeEntry("alpha"), makeEntry("beta", "block")];
    const content = buildRegistryContent(entries, { version: "0.1.0" });
    const result = RegistrySchema.safeParse(JSON.parse(content));
    expect(result.success).toBe(true);
  });

  it("output validates against RegistrySchema for an empty entry set", () => {
    const content = buildRegistryContent([], { version: "0.1.0" });
    const result = RegistrySchema.safeParse(JSON.parse(content));
    expect(result.success).toBe(true);
  });
});

describe("emitRegistry — file I/O", () => {
  const tmpDir = join(tmpdir(), "vregistry-emitter-test");

  afterEach(async () => {
    await rm(tmpDir, { recursive: true, force: true });
  });

  it("writes identical content to all specified output paths", async () => {
    const p1 = join(tmpDir, "out1/registry.json");
    const p2 = join(tmpDir, "out2/registry.json");
    await emitRegistry([makeEntry("test")], [p1, p2], { version: "0.1.0" });
    const c1 = await readFile(p1, "utf-8");
    const c2 = await readFile(p2, "utf-8");
    expect(c1).toBe(c2);
  });

  it("creates parent directories that do not yet exist", async () => {
    const deep = join(tmpDir, "a/b/c/registry.json");
    await expect(emitRegistry([], [deep], { version: "0.1.0" })).resolves.not.toThrow();
    const content = await readFile(deep, "utf-8");
    expect(JSON.parse(content)).toMatchObject({ entries: [] });
  });

  it("written content parses to a valid Registry object", async () => {
    const out = join(tmpDir, "registry.json");
    const entry = makeEntry("widget", "block");
    await emitRegistry([entry], [out], { version: "1.2.3" });
    const parsed = JSON.parse(await readFile(out, "utf-8")) as {
      version: string;
      entries: RegistryEntry[];
    };
    expect(parsed.version).toBe("1.2.3");
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.entries[0].id).toBe("widget");
  });

  it("resolves without error when outputPaths is empty", async () => {
    await expect(emitRegistry([makeEntry("a")], [], { version: "0.1.0" })).resolves.not.toThrow();
  });

  it("overwrites an existing file with the new content on subsequent calls", async () => {
    const out = join(tmpDir, "overwrite/registry.json");
    await emitRegistry([makeEntry("first")], [out], { version: "0.1.0" });
    await emitRegistry([makeEntry("second")], [out], { version: "0.1.0" });
    const parsed = JSON.parse(await readFile(out, "utf-8")) as { entries: { id: string }[] };
    expect(parsed.entries).toHaveLength(1);
    expect(parsed.entries[0].id).toBe("second");
  });
});

describe("readPackageVersion", () => {
  it("reads the version field from package.json in the given root", async () => {
    const { readPackageVersion } = await import("../src/build/emitter.ts");
    const root = new URL("../", import.meta.url).pathname;
    const version = await readPackageVersion(root);
    expect(typeof version).toBe("string");
    expect(version).toMatch(/^\d+\.\d+\.\d+/);
  });
});

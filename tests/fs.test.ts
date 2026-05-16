// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect, afterEach } from "vitest";
import { mkdir, rm, writeFile } from "fs/promises";
import { join } from "path";
import { tmpdir } from "os";
import { pathExists } from "../src/build/fs.ts";

const TMP = join(tmpdir(), "vregistry-fs-test");

afterEach(async () => {
  await rm(TMP, { recursive: true, force: true });
});

describe("pathExists — existing targets", () => {
  it("returns true for an existing regular file", async () => {
    await mkdir(TMP, { recursive: true });
    await writeFile(join(TMP, "file.txt"), "", "utf-8");
    expect(await pathExists(join(TMP, "file.txt"))).toBe(true);
  });

  it("returns true for an empty file (zero bytes)", async () => {
    await mkdir(TMP, { recursive: true });
    await writeFile(join(TMP, "empty"), "", "utf-8");
    expect(await pathExists(join(TMP, "empty"))).toBe(true);
  });

  it("returns true for an existing directory", async () => {
    await mkdir(TMP, { recursive: true });
    expect(await pathExists(TMP)).toBe(true);
  });

  it("returns true for a deeply nested directory that exists", async () => {
    const deep = join(TMP, "a/b/c");
    await mkdir(deep, { recursive: true });
    expect(await pathExists(deep)).toBe(true);
  });
});

describe("pathExists — non-existent targets", () => {
  it("returns false for a path whose parent directory exists but the file does not", async () => {
    await mkdir(TMP, { recursive: true });
    expect(await pathExists(join(TMP, "ghost.txt"))).toBe(false);
  });

  it("returns false when the parent directory itself does not exist", async () => {
    expect(await pathExists(join(TMP, "missing-dir/file.txt"))).toBe(false);
  });

  it("returns false for an arbitrarily deep non-existent path", async () => {
    expect(await pathExists(join(TMP, "a/b/c/d/e/ghost.json"))).toBe(false);
  });
});

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { readFile } from "fs/promises";
import { dirname, join } from "path";
import { fileURLToPath } from "url";
import { buildFixtureRegistry } from "./helpers/build-fixture-registry.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = join(__dirname, "..");
const GENERATED_PATH = join(ROOT, "src/generated/registry.json");

describe("deterministic generation", () => {
  it("two sequential builds produce byte-equal registry.json", async () => {
    await buildFixtureRegistry();
    const first = await readFile(GENERATED_PATH, "utf-8");

    await buildFixtureRegistry();
    const second = await readFile(GENERATED_PATH, "utf-8");

    expect(first).toBe(second);
  });

  it("emitted JSON is valid and parseable on every build", async () => {
    await buildFixtureRegistry();
    const raw = await readFile(GENERATED_PATH, "utf-8");
    expect(() => JSON.parse(raw)).not.toThrow();
    const parsed: unknown = JSON.parse(raw);
    expect(parsed).toMatchObject({ version: expect.any(String), entries: expect.any(Array) });
  });
});

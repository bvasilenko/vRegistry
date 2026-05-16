// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import { registry } from "../src/index.ts";

describe("id uniqueness", () => {
  it("no duplicate ids across the registry", () => {
    const ids = registry.entries.map((e) => e.id);
    const uniqueIds = new Set(ids);
    expect(uniqueIds.size).toBe(ids.length);
  });
});

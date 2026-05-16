// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import {
  registry,
  RegistryEntrySchema,
  RegistrySchema,
  CategorySchema,
} from "../src/index.ts";

describe("CategorySchema", () => {
  const VALID_CATEGORIES = ["primitive", "block", "form", "chat", "flow", "layout"] as const;

  it.each(VALID_CATEGORIES)("accepts valid category: %s", (cat) => {
    expect(CategorySchema.safeParse(cat).success).toBe(true);
  });

  it.each(["ui", "component", "section", "", "PRIMITIVE", "Block"])(
    "rejects unknown category: %s",
    (cat) => {
      expect(CategorySchema.safeParse(cat).success).toBe(false);
    }
  );
});

describe("RegistryEntrySchema — id format", () => {
  const base = {
    id: "button",
    name: "Button",
    category: "primitive",
    description: "A button.",
    dependencies: [],
    source: { package: "@booga/vui", importPath: "components/Button", exportName: "Button" },
  };

  const validIds = ["button", "hero-split", "cta123", "a", "a-b-c-1"];
  const invalidIds = [
    "Button",
    "hero_split",
    "hero split",
    "",
    "HERO",
    "hero.split",
    "hero/split",
  ];

  it.each(validIds)("accepts valid id: %s", (id) => {
    expect(RegistryEntrySchema.safeParse({ ...base, id }).success).toBe(true);
  });

  it.each(invalidIds)("rejects invalid id: %s", (id) => {
    expect(RegistryEntrySchema.safeParse({ ...base, id }).success).toBe(false);
  });
});

describe("RegistryEntrySchema — required fields", () => {
  const complete = {
    id: "test-entry",
    name: "TestEntry",
    category: "primitive",
    description: "Test.",
    dependencies: [],
    source: { package: "@pkg", importPath: "path", exportName: "TestEntry" },
  };

  it("accepts a fully populated entry", () => {
    expect(RegistryEntrySchema.safeParse(complete).success).toBe(true);
  });

  it("accepts entry with optional schema and exampleProps", () => {
    const withOptionals = { ...complete, schema: { type: "object" }, exampleProps: { a: 1 } };
    expect(RegistryEntrySchema.safeParse(withOptionals).success).toBe(true);
  });

  it.each(["id", "name", "category", "description", "dependencies", "source"])(
    "rejects entry missing required field: %s",
    (field) => {
      const { [field as keyof typeof complete]: _omit, ...rest } = complete;
      expect(RegistryEntrySchema.safeParse(rest).success).toBe(false);
    }
  );

  it.each(["package", "importPath", "exportName"])(
    "rejects entry with missing source sub-field: %s",
    (field) => {
      const incomplete = {
        ...complete,
        source: { ...complete.source, [field]: undefined },
      };
      expect(RegistryEntrySchema.safeParse(incomplete).success).toBe(false);
    }
  );
});

describe("RegistrySchema", () => {
  it("parses the loaded registry without throwing", () => {
    expect(RegistrySchema.safeParse(registry).success).toBe(true);
  });

  it("rejects registry missing version", () => {
    const { version: _v, ...noVersion } = registry;
    expect(RegistrySchema.safeParse(noVersion).success).toBe(false);
  });

  it("rejects registry with non-datetime generatedAt", () => {
    expect(
      RegistrySchema.safeParse({ ...registry, generatedAt: "not-a-date" }).success
    ).toBe(false);
  });
});

describe("loaded registry entries — schema conformance", () => {
  it("every entry individually parses against RegistryEntrySchema", () => {
    expect(registry.entries.length).toBeGreaterThan(0);
    for (const entry of registry.entries) {
      const result = RegistryEntrySchema.safeParse(entry);
      expect(result.success, `Entry "${entry.id}" failed schema`).toBe(true);
    }
  });
});

describe("registry const — immutability contract", () => {
  it("registry object is frozen", () => {
    expect(Object.isFrozen(registry)).toBe(true);
  });

  it("registry.entries array is frozen", () => {
    expect(Object.isFrozen(registry.entries)).toBe(true);
  });

  it("assigning to registry property throws in strict mode", () => {
    expect(() => {
      (registry as Record<string, unknown>)["entries"] = [];
    }).toThrow(TypeError);
  });
});

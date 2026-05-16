// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import type { RegistryEntry } from "../../../../src/schemas.ts";

export const registryEntries: RegistryEntry[] = [
  {
    id: "cta-split",
    name: "CtaSplit",
    category: "block",
    description: "Split call-to-action with headline and primary action slot.",
    dependencies: ["@booga/vui"],
    source: {
      package: "@booga/vblocks",
      importPath: "cta/CtaSplit/index",
      exportName: "CtaSplit",
    },
    exampleProps: {
      headline: "Start building.",
      ctaLabel: "Get started",
    },
  },
  {
    id: "hero-split",
    name: "HeroSplit",
    category: "block",
    description: "Split-layout hero section with image column and content column.",
    dependencies: ["@booga/vui"],
    source: {
      package: "@booga/vblocks",
      importPath: "hero/HeroSplit/index",
      exportName: "HeroSplit",
    },
    exampleProps: {
      headline: "Build faster.",
      subline: "Ship components, not glue code.",
    },
  },
];

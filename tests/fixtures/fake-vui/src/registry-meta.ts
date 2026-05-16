// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import type { RegistryEntry } from "../../../../src/schemas.ts";

export const registryEntries: RegistryEntry[] = [
  {
    id: "badge",
    name: "Badge",
    category: "primitive",
    description: "Inline status badge with variant slots.",
    dependencies: [],
    source: {
      package: "@booga/vui",
      importPath: "components/Badge",
      exportName: "Badge",
    },
    exampleProps: {
      variant: "outline",
      children: "New",
    },
  },
  {
    id: "button",
    name: "Button",
    category: "primitive",
    description: "Polymorphic button primitive. CVA variants, ARIA defaults.",
    dependencies: [],
    source: {
      package: "@booga/vui",
      importPath: "components/Button",
      exportName: "Button",
    },
    exampleProps: {
      variant: "default",
      children: "Click me",
    },
  },
];

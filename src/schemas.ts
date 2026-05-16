// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { z } from "zod";

export const CategorySchema = z.enum([
  "primitive",
  "block",
  "form",
  "chat",
  "flow",
  "layout",
]);

export const RegistryEntrySchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string(),
  category: CategorySchema,
  description: z.string(),
  dependencies: z.array(z.string()),
  source: z.object({
    package: z.string(),
    importPath: z.string(),
    exportName: z.string(),
  }),
  schema: z.unknown().optional(),
  exampleProps: z.record(z.unknown()).optional(),
});

export const RegistrySchema = z.object({
  version: z.string(),
  generatedAt: z.string().datetime(),
  entries: z.array(RegistryEntrySchema),
});

export type Category = z.infer<typeof CategorySchema>;
export type RegistryEntry = z.infer<typeof RegistryEntrySchema>;
export type Registry = z.infer<typeof RegistrySchema>;

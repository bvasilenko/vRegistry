// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { RegistrySchema, type Category, type Registry, type RegistryEntry } from "./schemas.ts";
import rawData from "./generated/registry.json";

const parsed = RegistrySchema.parse(rawData);

export const registry: Registry = Object.freeze({
  ...parsed,
  entries: Object.freeze([...parsed.entries]) as RegistryEntry[],
}) as Registry;

export function findById(id: string): RegistryEntry | undefined {
  return registry.entries.find((entry) => entry.id === id);
}

export function findByCategory(cat: Category): RegistryEntry[] {
  return registry.entries.filter((entry) => entry.category === cat);
}

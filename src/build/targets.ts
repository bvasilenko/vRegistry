// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { existsSync } from "fs";
import { join } from "path";
import type { ScanTarget } from "./types.ts";

const PACKAGE_SPECS = [
  { packageName: "@booga/vui" },
  { packageName: "@booga/vblocks" },
] as const;

function resolvePackageSrc(packageName: string, root: string): string | null {
  const candidate = join(root, "node_modules", packageName, "src");
  return existsSync(candidate) ? candidate : null;
}

export function resolveDefaultTargets(root: string): ScanTarget[] {
  return PACKAGE_SPECS.flatMap(({ packageName }) => {
    const srcDir = resolvePackageSrc(packageName, root);
    return srcDir ? [{ packageName, srcDir }] : [];
  });
}

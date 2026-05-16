// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { dirname, join } from "path";
import { fileURLToPath } from "url";
import type { ScanTarget } from "../../src/build/types.ts";

const __dirname = dirname(fileURLToPath(import.meta.url));
const FIXTURES_DIR = join(__dirname, "../fixtures");

export const FIXTURE_TARGETS: ScanTarget[] = [
  {
    packageName: "@booga/vblocks",
    srcDir: join(FIXTURES_DIR, "fake-vblocks/src"),
  },
  {
    packageName: "@booga/vui",
    srcDir: join(FIXTURES_DIR, "fake-vui/src"),
  },
];

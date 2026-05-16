// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    globalSetup: ["tests/setup/global.ts"],
    coverage: {
      provider: "v8",
      include: ["src/**"],
      exclude: [
        "src/generated/**",
        "src/build/scan.ts",
        "src/build/emit.ts",
        "src/build/types.ts",
        "src/cli/build.ts",
      ],
      thresholds: {
        lines: 85,
        functions: 85,
        branches: 85,
        statements: 85,
      },
    },
  },
});

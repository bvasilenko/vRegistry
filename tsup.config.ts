// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko
import { defineConfig, type Options } from "tsup";
import { copyFile, mkdir } from "fs/promises";
import { join, dirname } from "path";
import { fileURLToPath } from "url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const distDir = join(__dirname, "dist");

const libConfig: Options = {
  entry: { index: "src/index.ts" },
  format: ["esm", "cjs"],
  dts: true,
  sourcemap: true,
  clean: true,
  treeshake: true,
  async onSuccess() {
    await mkdir(distDir, { recursive: true });
    await copyFile(
      join(__dirname, "src/generated/registry.json"),
      join(distDir, "registry.json")
    );
  },
};

const cliConfig: Options = {
  entry: { "cli/build": "src/cli/build.ts" },
  format: ["esm"],
  dts: false,
  sourcemap: true,
  clean: false,
  treeshake: true,
  banner: { js: "#!/usr/bin/env node" },
};

export default defineConfig([libConfig, cliConfig]);

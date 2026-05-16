// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { describe, it, expect } from "vitest";
import packageJson from "../package.json";

const CDN_REGISTRY = "https://cdn.jsdelivr.net/npm";
const CDN_PATH = "/dist/registry.json";
const CDN_BASE = `${CDN_REGISTRY}/${packageJson.name}`;

function escapedForRegex(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

const CDN_URL_PATTERN = new RegExp(
  `^${escapedForRegex(CDN_REGISTRY)}/${escapedForRegex(packageJson.name)}@\\d+\\.\\d+\\.\\d+${escapedForRegex(CDN_PATH)}$`
);

describe("CDN URL stability", () => {
  it("package.json name is a scoped npm package (@scope/name)", () => {
    expect(packageJson.name).toMatch(/^@[a-z0-9-]+\/[a-z0-9-]+$/);
  });

  it("package.json version satisfies semver (major.minor.patch)", () => {
    expect(packageJson.version).toMatch(/^\d+\.\d+\.\d+$/);
  });

  it("CDN URL constructed from any semver version matches the versioned-path pattern", () => {
    const versions = ["0.1.0", "1.0.0", "2.3.4", "10.0.0"];
    for (const v of versions) {
      expect(`${CDN_BASE}@${v}${CDN_PATH}`).toMatch(CDN_URL_PATTERN);
    }
  });

  it("CDN URL constructed from the current package version matches the pattern", () => {
    const url = `${CDN_BASE}@${packageJson.version}${CDN_PATH}`;
    expect(url).toMatch(CDN_URL_PATTERN);
  });
});

// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { buildFixtureRegistry } from "../helpers/build-fixture-registry.ts";

export async function setup(): Promise<void> {
  await buildFixtureRegistry();
}

import { buildFixtureRegistry } from "../helpers/build-fixture-registry.ts";

export async function setup(): Promise<void> {
  await buildFixtureRegistry();
}

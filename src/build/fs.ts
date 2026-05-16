// SPDX-License-Identifier: MIT
// Copyright (c) 2026 bvasilenko

import { stat } from "fs/promises";

export async function pathExists(path: string): Promise<boolean> {
  try {
    await stat(path);
    return true;
  } catch {
    return false;
  }
}

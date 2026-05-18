# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.1.1] - 2026-05-18

### Changed

- Optional peer dependencies `@booga/vblocks` and `@booga/vui` raised from the
  stale `^0.1.0` to `^0.3.0` — the `0.1.0` range predated the current published
  lines (vBlocks 0.3.x, vUi 0.3.x) and would mismatch any current consumer.
- CI bun-version aligned from `1.3.x` to the suite template's `1.2.x`; lockfile
  migrated to the text format (`bun.lock`).

## [0.1.0] - 2026-05-16

### Added

- `registry` const — frozen catalog of vUi and vBlocks entries
- `findById` — lookup by stable kebab-case id
- `findByCategory` — filter by category enum
- Zod schemas: `CategorySchema`, `RegistryEntrySchema`, `RegistrySchema`
- Build pipeline: `scan.ts` → `emit.ts` → `dist/registry.json`
- CLI: `vregistry build` command
- CDN distribution via jsDelivr at versioned URL

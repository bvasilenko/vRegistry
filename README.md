# vRegistry

Component catalog for vUi primitives and vBlocks sections. Queryable JSON registry, frozen at build time. npm + CDN dual distribution. `vCli` and external tools consume it to scaffold from component name.

## Install

```bash
npm install @booga/vregistry
```

## Use

```ts
import { registry, findById, findByCategory } from "@booga/vregistry";

findById("hero-split");              // RegistryEntry | undefined
findByCategory("block");             // RegistryEntry[]
registry.entries;                    // readonly, sorted by id
```

## CDN

```
https://cdn.jsdelivr.net/npm/@booga/vRegistry@0.1.0/dist/registry.json
```

## CLI

```bash
vregistry build   # rescan vUi + vBlocks, emit dist/registry.json
```

## Code of conduct

[Contributor Covenant 2.1](https://www.contributor-covenant.org/version/2/1/code_of_conduct/)

## License

MIT © 2026 bvasilenko

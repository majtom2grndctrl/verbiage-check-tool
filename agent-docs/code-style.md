# Code Style

## TypeScript

Strict mode. No exceptions. `tsconfig.json` sets `strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`.

No `any`. If you reach for it, you have not understood the type yet. Use `unknown` and narrow.

Prefer types to interfaces. Interfaces are for declaration merging, which we do not need.

## Naming

- Functions: verbs. `scoreFile`, `stripIgnored`, `detectExpletives`.
- Types: nouns. `FileStats`, `Detector`, `VIReport`.
- Counters: snake-shaped JSON keys (`linking_verbs_stative`) match the spec output exactly. Do not rename.

The JSON-L schema in §5 of the spec is a contract. Field names ship to agents. Do not "improve" them.

## Functions

Small. Pure where possible. Take data, return data. Side effects sit at the edges: file read, stdout write.

A function that mutates its argument is a function that will lose you an afternoon. Return new values.

## Modules

One concept per file. A detector lives in its own file with its tests. The aggregator does not know about regexes. The scorer does not know about MDAST.

Imports flow inward: reporting imports scoring imports analysis imports detectors. Never the reverse.

## Comments

Default to none. Names carry the weight.

Write a comment only when the code looks wrong but is right: a workaround, a non-obvious invariant, a reference to the spec section that justifies a magic number.

Never restate what the code does.

## Bun specifics

- `Bun.file(path).text()` for reads. Faster than `fs.readFile`.
- `Bun.glob` for discovery. Native. No `fast-glob`.
- `import { parseArgs } from "util"` for flags. No yargs, no commander.
- Built-in test runner. No vitest, no jest.

If a dependency duplicates a Bun built-in, drop the dependency.

## Errors

Throw on programmer error. Return error values on user error.

A bad glob is user error: print a friendly message, exit 1. A null where there should be a node is programmer error: throw.

Do not swallow errors with `try { ... } catch {}`. If you cannot handle it, let it surface.

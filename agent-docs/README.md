# Agent Docs

Guidelines for building `verbiage-check`. Read the spec first: `spec/verbiage-check-tool-spec.md`.

## Index

- [architecture.md](./architecture.md) — Pipeline shape. MDAST vs NLCST. Where work happens.
- [code-style.md](./code-style.md) — TypeScript and Bun conventions.
- [plugins.md](./plugins.md) — Writing custom retext and remark visitors.
- [testing.md](./testing.md) — Fixtures, golden files, regression discipline.
- [performance.md](./performance.md) — Parallelism. Hot paths. What to measure.
- [anti-patterns.md](./anti-patterns.md) — What not to do. Read this twice.

## Prime directive

The tool ranks. It does not fix. It does not explain. It counts, weights, sorts, prints.

Every line of code should serve that loop. Cut the rest.

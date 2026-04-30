# verbiage-check-tool

Before writing any code, read all files in `agent-docs/` in this order:

1. `agent-docs/README.md` — overview and prime directive
2. `agent-docs/architecture.md` — pipeline shape and where work happens
3. `agent-docs/code-style.md` — TypeScript and Bun conventions
4. `agent-docs/plugins.md` — writing custom retext and remark visitors
5. `agent-docs/testing.md` — fixtures, golden files, regression discipline
6. `agent-docs/performance.md` — parallelism, hot paths, what to measure
7. `agent-docs/anti-patterns.md` — what not to do (read this twice)

Also read `spec/verbiage-check-tool-spec.md` before making design decisions.

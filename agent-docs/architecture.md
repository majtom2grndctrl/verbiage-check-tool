# Architecture

## The pipeline

```
glob → read → parse MDAST → strip ignored nodes → scan headers
     → bridge to NLCST → run retext plugins → aggregate → score → sort → print
```

One file in. One row out. No shared mutable state between files.

## Layers

Keep four layers. No more.

1. **Discovery.** `Bun.glob`. Returns paths. Nothing else.
2. **Analysis.** Per-file. Returns a `FileStats` record.
3. **Scoring.** Pure function. `FileStats → VI`.
4. **Reporting.** Sort. Format. Write to stdout.

Each layer takes one input shape and returns one output shape. No layer reaches across.

## Critical rule: filter at MDAST

Strip frontmatter, code, tables, HTML comments before the retext bridge. Do it on the MDAST tree.

If you filter at NLCST, code identifiers and table cells leak in as prose. They generate phantom hits. The whole tool becomes a liar.

This is the one detail that breaks the tool if you get it wrong. Get it right first.

## Heading scan runs early

Question-form headers are MDAST-only. NLCST loses heading structure. Detect them before the bridge. Pass the count to the aggregator alongside the retext counts.

Walk every `heading` node, including those nested inside blockquotes or list items. The MDAST filter does not strip headings; nesting does not exempt them.

## Linking-verb split

Stative and auxiliary linking-verb hits get separate counters. Different weights. The detector decides which bucket by looking at what follows the "to be" verb. A participle means auxiliary. A noun, adjective, or "responsible for" means stative.

Do not collapse them. The weight difference is the point.

## Per-file isolation

A file's analysis must not depend on another file's state. This makes parallelism trivial and bugs local.

The only cross-file step is the final sort.

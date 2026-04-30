# Performance

## What matters

Wall-clock time on a thousand-file repo. That is the metric. Everything else is detail.

A user runs this in CI. Three seconds is fine. Thirty is not.

## Parallelism

Files are independent. Process them in parallel.

Start with `Promise.all` over a concurrency limiter. A simple semaphore at `os.cpus().length` is enough. Reach for Bun workers only if profiling proves the parser is CPU-bound past what async I/O can hide.

Do not parallelize within a file. The per-file work is small. The overhead would dominate.

## Hot paths

Three places spend most of the time:

1. **Reading files.** `Bun.file().text()` is already fast. Do not pre-stat.
2. **Parsing.** `remark-parse` and `retext-english` allocate a lot. There is no shortcut. Parse once per file. Reuse the processor instance across files.
3. **Visiting trees.** Every `unist-util-visit` call walks the whole tree. Combine detectors into one walk where you can. One visit per file beats six.

## Reuse the processor

```ts
const processor = unified()
  .use(remarkParse)
  .use(stripIgnored)
  .use(scanHeadings)
  .use(remarkRetext, retextEnglish)
  .use(detectors)
  .use(retextPassive)
  .use(retextSimplify)
  .use(retextIntensify)
  .use(retextReadability, { age: 18 });

// Build it once. Call processor.process(file) per file.
```

Building the processor inside the per-file loop wastes milliseconds that add up.

`retext-readability` with `age: 18` still emits messages. Filter `source === "retext-readability"` out of the VI bucket. Pull the Flesch number off `file.data` for JSON-L only.

Reuse is safe only if every plugin keeps its state on `vfile.data`, never on closure variables. Closure state across parallel `process()` calls cross-contaminates files. Counts in one file leak into the next.

## Memory

Do not hold every file's MDAST in memory. Process, extract `FileStats`, drop the tree. The reporter only needs the stats.

For ten-thousand-file repos this is the difference between running and OOMing.

## Measure before optimizing

Bun has `Bun.nanoseconds()`. Wrap the per-file pipeline. Print a histogram in `--debug` mode. Optimize the slowest stage. Repeat.

Do not guess. The bottleneck is rarely where you think.

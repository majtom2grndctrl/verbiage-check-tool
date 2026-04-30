# Anti-Patterns

Things that have killed similar tools. Do not do them.

## Filtering at NLCST

Already covered in architecture.md. Listed again because it is the single most expensive mistake. Code identifiers and table cells will leak. Counts will lie. The tool's whole reason for existing collapses.

Filter at MDAST. Always.

## Regexing prose

NLCST gives you tokens. Use them. Stringifying a sentence and running a regex throws away the parser's work and reintroduces every bug retext exists to prevent.

Regex is fine for a single word match against a token's `value`. It is not fine for phrase detection.

## Lemmatizers and POS taggers

We need eight forms of "to be" and a list of participles. We do not need a part-of-speech tagger. We do not need a lemmatizer. They are slow and they bring dependencies.

If you find yourself adding `compromise` or `wink-nlp`, stop and reconsider.

## Auto-fixing

The spec marks this a non-goal. It stays one. The moment we suggest rewrites, we own the rewrites' quality. We are not in that business.

## Fancy CLI output

Spinners, colors, progress bars. Skip them.

This tool runs in CI and gets piped to other tools. ANSI escapes break `--format=json-l`. Plain text. Plain JSON. Done.

Stdout is for the report. Only the reporter writes there. Logs, warnings, debug timings go to stderr.

A `--quiet` flag is fine. A spinning emoji is not.

## Configuration files

No `.verbiagecheckrc`. No `verbiage.config.ts`. Flags only.

Every config file is a feature with a long tail of edge cases. The flag set in the spec is enough.

## Plugin-per-stock-plugin wrappers

You do not need to wrap `retext-passive` in your own plugin to count its hits. Read `file.messages`, filter by `source === "retext-passive"`, count. Same for `retext-simplify` and `retext-intensify`. (Custom detectors are different — they write to `file.data.counts`. See `plugins.md`.)

Wrappers add files. Files add reading time.

## Caching parse results

A file's MDAST is not worth caching across runs. The parse is fast. The cache invalidation is not.

If a future flag wants `--watch`, revisit then.

## Catching everything

`try { ... } catch { return null }` hides bugs. A null where a node should be will surface as a wrong count, not a crash. The crash is friendlier.

Let it crash. Read the stack. Fix the cause.

## Premature abstraction

Two detectors do not justify a `DetectorRegistry` class. Six detectors do not either. A flat list of plugin functions in a known order is clearer than any registry.

Add abstraction when the third repetition tells you to. Not before.

## Documenting the obvious

A comment that says `// increment counter` above `counts.expletive++` is noise. So is a JSDoc block that restates the function name.

Write a comment when the spec section number is the only thing that explains the magic. Otherwise, write nothing.

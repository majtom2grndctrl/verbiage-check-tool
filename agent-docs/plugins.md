# Plugins

The spec calls for several detectors that no off-the-shelf plugin handles. Write them as small unified plugins.

## Shape

A retext plugin is a function that returns a transformer. The transformer walks NLCST and pushes messages onto `file.messages` or, in our case, increments counters on a context object.

We do not use `file.message()` for our custom detectors. We attach counters to a `VFile.data` slot. Messages are for human-readable lint output; we want raw counts.

```ts
import type { Plugin } from "unified";
import { visit } from "unist-util-visit";

export const retextExpletive: Plugin = () => (tree, file) => {
  const counts = ensureCounts(file);
  visit(tree, "SentenceNode", (sentence) => {
    if (startsWithExpletive(sentence)) counts.expletive++;
  });
};
```

`ensureCounts` lazily attaches a typed counter object to `file.data.counts`. One pass per file collects everything.

## Visiting NLCST

A `WordNode` has no `value` of its own. Its text lives on `TextNode` children. To read the token, walk into the word and concatenate child `value`s (almost always one), lowercased. To match phrases, walk sibling words this way. Do not stringify a whole sentence and regex it. You lose token boundaries and pick up false positives across punctuation.

For "to be" detection, match the lemma set: `{is, are, was, were, be, been, being, am}`. Hardcode the set. Do not pull in a lemmatizer for eight words.

Past-participle detection cannot be `endsWith('-ed')`. Irregulars (`broken`, `sung`, `written`, `done`, `seen`, `taken`, `given`, `found`, ...) are common in technical prose. Commit a real list. Aim for the top hundred irregulars; lump anything else ending in `-ed` or `-ing` into the participle bucket.

## Stative vs auxiliary

After a "to be" word, look at the next content word.

- Past or present participle (`-ed`, `-ing`, with irregulars) → auxiliary.
- Anything else (noun, adjective, "responsible") → stative.

Keep the irregular participle list short and committed in source. About fifty words covers ninety-five percent of English.

## MDAST detectors

Question headers run on MDAST before the bridge. Use `mdast-util-to-string` to flatten heading children, then test the first word case-insensitively against the spec's list.

Filter nodes with `unist-util-filter` (immutable, returns a new tree). For a hot path where the tree will not be reused, `unist-util-visit` with a `SKIP` return and parent splicing works in place.

## Ignored content

The MDAST node types to drop:

- `yaml` (frontmatter)
- `code` (fenced blocks)
- `inlineCode`
- `table` (and all descendants)
- `html` nodes whose `value` starts with `<!--` (HTML comments only — leave other `html` nodes alone; they may carry prose readers see)

Drop them before the bridge. The bridge does not know what code is.

## Plugin ordering

1. Custom MDAST filter.
2. Custom MDAST heading scan (writes to counts).
3. `remark-retext` bridge. Pass `retextEnglish` as the bridge argument: `.use(remarkRetext, retextEnglish)`. It is not a separate `.use()` step.
4. Custom retext detectors.
5. Stock retext plugins: `retext-passive`, `retext-simplify`, `retext-intensify`.
6. `retext-readability` last. Flesch only.

## Counting stock-plugin hits

Stock plugins emit `VFileMessage`s. Bucket them by `source`:

- `retext-passive` → passive count
- `retext-simplify` → simplify count
- `retext-intensify` → intensify count
- `retext-readability` → discard from VI; read the Flesch number off `file.data` for JSON-L only

Do not parse message text. If a plugin emits multiple rule types under one source, also check `ruleId`.

Custom detectors do not use messages. They write directly to `file.data.counts`. Stock plugins, messages. Custom plugins, counts. Two channels, on purpose.

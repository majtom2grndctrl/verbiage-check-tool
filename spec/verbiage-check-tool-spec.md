# Specification: `verbiage-check` CLI

## 1. Overview
`verbiage-check` is a high-performance CLI tool that ranks Markdown documents by density of excessive verbiage. It enforces "Direct and Brief" documentation standards. It detects long sentences, expletive constructions, linking-verb predicates, passive voice, question-form headers, and weak phrasing.

## 2. Technical Stack
- **Runtime:** [Bun](https://bun.sh/). Fast startup. Native TypeScript. Optimized globbing.
- **Processing Engine:** [Unified.js](https://unifiedjs.com/)
    - **Markdown:** `remark-parse` (MDAST)
    - **Natural Language:** `retext-english` (NLCST)
    - **Bridge:** `remark-retext`
- **Linguistic Plugins:**
    - `retext-simplify`: Over-complicated and wordy phrases.
    - `retext-intensify`: Weak filler words (very, actually, basically).
    - `retext-passive`: Passive voice.
    - `retext-readability`: Flesch score only. Excluded from VI. See §4.

## 3. Custom Metrics

### Detectors

| Detector | Level | Pattern |
|---|---|---|
| Expletive construction | retext (custom) | Sentence-initial "It is/was", "There is/are/was/were", "This is/was", "That is/was" |
| "Responsible for" | retext (custom) | "is/are/was/were responsible for [verb]-ing" |
| Linking verb (stative) | retext (custom) | "to be" verb + noun phrase, adjective, or "responsible for" |
| Linking verb (auxiliary) | retext (custom) | "to be" verb + present or past participle |
| Question-form header | remark/MDAST (pre-bridge) | Heading text starting with What, How, Why, When, Where, Is, Are, Does, Can, Should, Will |
| Long sentence | retext (custom) | Sentence word count exceeds `--max-sentence` |

### Notes

- **Expletive constructions** are the exact "before" violations in the project's style guide. None of the existing plugins catch them. Distinct from general linking-verb counts: the empty-subject construction is the target.
- **"Responsible for"** is the style guide's primary "before" example. The pattern is narrow enough to avoid false positives.
- **Linking-verb detection splits in two.** Stative use (predicate) is a stronger signal than auxiliary use (participle helper). Weights reflect this. See §4.
- **Question-form headers run at the MDAST level before the remark-retext bridge.** NLCST loses heading structure. The style guide flags "What is the Resource Loading Pipeline" as a violation.
- **`retext-readability` is redundant** with custom sentence-length tracking. Keep it only as the source of a supplementary Flesch score in JSON-L output. Exclude from VI.

## 4. Scoring Algorithm: Verbiage Index (VI)

### Weights

| Signal | Weight |
|---|---|
| Passive voice | 3 |
| Expletive construction | 3 |
| Long sentence | 2 |
| Simplify match | 2 |
| Linking verb (stative) | 2 |
| Linking verb (auxiliary) | 1 |
| Intensify match | 1 |

### Definitions

- **SentenceLengthPenalty:** count of sentences exceeding `--max-sentence`. Not excess words. Not binary. A simple count.
- **Question-form headers:** flat +5 per occurrence. Added after the normalized sum. Structural violation. A doc with one question header and 2,000 words should not score near zero.

### Formula

```
VI = (3×passive + 3×expletive + 2×long_sentences + 2×simplify
      + 2×linking_stative + 1×linking_auxiliary + 1×intensify)
     / word_count × 100
   + 5×question_headers
```

Files rank in descending order of VI. Noisiest documents at the top.

## 5. CLI Interface

### Arguments & Flags

| Flag | Default | Purpose |
|---|---|---|
| `glob` (positional, required) | — | File pattern (e.g., `"context/**/*.md"`) |
| `--format` | `text` | `text` for tables, `json-l` for agent ingestion |
| `--limit` | all | Max files in report |
| `--threshold` | none | Minimum VI to include |
| `--max-sentence` | 15 | Word-count threshold for long sentences |
| `--show-examples` | `0` | Per-file count of offending sentences to print under each row. **Text format only.** Ignored when `--format=json-l`. |

### Primary Offense

The category whose weighted contribution to VI is largest. Uses the §4 weights against the file's raw counts.

### Output Examples

#### Human (CLI Table)
| Rank | File Path | VI Score | Avg Sentence | Primary Offense |
| :--- | :--- | :--- | :--- | :--- |
| 1 | `docs/legacy_api.md` | 84 | 24 words | linking_verbs_stative |
| 2 | `context/arch.md` | 42 | 16 words | passive_voice |

#### Human (with `--show-examples=2`)
```
| Rank | File Path           | VI Score | Avg Sentence | Primary Offense       |
| 1    | docs/legacy_api.md  | 84       | 24 words     | linking_verbs_stative |
    docs/legacy_api.md:42  [stative] The handler is responsible for routing.
    docs/legacy_api.md:77  [expletive] It is the case that requests are queued.
| 2    | context/arch.md     | 42       | 16 words     | passive_voice         |
    context/arch.md:18  [passive] The cache was invalidated by the worker.
    context/arch.md:55  [passive] Errors are surfaced through the bridge.
```

Ranking: top N offenders per file by detector weight × locality. Examples are advisory output for human review. Agents should not consume them — they double token cost without changing the ranking.

#### AI Agent (JSON-L)
```jsonl
{"file": "context/lib/arch.md", "vi": 42, "primary_offense": "passive_voice", "stats": {"word_count": 800, "sentence_count": 45, "avg_sentence_length": 17.8, "long_sentences": 8, "passive_voice": 3, "expletive_constructions": 2, "linking_verbs_stative": 5, "linking_verbs_auxiliary": 7, "simplify_matches": 4, "intensify_matches": 6, "question_headers": 1}}
```

The JSON-L schema is fixed. `--show-examples` does not extend it. Agents get one line per file. Locality is a human concern.

## 6. Content Filtering

The tool ignores:
- YAML frontmatter.
- Fenced code blocks.
- Inline code spans.
- Markdown tables (data fragments, not prose).
- HTML comments.

## 7. Execution Strategy

1. **Discovery:** `Bun.glob` collects file paths.
2. **Filtering:** Strip ignored nodes at the MDAST level. See note below.
3. **Heading scan:** Detect question-form headers on MDAST before bridging.
4. **Analysis:** Bridge to NLCST via `remark-retext`. Run retext plugins. Parallelize with Bun workers or `Promise.all` under a concurrency limit.
5. **Aggregation:** Collect counts. Compute VI per §4.
6. **Reporting:** Sort and emit per `--format`.

### Critical: filter at MDAST, not NLCST

Content filtering must happen at the MDAST level before the remark-retext bridge. Filtering post-bridge at the NLCST level lets code identifiers and table cell fragments leak into the prose stream. They generate phantom hits. This is the trickiest implementation detail.

## 8. Non-Goals

- **Article-overuse detection.** "Drop articles where natural" is too context-dependent for reliable auto-detection.
- **"One idea per sentence" violations beyond length.** Not mechanically detectable.
- **Spelling and grammar correction.** Out of scope. The tool ranks. It does not fix.
- **Auto-fixing or inline rewrite suggestions.** Out of scope.

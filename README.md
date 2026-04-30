# verbiage-check

Ranks Markdown files by how much verbose prose they contain, so you can prioritize which docs to tighten up. Built for teams that want Hemingway-style documentation — short sentences, active voice, no filler.

## What it detects

Each file gets a **Verbiage Index (VI)** score based on weighted signals:

| Signal | Weight | Example |
|---|---|---|
| Passive voice | 3 | *"The config was loaded by the runtime."* |
| Expletive construction | 3 | *"It is the case that..."*, *"There are several..."* |
| "Responsible for" | 3 | *"The handler is responsible for routing."* |
| Long sentences | 2 | Sentences exceeding `--max-sentence` words (default: 15) |
| Wordy phrases | 2 | Matches from `retext-simplify` (e.g., *"in order to"*) |
| Stative linking verb | 2 | *"The result is a collection of..."* |
| Auxiliary linking verb | 1 | *"The cache is being rebuilt."* |
| Filler words | 1 | Matches from `retext-intensify` (e.g., *"very"*, *"basically"*) |

Question-form headers (*"What is the Resource Loading Pipeline?"*) add a flat +5 per occurrence on top of the normalized score.

Content inside fenced code blocks, inline code, YAML frontmatter, tables, and HTML comments is excluded from analysis.

## Requirements

- [Bun](https://bun.sh/) v1.0 or later

## Installation

Not yet published to npm. Clone and link manually:

```sh
git clone https://github.com/majtom2grndctrl/verbiage-check-tool.git
cd verbiage-check-tool
bun install
bun link
```

After `bun link`, the `verbiage-check` command is available in your shell.

## Usage

```sh
verbiage-check <glob> [options]
```

The glob is required. Quote it to prevent shell expansion:

```sh
verbiage-check "docs/**/*.md"
```

### Options

| Flag | Default | Description |
|---|---|---|
| `--format` | `text` | `text` for a human-readable table, `json-l` for one JSON object per line (good for agent pipelines) |
| `--limit` | all | Show only the top N files |
| `--threshold` | none | Exclude files with VI below this value |
| `--max-sentence` | `15` | Words-per-sentence threshold for the long-sentence detector |
| `--show-examples` | `0` | Print N offending sentences under each row (text format only) |

### Examples

Show the 10 most verbose docs in a repo:

```sh
verbiage-check "**/*.md" --limit=10
```

Find all files with a VI above 20:

```sh
verbiage-check "context/**/*.md" --threshold=20
```

Emit machine-readable output for an agent to process:

```sh
verbiage-check "**/*.md" --format=json-l --limit=50
```

Spot-check a single file with example sentences:

```sh
verbiage-check "docs/architecture.md" --show-examples=3
```

### Output

**Text table** (default):

```
| Rank | File                  | VI    | Avg Sentence | Primary Offense       |
| 1    | docs/legacy_api.md    | 84.0  | 24 words     | linking_verbs_stative |
| 2    | context/arch.md       | 42.0  | 16 words     | passive_voice         |
```

With `--show-examples=2`, offending sentences print under each row:

```
| 1    | docs/legacy_api.md    | 84.0  | 24 words     | linking_verbs_stative |
    docs/legacy_api.md:42  [stative] The handler is responsible for routing.
    docs/legacy_api.md:77  [expletive] It is the case that requests are queued.
```

**JSON-L** (`--format=json-l`), one object per file:

```jsonl
{"file":"docs/arch.md","vi":42.0,"primary_offense":"passive_voice","stats":{"word_count":800,"sentence_count":45,"avg_sentence_length":17.8,"long_sentences":8,"passive_voice":3,"expletive_constructions":2,"responsible_for":1,"linking_verbs_stative":5,"linking_verbs_auxiliary":7,"simplify_matches":4,"intensify_matches":6,"question_headers":1,"flesch_score":65.2}}
```

## Running tests

```sh
bun test
```

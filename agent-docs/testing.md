# Testing

## Layers

Three test layers. Each catches a different class of bug.

1. **Detector unit tests.** One detector, hand-crafted Markdown strings, asserted counts. Fast. Run on save.
2. **Pipeline integration tests.** A small Markdown file goes in. A `FileStats` object comes out. Catches filter and bridge bugs.
3. **Golden file tests.** Real-world docs in `test/fixtures/`. Their expected JSON-L output is committed. Diffs require deliberate updates.

## Fixtures

Pull from the project's own style guide examples. The "before" snippets in the guide are ground truth: they should score high and surface the right primary offense.

Build a fixture for each detector:

- `expletive.md` — "It is the case that..." Should hit expletive but not stative linking.
- `stative.md` — "The system is responsible for..." Should hit stative + responsible-for, not auxiliary.
- `auxiliary.md` — "The file is being parsed..." Auxiliary only. No stative.
- `code-leak.md` — Prose with a fenced code block full of `is`, `are`, `was`. Counts must be zero for everything inside the block.
- `table-leak.md` — Same idea with a Markdown table.
- `question-headers.md` — Three question headers, one declarative. The +15 sits on top of the normalized VI; assert it is not folded into the per-word rate.

The code-leak and table-leak fixtures guard the trickiest bug. Never delete them.

## Asserting counts

Test the `FileStats` object directly. Do not assert on rendered output unless you are testing the reporter. String diffing whole tables is brittle.

For VI scores, assert on the score and the `primary_offense` separately. Floats: round to one decimal before comparing.

## What not to test

- The shape of MDAST or NLCST. That is library territory.
- Bun's glob. It works.
- Stock plugin behavior. Trust `retext-passive` to find passives. Test that we counted what it found.

## Regression discipline

When a bug is fixed, the fixture that caught it stays. When you change a weight, every golden file changes. Review the diff. Do not blindly accept.

A green test suite that nobody reads is worse than no tests.

import os from "os";
import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkRetext from "remark-retext";
import type { Processor } from "unified";
import type { Root as NlcstRoot } from "nlcst";
import retextEnglish from "retext-english";
import retextPassive from "retext-passive";
import retextSimplify from "retext-simplify";
import retextIntensify from "retext-intensify";
import retextReadability from "retext-readability";
import { VFile } from "vfile";
import { stripIgnored } from "./plugins/strip-ignored.js";
import { scanHeadings } from "./plugins/scan-headings.js";
import { retextExpletive } from "./detectors/expletive.js";
import { retextResponsibleFor } from "./detectors/responsible-for.js";
import { retextLinkingVerb } from "./detectors/linking-verb.js";
import { retextLongSentence } from "./detectors/long-sentence.js";
import { freshCounts } from "./detectors/ensure-counts.js";
import { computeFlesch } from "./detectors/flesch.js";
import type { FileStats, CLIOptions } from "./types.js";

// In bridge mode, remarkRetext runs retextProcessor on a bridged NLCST tree.
// Retext plugins must be attached to retextProcessor, not the outer pipeline.
// The vfile is shared between both, so file.data.counts is accessible in all plugins.
const retextProcessor = unified()
  .use(retextEnglish)
  .use(retextExpletive)
  .use(retextResponsibleFor)
  .use(retextLinkingVerb)
  .use(retextLongSentence)
  .use(retextPassive)
  .use(retextSimplify)
  .use(retextIntensify)
  .use(retextReadability, { age: 18 });

const processor = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(stripIgnored)
  .use(scanHeadings)
  .use(remarkRetext, retextProcessor as unknown as Processor<NlcstRoot>);

function countStockMessages(vfile: VFile): { passive_voice: number; simplify_matches: number; intensify_matches: number } {
  let passive_voice = 0;
  let simplify_matches = 0;
  let intensify_matches = 0;
  for (const msg of vfile.messages) {
    if (msg.source === "retext-passive") passive_voice++;
    else if (msg.source === "retext-simplify") simplify_matches++;
    else if (msg.source === "retext-intensify") intensify_matches++;
  }
  return { passive_voice, simplify_matches, intensify_matches };
}

export async function processFile(filePath: string, opts: CLIOptions): Promise<FileStats> {
  const content = await Bun.file(filePath).text();
  const vfile = new VFile({
    path: filePath,
    value: content,
    data: {
      counts: freshCounts(),
      options: { maxSentence: opts.maxSentence, showExamples: opts.showExamples },
      examples: [],
    },
  });

  // Use parse + run instead of process: no compiler (stringify) is needed.
  const tree = processor.parse(vfile);
  await processor.run(tree, vfile);

  const { passive_voice, simplify_matches, intensify_matches } = countStockMessages(vfile);

  // retext-readability does not store the Flesch score on vfile.data, so
  // compute it directly using the standard Flesch Reading Ease formula and
  // a vowel-group syllable heuristic over the bridged NLCST tree.
  const flesch = computeFlesch(tree, vfile.data.counts!.word_count, vfile.data.counts!.sentence_count);

  return {
    file: filePath,
    counts: vfile.data.counts!,
    passive_voice,
    simplify_matches,
    intensify_matches,
    flesch,
    examples: vfile.data.examples!,
  };
}

async function withConcurrencyLimit<T>(
  tasks: (() => Promise<T>)[],
  limit: number
): Promise<T[]> {
  const results: T[] = [];
  let i = 0;
  async function worker() {
    while (i < tasks.length) {
      const idx = i++;
      results[idx] = await tasks[idx]!();
    }
  }
  await Promise.all(Array.from({ length: limit }, worker));
  return results;
}

export function processFiles(paths: string[], opts: CLIOptions): Promise<FileStats[]> {
  const tasks = paths.map((p) => () => processFile(p, opts));
  return withConcurrencyLimit(tasks, os.cpus().length);
}

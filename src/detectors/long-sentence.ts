import type { Plugin } from "unified";
import type { Node as NlcstNode, Parent as NlcstParent } from "unist";
import { visit } from "unist-util-visit";
import { ensureCounts } from "./ensure-counts.js";
import { nodeText } from "./nlcst-utils.js";
import type { PipelineOptions, Example } from "../types.js";

export const retextLongSentence: Plugin = () => (tree, file) => {
  const counts = ensureCounts(file);
  const opts = file.data.options as PipelineOptions;
  const examples = file.data.examples as Example[];

  visit(tree as NlcstNode, "SentenceNode", (sentence: NlcstParent) => {
    const wordCount = sentence.children.filter((n) => n.type === "WordNode").length;
    counts.word_count += wordCount;
    counts.sentence_count++;
    if (wordCount > opts.maxSentence) {
      counts.long_sentences++;
      if (opts.showExamples > 0) {
        const line = sentence.position?.start.line ?? 0;
        examples.push({
          file: String(file.path ?? ""),
          line,
          category: "long_sentence",
          text: nodeText(sentence).trim(),
          weight: 2,
        });
      }
    }
  });
};

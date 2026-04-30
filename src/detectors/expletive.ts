import type { Plugin } from "unified";
import type { Node as NlcstNode, Parent as NlcstParent } from "unist";
import { visit } from "unist-util-visit";
import { ensureCounts } from "./ensure-counts.js";
import { nodeText } from "./nlcst-utils.js";
import type { PipelineOptions, Example } from "../types.js";

const EMPTY_SUBJECTS = new Set(["it", "there", "this", "that"]);
const TO_BE_FORMS = new Set(["is", "are", "was", "were"]);

export const retextExpletive: Plugin = () => (tree, file) => {
  const counts = ensureCounts(file);
  const opts = file.data.options as PipelineOptions;
  const examples = file.data.examples as Example[];

  visit(tree as NlcstNode, "SentenceNode", (sentence: NlcstParent) => {
    const words: string[] = [];
    for (const child of sentence.children) {
      if (child.type === "WordNode") {
        words.push(nodeText(child).toLowerCase());
        if (words.length >= 2) break;
      }
    }
    if (words.length < 2) return;
    if (EMPTY_SUBJECTS.has(words[0]!) && TO_BE_FORMS.has(words[1]!)) {
      counts.expletive++;
      if (opts.showExamples > 0) {
        const line = sentence.position?.start.line ?? 0;
        examples.push({
          file: String(file.path ?? ""),
          line,
          category: "expletive",
          text: nodeText(sentence).trim(),
          weight: 3,
        });
      }
    }
  });
};

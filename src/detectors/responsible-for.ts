import type { Plugin } from "unified";
import type { Node as NlcstNode, Parent as NlcstParent } from "unist";
import { visit } from "unist-util-visit";
import { ensureCounts } from "./ensure-counts.js";
import { getWordTokens, nodeText } from "./nlcst-utils.js";
import type { PipelineOptions, Example } from "../types.js";

const TO_BE_FORMS = new Set(["is", "are", "was", "were"]);

export const retextResponsibleFor: Plugin = () => (tree, file) => {
  const counts = ensureCounts(file);
  const opts = file.data.options as PipelineOptions;
  const examples = file.data.examples as Example[];

  visit(tree as NlcstNode, "SentenceNode", (sentence: NlcstParent) => {
    const words = getWordTokens(sentence);
    for (let i = 0; i + 3 < words.length; i++) {
      if (!TO_BE_FORMS.has(words[i]!)) continue;
      if (words[i + 1] !== "responsible") continue;
      if (words[i + 2] !== "for") continue;
      const verb = words[i + 3]!;
      if (verb.length < 5 || !verb.endsWith("ing")) continue;
      counts.responsible_for++;
      if (opts.showExamples > 0) {
        const line = sentence.position?.start.line ?? 0;
        examples.push({
          file: String(file.path ?? ""),
          line,
          category: "responsible_for",
          text: nodeText(sentence).trim(),
          weight: 3,
        });
      }
      break;
    }
  });
};

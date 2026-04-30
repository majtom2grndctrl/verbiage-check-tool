import type { Plugin } from "unified";
import type { Node as NlcstNode, Parent as NlcstParent } from "unist";
import { visit } from "unist-util-visit";
import { ensureCounts } from "./ensure-counts.js";
import { getWordTokens, nodeText } from "./nlcst-utils.js";
import type { PipelineOptions, Example } from "../types.js";

const TO_BE_FORMS = new Set(["is", "are", "was", "were", "be", "been", "being", "am"]);

const EXPLETIVE_SUBJECTS = new Set(["it", "there", "this", "that"]);

const NON_PARTICIPLE_ING = new Set([
  "thing", "nothing", "something", "anything", "everything",
  "morning", "evening", "warning", "setting", "meaning",
  "opening", "ceiling", "feeling", "offering", "ring",
  "king", "wing", "string", "spring", "swing", "sting",
  "sing", "bring", "cling", "fling", "during",
]);

const NON_PARTICIPLE_ED = new Set([
  "red", "bed", "fed", "led", "wed", "need", "seed", "speed",
]);

const IRREGULAR_PAST_PARTICIPLES = new Set([
  "broken", "written", "given", "found", "known", "shown", "taken", "seen",
  "done", "gone", "made", "said", "told", "held", "kept", "built", "brought",
  "bought", "caught", "fought", "led", "read", "run", "sat", "set", "stood",
  "thought", "understood", "won", "worn", "chosen", "driven", "fallen",
  "forgotten", "frozen", "grown", "hidden", "risen", "spoken", "stolen",
  "thrown", "begun", "rung", "sung", "sunk", "swum", "come", "become",
  "overcome", "put", "cut", "hit", "let", "hurt", "cost", "sent", "spent",
  "left", "lost", "met", "meant", "dealt", "felt", "slept", "swept",
  "wept", "lent", "bent",
]);

function isParticiple(word: string): boolean {
  if (IRREGULAR_PAST_PARTICIPLES.has(word)) return true;
  if (word.length < 5) return false;
  if (word.endsWith("ing")) {
    if (NON_PARTICIPLE_ING.has(word)) return false;
    return true;
  }
  if (word.endsWith("ed")) {
    if (NON_PARTICIPLE_ED.has(word)) return false;
    return true;
  }
  return false;
}

export const retextLinkingVerb: Plugin = () => (tree, file) => {
  const counts = ensureCounts(file);
  const opts = file.data.options as PipelineOptions;
  const examples = file.data.examples as Example[];

  visit(tree as NlcstNode, "SentenceNode", (sentence: NlcstParent) => {
    const words = getWordTokens(sentence);
    for (let i = 0; i < words.length; i++) {
      if (!TO_BE_FORMS.has(words[i]!)) continue;
      if (i === 1 && EXPLETIVE_SUBJECTS.has(words[0]!)) continue;
      // Skip if previous content word is also a to-be form: this occurrence
      // is already accounted for by that prior to-be word in the chain.
      if (i > 0 && TO_BE_FORMS.has(words[i - 1]!)) continue;
      // The dedicated "responsible for [verb]-ing" detector handles this
      // narrow pattern. Skip it here to avoid double-counting.
      if (
        words[i + 1] === "responsible" &&
        words[i + 2] === "for" &&
        words[i + 3] !== undefined &&
        words[i + 3]!.length >= 5 &&
        words[i + 3]!.endsWith("ing")
      ) continue;
      const next = words[i + 1];
      let category: string;
      if (next === undefined || !isParticiple(next)) {
        counts.linking_verbs_stative++;
        category = "stative";
      } else {
        counts.linking_verbs_auxiliary++;
        category = "auxiliary";
      }
      if (opts.showExamples > 0) {
        const line = sentence.position?.start.line ?? 0;
        examples.push({
          file: String(file.path ?? ""),
          line,
          category,
          text: nodeText(sentence).trim(),
          weight: category === "stative" ? 2 : 1,
        });
      }
    }
  });
};

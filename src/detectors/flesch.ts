import type { Node as NlcstNode, Parent as NlcstParent } from "unist";
import { visit } from "unist-util-visit";
import { nodeText } from "./nlcst-utils.js";

function syllablesIn(word: string): number {
  const lower = word.toLowerCase();
  let count = 0;
  let inVowel = false;
  for (let i = 0; i < lower.length; i++) {
    const ch = lower[i]!;
    const isVowel = ch === "a" || ch === "e" || ch === "i" || ch === "o" || ch === "u" || ch === "y";
    if (isVowel) {
      if (!inVowel) count++;
      inVowel = true;
    } else {
      inVowel = false;
    }
  }
  return Math.max(1, count);
}

export function computeFlesch(tree: NlcstNode, wordCount: number, sentenceCount: number): number | null {
  if (wordCount === 0 || sentenceCount === 0) return null;
  let syllables = 0;
  visit(tree, "WordNode", (node: NlcstParent) => {
    const text = nodeText(node);
    if (text.length === 0) return;
    syllables += syllablesIn(text);
  });
  const flesch = 206.835 - 1.015 * (wordCount / sentenceCount) - 84.6 * (syllables / wordCount);
  return Math.round(flesch * 10) / 10;
}

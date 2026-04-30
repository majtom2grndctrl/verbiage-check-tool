import type { Plugin } from "unified";
import type { Root } from "mdast";
import { visit } from "unist-util-visit";
import { toString } from "mdast-util-to-string";
import { ensureCounts } from "../detectors/ensure-counts.js";

const QUESTION_WORDS = new Set([
  "what",
  "how",
  "why",
  "when",
  "where",
  "is",
  "are",
  "does",
  "can",
  "should",
  "will",
]);

export const scanHeadings: Plugin<[], Root> = () => (tree, file) => {
  const counts = ensureCounts(file);
  visit(tree, "heading", (node) => {
    const text = toString(node).trim();
    if (!text) return;
    const first = text.split(/\s+/)[0]?.toLowerCase() ?? "";
    if (QUESTION_WORDS.has(first) && text.endsWith("?")) {
      counts.question_headers++;
    }
  });
};

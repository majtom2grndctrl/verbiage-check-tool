import type { Plugin } from "unified";
import type { Root } from "mdast";
import { filter } from "unist-util-filter";

const DROPPED_TYPES = new Set(["yaml", "code", "inlineCode", "table"]);

export const stripIgnored: Plugin<[], Root> = () => (tree) => {
  const filtered = filter(tree, (node) => {
    if (DROPPED_TYPES.has(node.type)) return false;
    if (node.type === "html") {
      const value = (node as { value?: string }).value ?? "";
      if (value.startsWith("<!--")) return false;
    }
    return true;
  });
  if (filtered) {
    Object.assign(tree, filtered);
  } else {
    // unist-util-filter returns null when everything is filtered out.
    // Replace with an empty root so the pipeline sees an empty document
    // rather than the original unstripped tree.
    Object.assign(tree, { type: "root", children: [] });
  }
};

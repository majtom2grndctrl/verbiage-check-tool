import type { Node as NlcstNode, Parent as NlcstParent } from "unist";

export function nodeText(node: NlcstNode): string {
  if ("value" in node) return (node as { value: string }).value;
  if ("children" in node) {
    return (node as NlcstParent).children.map(nodeText).join("");
  }
  return "";
}

export function getWordTokens(sentence: NlcstParent): string[] {
  const out: string[] = [];
  for (const child of sentence.children) {
    if (child.type === "WordNode") {
      out.push(nodeText(child).toLowerCase());
    }
  }
  return out;
}

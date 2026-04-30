import type { Counts } from "../types.js";
import type { VFile } from "vfile";

export function freshCounts(): Counts {
  return {
    expletive: 0,
    responsible_for: 0,
    linking_verbs_stative: 0,
    linking_verbs_auxiliary: 0,
    long_sentences: 0,
    question_headers: 0,
    word_count: 0,
    sentence_count: 0,
  };
}

export function ensureCounts(file: VFile): Counts {
  if (!file.data.counts) {
    file.data.counts = freshCounts();
  }
  return file.data.counts as Counts;
}

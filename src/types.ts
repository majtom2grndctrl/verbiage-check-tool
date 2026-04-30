export type Counts = {
  expletive: number;
  responsible_for: number;
  linking_verbs_stative: number;
  linking_verbs_auxiliary: number;
  long_sentences: number;
  question_headers: number;
  word_count: number;
  sentence_count: number;
};

export type Example = {
  file: string;
  line: number;
  category: string;
  text: string;
  weight: number;
};

export type FileStats = {
  file: string;
  counts: Counts;
  passive_voice: number;
  simplify_matches: number;
  intensify_matches: number;
  flesch: number | null;
  examples: Example[];
};

export type VIStats = {
  word_count: number;
  sentence_count: number;
  avg_sentence_length: number;
  long_sentences: number;
  passive_voice: number;
  expletive_constructions: number;
  responsible_for: number;
  linking_verbs_stative: number;
  linking_verbs_auxiliary: number;
  simplify_matches: number;
  intensify_matches: number;
  question_headers: number;
  flesch_score: number | null;
};

export type VIReport = {
  file: string;
  vi: number;
  primary_offense: string;
  stats: VIStats;
};

export type CLIOptions = {
  glob: string;
  format: "text" | "json-l";
  limit: number | null;
  threshold: number | null;
  maxSentence: number;
  showExamples: number;
};

export type PipelineOptions = {
  maxSentence: number;
  showExamples: number;
};

declare module "vfile" {
  interface DataMap {
    counts: Counts;
    options: PipelineOptions;
    examples: Example[];
  }
}

import type { FileStats, VIReport, VIStats } from "./types.js";

export const WEIGHTS = {
  passive_voice: 3,
  expletive_constructions: 3,
  responsible_for: 3,
  long_sentences: 2,
  simplify_matches: 2,
  linking_verbs_stative: 2,
  linking_verbs_auxiliary: 1,
  intensify_matches: 1,
} as const;

export function scoreVI(stats: FileStats): number {
  const wc = stats.counts.word_count;
  if (wc === 0) return 0;

  const weightedSum =
    WEIGHTS.passive_voice * stats.passive_voice +
    WEIGHTS.expletive_constructions * stats.counts.expletive +
    WEIGHTS.responsible_for * stats.counts.responsible_for +
    WEIGHTS.long_sentences * stats.counts.long_sentences +
    WEIGHTS.simplify_matches * stats.simplify_matches +
    WEIGHTS.linking_verbs_stative * stats.counts.linking_verbs_stative +
    WEIGHTS.linking_verbs_auxiliary * stats.counts.linking_verbs_auxiliary +
    WEIGHTS.intensify_matches * stats.intensify_matches;

  const questionBonus = 5 * stats.counts.question_headers;

  return (weightedSum / wc) * 100 + questionBonus;
}

export function primaryOffense(stats: FileStats): string {
  const contributions: Record<string, number> = {
    passive_voice: WEIGHTS.passive_voice * stats.passive_voice,
    expletive_constructions: WEIGHTS.expletive_constructions * stats.counts.expletive,
    responsible_for: WEIGHTS.responsible_for * stats.counts.responsible_for,
    long_sentences: WEIGHTS.long_sentences * stats.counts.long_sentences,
    simplify_matches: WEIGHTS.simplify_matches * stats.simplify_matches,
    linking_verbs_stative: WEIGHTS.linking_verbs_stative * stats.counts.linking_verbs_stative,
    linking_verbs_auxiliary: WEIGHTS.linking_verbs_auxiliary * stats.counts.linking_verbs_auxiliary,
    intensify_matches: WEIGHTS.intensify_matches * stats.intensify_matches,
  };

  let maxKey = "none";
  let maxVal = 0;

  for (const [key, val] of Object.entries(contributions)) {
    if (val > maxVal) {
      maxVal = val;
      maxKey = key;
    }
  }

  return maxKey;
}

export function avgSentenceLength(stats: FileStats): number {
  if (stats.counts.sentence_count === 0) return 0;
  return stats.counts.word_count / stats.counts.sentence_count;
}

export function toVIReport(stats: FileStats): VIReport {
  const vi = Math.round(scoreVI(stats) * 10) / 10;
  const avg = Math.round(avgSentenceLength(stats) * 10) / 10;

  const viStats: VIStats = {
    word_count: stats.counts.word_count,
    sentence_count: stats.counts.sentence_count,
    avg_sentence_length: avg,
    long_sentences: stats.counts.long_sentences,
    passive_voice: stats.passive_voice,
    expletive_constructions: stats.counts.expletive,
    responsible_for: stats.counts.responsible_for,
    linking_verbs_stative: stats.counts.linking_verbs_stative,
    linking_verbs_auxiliary: stats.counts.linking_verbs_auxiliary,
    simplify_matches: stats.simplify_matches,
    intensify_matches: stats.intensify_matches,
    question_headers: stats.counts.question_headers,
    flesch_score: stats.flesch,
  };

  return {
    file: stats.file,
    vi,
    primary_offense: primaryOffense(stats),
    stats: viStats,
  };
}

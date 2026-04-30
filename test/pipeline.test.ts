import { test, expect, describe } from "bun:test";
import { processFile } from "../src/pipeline.js";
import { scoreVI, primaryOffense, toVIReport } from "../src/score.js";
import { join } from "path";

const FIXTURES = join(import.meta.dir, "fixtures");

const DEFAULT_OPTS = {
  glob: "**/*.md",
  format: "text" as const,
  limit: null,
  threshold: null,
  maxSentence: 15,
  showExamples: 0,
};

describe("processFile output shape", () => {
  test("returns a FileStats object with all required fields", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);

    expect(typeof stats.file).toBe("string");
    expect(typeof stats.passive_voice).toBe("number");
    expect(typeof stats.simplify_matches).toBe("number");
    expect(typeof stats.intensify_matches).toBe("number");
    expect(Array.isArray(stats.examples)).toBe(true);

    expect(stats.flesch === null || typeof stats.flesch === "number").toBe(true);

    expect(typeof stats.counts.expletive).toBe("number");
    expect(typeof stats.counts.linking_verbs_stative).toBe("number");
    expect(typeof stats.counts.linking_verbs_auxiliary).toBe("number");
    expect(typeof stats.counts.long_sentences).toBe("number");
    expect(typeof stats.counts.question_headers).toBe("number");
    expect(typeof stats.counts.word_count).toBe("number");
    expect(typeof stats.counts.sentence_count).toBe("number");
  });
});

describe("scoreVI", () => {
  test("returns a non-negative number for any fixture", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    const vi = scoreVI(stats);
    expect(vi).toBeGreaterThanOrEqual(0);
  });
});

describe("toVIReport output schema", () => {
  test("returns the exact VIReport schema", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    const report = toVIReport(stats);

    expect(typeof report.file).toBe("string");
    expect(typeof report.vi).toBe("number");
    expect(typeof report.primary_offense).toBe("string");

    const s = report.stats;
    expect(typeof s.word_count).toBe("number");
    expect(typeof s.sentence_count).toBe("number");
    expect(typeof s.avg_sentence_length).toBe("number");
    expect(typeof s.long_sentences).toBe("number");
    expect(typeof s.passive_voice).toBe("number");
    expect(typeof s.expletive_constructions).toBe("number");
    expect(typeof s.linking_verbs_stative).toBe("number");
    expect(typeof s.linking_verbs_auxiliary).toBe("number");
    expect(typeof s.simplify_matches).toBe("number");
    expect(typeof s.intensify_matches).toBe("number");
    expect(typeof s.question_headers).toBe("number");
    expect(s.flesch_score === null || typeof s.flesch_score === "number").toBe(true);
  });

  test("all expected keys are present on stats and no extras", async () => {
    const stats = await processFile(join(FIXTURES, "stative.md"), DEFAULT_OPTS);
    const report = toVIReport(stats);

    const expectedKeys = [
      "word_count",
      "sentence_count",
      "avg_sentence_length",
      "long_sentences",
      "passive_voice",
      "expletive_constructions",
      "responsible_for",
      "linking_verbs_stative",
      "linking_verbs_auxiliary",
      "simplify_matches",
      "intensify_matches",
      "question_headers",
      "flesch_score",
    ];

    expect(Object.keys(report.stats).sort()).toEqual(expectedKeys.sort());
  });
});

describe("question-headers VI bonus", () => {
  test("question-headers.md VI score includes +5 per header bonus (vi >= 15)", async () => {
    const stats = await processFile(join(FIXTURES, "question-headers.md"), DEFAULT_OPTS);
    const vi = scoreVI(stats);
    // 3 question headers × 5 = +15 bonus on top of normalized score
    expect(vi).toBeGreaterThanOrEqual(15);
  });
});

describe("code-leak guard (pipeline level)", () => {
  test("code-leak.md: sum of expletive + stative + auxiliary counts equals zero", async () => {
    const stats = await processFile(join(FIXTURES, "code-leak.md"), DEFAULT_OPTS);
    const leakTotal =
      stats.counts.expletive +
      stats.counts.linking_verbs_stative +
      stats.counts.linking_verbs_auxiliary;
    expect(leakTotal).toBe(0);
  });
});

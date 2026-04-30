import { test, expect, describe } from "bun:test";
import { processFile } from "../src/pipeline.js";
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

describe("expletive detector", () => {
  test("expletive.md registers at least 4 expletive hits", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    expect(stats.counts.expletive).toBeGreaterThanOrEqual(4);
  });

  test("stative.md registers zero expletive hits", async () => {
    const stats = await processFile(join(FIXTURES, "stative.md"), DEFAULT_OPTS);
    expect(stats.counts.expletive).toBe(0);
  });
});

describe("linking-verb stative detector", () => {
  test("stative.md registers stative linking-verb hits", async () => {
    const stats = await processFile(join(FIXTURES, "stative.md"), DEFAULT_OPTS);
    expect(stats.counts.linking_verbs_stative).toBeGreaterThan(0);
  });

  test("auxiliary.md registers zero stative linking-verb hits", async () => {
    const stats = await processFile(join(FIXTURES, "auxiliary.md"), DEFAULT_OPTS);
    expect(stats.counts.linking_verbs_stative).toBe(0);
  });

  test("expletive fixture: no stative hits from expletive sentences", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    expect(stats.counts.expletive).toBeGreaterThan(0);
    expect(stats.counts.linking_verbs_stative).toBe(0);
  });
});

describe("linking-verb auxiliary detector", () => {
  test("auxiliary.md registers auxiliary linking-verb hits", async () => {
    const stats = await processFile(join(FIXTURES, "auxiliary.md"), DEFAULT_OPTS);
    expect(stats.counts.linking_verbs_auxiliary).toBeGreaterThan(0);
  });
});

describe("responsible-for detector", () => {
  test("responsible-for.md registers exactly 4 responsible_for hits", async () => {
    const stats = await processFile(join(FIXTURES, "responsible-for.md"), DEFAULT_OPTS);
    expect(stats.counts.responsible_for).toBe(4);
  });

  test("responsible-for.md does not double-count as stative linking-verb", async () => {
    const stats = await processFile(join(FIXTURES, "responsible-for.md"), DEFAULT_OPTS);
    // The four "responsible for VERB-ing" sentences should be excluded from
    // stative; only the two non-matching sentences contribute to stative.
    expect(stats.counts.linking_verbs_stative).toBe(2);
  });
});

describe("question-headers detector", () => {
  test("question-headers.md registers exactly 3 question headers", async () => {
    const stats = await processFile(join(FIXTURES, "question-headers.md"), DEFAULT_OPTS);
    expect(stats.counts.question_headers).toBe(3);
  });
});

describe("code-leak guard", () => {
  test("code-leak.md registers zero expletive, stative, and auxiliary hits from code block", async () => {
    const stats = await processFile(join(FIXTURES, "code-leak.md"), DEFAULT_OPTS);
    expect(stats.counts.expletive).toBe(0);
    expect(stats.counts.linking_verbs_stative).toBe(0);
    expect(stats.counts.linking_verbs_auxiliary).toBe(0);
  });
});

describe("table-leak guard", () => {
  test("table-leak: no expletive, stative, or auxiliary counts from table cells", async () => {
    const stats = await processFile(join(FIXTURES, "table-leak.md"), DEFAULT_OPTS);
    expect(stats.counts.expletive).toBe(0);
    expect(stats.counts.linking_verbs_stative).toBe(0);
    expect(stats.counts.linking_verbs_auxiliary).toBe(0);
  });
});

describe("long-sentence detector", () => {
  test("long-sentence.md registers at least 1 long sentence", async () => {
    const stats = await processFile(join(FIXTURES, "long-sentence.md"), DEFAULT_OPTS);
    expect(stats.counts.long_sentences).toBeGreaterThanOrEqual(1);
  });
});

describe("word count and sentence count", () => {
  test("any fixture has word_count > 0", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    expect(stats.counts.word_count).toBeGreaterThan(0);
  });

  test("any fixture has sentence_count > 0", async () => {
    const stats = await processFile(join(FIXTURES, "expletive.md"), DEFAULT_OPTS);
    expect(stats.counts.sentence_count).toBeGreaterThan(0);
  });
});

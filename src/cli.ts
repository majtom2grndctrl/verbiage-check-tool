#!/usr/bin/env bun
import { parseArgs } from "util";
import { Glob } from "bun";
import { processFiles } from "./pipeline.js";
import { toVIReport } from "./score.js";
import { printTextTable, printJsonL } from "./report.js";
import type { CLIOptions, FileStats } from "./types.js";

const { values, positionals } = parseArgs({
  args: process.argv.slice(2),
  options: {
    format: { type: "string", default: "text" },
    limit: { type: "string" },
    threshold: { type: "string" },
    "max-sentence": { type: "string", default: "15" },
    "show-examples": { type: "string", default: "0" },
  },
  allowPositionals: true,
});

if (!positionals[0]) {
  console.error("Usage: verbiage-check <glob> [--format=text|json-l] [--limit=N] [--threshold=N] [--max-sentence=N] [--show-examples=N]");
  process.exit(1);
}

const format = values.format;
if (format !== "text" && format !== "json-l") {
  console.error(`Invalid --format value: "${format}". Must be "text" or "json-l".`);
  process.exit(1);
}

const rawLimit = values.limit ? parseInt(values.limit, 10) : null;
if (rawLimit !== null && !Number.isFinite(rawLimit)) {
  console.error("error: --limit must be a number");
  process.exit(1);
}

const rawMaxSentence = parseInt(values["max-sentence"]!, 10);
if (!Number.isFinite(rawMaxSentence)) {
  console.error("error: --max-sentence must be a number");
  process.exit(1);
}

const rawShowExamples = parseInt(values["show-examples"]!, 10);
if (!Number.isFinite(rawShowExamples)) {
  console.error("error: --show-examples must be a number");
  process.exit(1);
}

const opts: CLIOptions = {
  glob: positionals[0],
  format: format,
  limit: rawLimit,
  threshold: values.threshold ? parseFloat(values.threshold) : null,
  maxSentence: rawMaxSentence,
  showExamples: rawShowExamples,
};

const isNodeModules = (p: string) =>
  p.startsWith("node_modules/") || p.includes("/node_modules/");

let paths: string[];
if (positionals.length > 1) {
  paths = positionals.filter((p) => !isNodeModules(p));
} else {
  const glob = new Glob(opts.glob);
  paths = (await Array.fromAsync(glob.scan("."))).filter((p) => !isNodeModules(p));
}

if (paths.length === 0) {
  console.error(`No files matched: ${opts.glob}`);
  process.exit(1);
}

const allStats = await processFiles(paths, opts);
const statsMap = new Map<string, FileStats>(allStats.map((s) => [s.file, s]));

let reports = allStats.map((s) => toVIReport(s));

reports.sort((a, b) => b.vi - a.vi);

if (opts.threshold !== null) {
  reports = reports.filter((r) => r.vi >= opts.threshold!);
}

if (opts.limit !== null) {
  reports = reports.slice(0, opts.limit);
}

if (opts.format === "json-l") {
  printJsonL(reports);
} else {
  printTextTable(reports, statsMap, opts);
}

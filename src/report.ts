import type { VIReport, FileStats, CLIOptions, Example } from "./types.js";

export function printTextTable(reports: VIReport[], statsMap: Map<string, FileStats>, opts: CLIOptions): void {
  console.log("| Rank | File Path | VI Score | Avg Sentence | Primary Offense |");
  console.log("| :--- | :--- | :--- | :--- | :--- |");

  for (let i = 0; i < reports.length; i++) {
    const report = reports[i]!;
    const rank = i + 1;
    const avg = report.stats.avg_sentence_length;
    console.log(
      `| ${rank} | ${report.file} | ${report.vi} | ${avg} words | ${report.primary_offense} |`
    );

    if (opts.showExamples > 0) {
      const fileStats = statsMap.get(report.file);
      if (fileStats && fileStats.examples.length > 0) {
        const sorted = [...fileStats.examples].sort((a, b) => b.weight - a.weight);
        const top = sorted.slice(0, opts.showExamples);
        for (const ex of top) {
          console.log(`    ${ex.file}:${ex.line}  [${ex.category}] ${ex.text}`);
        }
      }
    }
  }
}

export function printJsonL(reports: VIReport[]): void {
  for (const report of reports) {
    console.log(JSON.stringify(report));
  }
}

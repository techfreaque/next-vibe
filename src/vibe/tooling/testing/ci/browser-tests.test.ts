import { describe, expect, it } from "bun:test";

import { nextFiles, parseRuns, reportRuns } from "./browser-tests";

const files = ["src/a.e2e.test.ts", "src/b.e2e.test.ts", "src/c.e2e.test.ts"];
const [a = "", b = "", c = ""] = files;
const line = (day: number, file: string, result: string): string =>
  [`2026-12-0${day}T03:00:00Z`, file, result, 12, "0123456789abcdef"].join(
    "\t",
  );

describe("browser tests that no release runs", () => {
  it("goes on with the files a stopped run did not reach", () => {
    const runs = parseRuns(
      [line(1, a, "green"), line(1, b, "red"), line(2, a, "green")].join("\n"),
    );
    expect(nextFiles(files, runs)).toEqual([c, b, a]);
  });

  it("names what changed since a file's last run", () => {
    const report = reportRuns(
      files,
      parseRuns(
        [
          line(1, a, "green"),
          line(1, b, "red"),
          line(2, a, "red"),
          line(2, b, "green"),
          "half a line",
        ].join("\n"),
      ),
    );
    expect(report).toContain("3 files: 1 green, 1 red, 1 never run.");
    expect(report).toContain(`## Red since their last run: 1\n- ${a}`);
    expect(report).toContain(`## Green again: 1\n- ${b}`);
    expect(report).toContain(`## Never run: 1\n- ${c}`);
    expect(report).not.toContain("## Red: ");
  });
});

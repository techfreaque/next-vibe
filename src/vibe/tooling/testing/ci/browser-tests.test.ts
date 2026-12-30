import { describe, expect, it } from "bun:test";

import {
  failureCauses,
  nextFiles,
  parseRuns,
  reportRuns,
} from "./browser-tests";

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
    expect(nextFiles(files, runs, "2026-12-02T03:00:00Z")).toEqual([c, b]);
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
      () => ({ causes: ["some cause"], pages: ["/en/a"] }),
      "2026-12-02T03:00:00Z",
    );
    expect(report).toContain("3 files: 1 green, 1 red, 1 never run.");
    expect(report).toContain("This nightly window ran 2 of 3 files.");
    expect(report).toContain(`## Red since their last run: 1\n- ${a}`);
    expect(report).toContain(`## Green again: 1\n- ${b}`);
    expect(report).toContain(`## Never run: 1\n- ${c}`);
    expect(report).toContain(`## Red for a cause of its own: 1\n\n**${a}**\n- some cause`);
    expect(report).not.toContain("## Pages with several red files");
  });

  it("puts red files with the same cause or page together", () => {
    const report = reportRuns(
      files,
      parseRuns([a, b, c].map((file) => line(1, file, "red")).join("\n")),
      (file) => ({
        causes: file === a ? ["alone"] : ["shared"],
        pages: file === c ? [] : ["/en/page"],
      }),
    );
    expect(report).toContain(
      `## Red for the same cause: 1\n\n**2 × shared**\n- ${b}\n- ${c}\n\n## Red for a cause of its own: 1\n\n**${a}**\n- alone`,
    );
    expect(report).toContain(
      `## Pages with several red files: 1\n\n**2 × /en/page**\n- ${a}\n- ${b}`,
    );
  });

  it("reads the missing element, or the error and its line, from a test log", () => {
    const at = (place: string): string =>
      `      at <anonymous> (/x/ci-app-replays-Ab/atlas/${place}:9)`;
    const log = [
      "(pass) one [1.00ms]",
      "error: waitFor: Timeout 30000ms exceeded.",
      "Call log:",
      "  - waiting for getByTitle('Stop') to be visible",
      "(fail) two [31105.46ms]",
      "error: expect(received).toBe(expected)",
      at("src/vibe/tooling/testing/e2e/harness.ts:559"),
      at("src/a.e2e.test.ts:12"),
      "(fail) three [2.00ms]",
      "(fail) four [3.00ms]",
    ].join("\n");
    expect(failureCauses(log)).toEqual([
      "waits in vain for getByTitle('Stop') to be visible",
      "expect(received).toBe(expected) at src/a.e2e.test.ts:12",
      "(fail) four",
    ]);
  });
});

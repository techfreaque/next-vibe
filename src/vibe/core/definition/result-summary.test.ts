import { describe, expect, it } from "bun:test";

import cortexAudit from "../../agent/cortex/audit/definition";
import cortexEdit from "../../agent/cortex/edit/definition";
import cortexWrite from "../../agent/cortex/write/definition";
import webSearch from "../../agent/tools/web-search/definition";
import { mergeResultSummaries } from "./result-summary";

describe("mergeResultSummaries", () => {
  it("adds numbers up and counts a named thing once", () => {
    expect(
      mergeResultSummaries([
        { searches: 1 },
        undefined,
        { searches: 1, filesChanged: ["/a.md"] },
        { filesChanged: ["/a.md", "/b.md", undefined] },
        { images: 0 },
      ]),
    ).toEqual([
      { kind: "filesChanged", count: 2 },
      { kind: "searches", count: 2 },
    ]);
  });

  it("reads the batches of one check as one check", () => {
    const summary = cortexAudit.POST.resultSummary;
    const batch = (from: number, to: number) =>
      summary?.({
        request: {
          findings: Array.from({ length: to - from }, (_, index) => ({
            path: `/documents/${from + index}.md`,
            status: index === 0 ? ("finding" as const) : ("clean" as const),
            finding: "Names the old title.",
          })),
        },
        response: { filesDone: to, filesTotal: 30, rejected: [] },
      });
    expect(
      mergeResultSummaries([
        summary?.({ request: {}, response: { filesDone: 0, filesTotal: 30 } }),
        batch(0, 20),
        batch(20, 30),
      ]),
    ).toEqual([
      { kind: "filesChecked", count: 30 },
      { kind: "findings", count: 2 },
    ]);
  });

  it("does not count a finding that was refused", () => {
    expect(
      mergeResultSummaries([
        cortexAudit.POST.resultSummary?.({
          request: {
            findings: [
              { path: "/documents/a.md", status: "finding", finding: "x" },
              { path: "/documents/b.md", status: "clean" },
            ],
          },
          response: {
            filesDone: 1,
            rejected: [
              { path: "/documents/a.md", reason: "Not read", state: "unread" },
            ],
          },
        }),
      ]),
    ).toEqual([{ kind: "filesChecked", count: 1 }]);
  });

  it("adds different tools of one kind and ignores a call that only started", () => {
    expect(
      mergeResultSummaries([
        cortexWrite.POST.resultSummary?.({
          response: { responsePath: "/documents/a.md" },
        }),
        cortexEdit.PATCH.resultSummary?.({
          response: { responsePath: "/documents/b.md" },
        }),
        cortexEdit.PATCH.resultSummary?.({ response: {} }),
        webSearch.GET.resultSummary?.({ response: {} }),
      ]),
    ).toEqual([{ kind: "filesChanged", count: 2 }]);
  });
});

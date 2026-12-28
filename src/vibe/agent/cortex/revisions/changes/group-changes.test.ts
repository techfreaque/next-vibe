import { describe, expect, it } from "bun:test";

import { CortexRevisionOperation, CortexRevisionSource } from "../enum";
import type { CortexChangesResponseOutput } from "./definition";
import { groupChanges } from "./group-changes";

type Change = CortexChangesResponseOutput["changes"][number];

function change(
  changeId: string,
  paths: string[],
  by: Partial<Change>,
): Change {
  return {
    changeId,
    changedAt: new Date("2026-12-28T10:00:00Z"),
    source: CortexRevisionSource.USER,
    fileCount: paths.length,
    files: paths.map((path) => ({
      revisionId: `${changeId}${path}`,
      path,
      operation: CortexRevisionOperation.WRITE,
    })),
    ...by,
  };
}

describe("edits of one file in a row", () => {
  it("are one entry, by the same hand and without another file between", () => {
    const groups = groupChanges([
      change("1", ["/a.md"], {}),
      change("2", ["/a.md"], {}),
      change("3", ["/a.md"], { source: CortexRevisionSource.AI }),
      change("4", ["/b.md"], {}),
      change("5", ["/a.md", "/b.md"], {}),
      change("6", ["/a.md", "/b.md"], {}),
    ]);
    expect(
      groups.map((group) => group.map(({ changeId }) => changeId)),
    ).toEqual([["1", "2"], ["3"], ["4"], ["5"], ["6"]]);
  });
});

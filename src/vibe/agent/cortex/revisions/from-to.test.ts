import { describe, expect, it } from "bun:test";

import { CortexRevisionOperation } from "./enum";
import { operationLabel } from "./from-to";
import { scopedTranslation } from "./i18n";

const { t } = scopedTranslation.scopedT("en-US");
const label = (previousPath: string | null, path: string): string =>
  operationLabel(CortexRevisionOperation.MOVE, { previousPath, path }, t);

describe("what a change is called", () => {
  it("a new name in the same folder is a rename, a new folder a move", () => {
    expect(label("/documents/a.md", "/documents/b.md")).toBe("Renamed");
    expect(label("/documents/a.md", "/documents/x/a.md")).toBe("Moved");
    expect(label("/documents/a.md", "/documents/x/b.md")).toBe("Moved");
    // Stored before the old path was kept.
    expect(label(null, "/documents/b.md")).toBe("Moved");
  });
});

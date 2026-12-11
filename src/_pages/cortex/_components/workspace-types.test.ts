import { describe, expect, it } from "bun:test";

import {
  baseName,
  readWorkspaceSession,
  writeWorkspaceSession,
} from "./workspace-types";

describe("cortex workspace session", () => {
  it("round-trips open tabs, the active tab and open folders", () => {
    const session = {
      tabs: ["/documents/notes/a.md", "/memories/identity/name.md"],
      active: "/memories/identity/name.md",
      expanded: ["/documents", "/documents/notes"],
    };
    expect(readWorkspaceSession(writeWorkspaceSession(session))).toEqual(
      session,
    );
  });

  it("drops an active tab that is not open and ignores junk lines", () => {
    const raw = "A:/gone.md\nT:/documents/a.md\nX:/nope\nT:relative\n\nE:/documents";
    expect(readWorkspaceSession(raw)).toEqual({
      tabs: ["/documents/a.md"],
      active: null,
      expanded: ["/documents"],
    });
  });

  it("starts empty without stored state", () => {
    expect(readWorkspaceSession(null)).toEqual({
      tabs: [],
      active: null,
      expanded: [],
    });
  });

  it("names a file by its last path segment", () => {
    expect(baseName("/documents/notes/a.md")).toBe("a.md");
    expect(baseName("/")).toBe("/");
  });
});

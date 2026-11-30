import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";

import { supportsFolderProjects } from "./project-roots";

it("offers projects only for private and shared folder roots", () => {
  expect(Object.values(DefaultFolderId).filter(supportsFolderProjects)).toEqual(
    [DefaultFolderId.PRIVATE, DefaultFolderId.SHARED],
  );
  expect(supportsFolderProjects("unrecognized-root")).toBe(false);
});

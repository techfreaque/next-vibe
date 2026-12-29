import { expect, it } from "bun:test";

import { DefaultFolderId } from "../../../core/execution-context";
import { mayStreamInRoot } from "./guest-stream-roots";

it("offers guests model turns only where the stream route accepts them", () => {
  const guest = { isPublic: true };
  const member = { isPublic: false };
  for (const root of Object.values(DefaultFolderId)) {
    expect(mayStreamInRoot(member, root)).toBe(true);
    expect(mayStreamInRoot(guest, root)).toBe(
      root === DefaultFolderId.INCOGNITO || root === DefaultFolderId.BACKGROUND,
    );
  }
  // A guest reading a public thread (prod ictJh0s-P-iBNRYi) gets no edit.
  expect(mayStreamInRoot(guest, DefaultFolderId.PUBLIC)).toBe(false);
  expect(mayStreamInRoot(guest, undefined)).toBe(false);
});

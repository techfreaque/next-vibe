import { expect, it } from "bun:test";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { canDeleteChatMessage } from "./message-delete-permission";

const authorId = crypto.randomUUID();
const guest: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const author: JwtPayloadType = {
  isPublic: false,
  id: authorId,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.CUSTOMER],
};
const reader: JwtPayloadType = {
  ...author,
  id: crypto.randomUUID(),
};

it("hides delete on another user's public thread the viewer cannot delete in", () => {
  const thread = { canDelete: false };
  expect(canDeleteChatMessage({ thread, authorId, user: guest })).toBe(false);
  expect(canDeleteChatMessage({ thread, authorId, user: reader })).toBe(false);
  expect(canDeleteChatMessage({ thread, authorId: null, user: reader })).toBe(
    false,
  );
});

it("keeps delete for the author, thread deleters and unknown permissions", () => {
  expect(
    canDeleteChatMessage({ thread: { canDelete: false }, authorId, user: author }),
  ).toBe(true);
  expect(
    canDeleteChatMessage({ thread: { canDelete: true }, authorId, user: guest }),
  ).toBe(true);
  expect(canDeleteChatMessage({ thread: undefined, authorId, user: guest })).toBe(
    true,
  );
  expect(
    canDeleteChatMessage({ thread: { canDelete: undefined }, authorId, user: guest }),
  ).toBe(true);
});

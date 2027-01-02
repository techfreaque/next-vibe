import { expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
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
  expect(canDeleteChatMessage({ canDeleteThread: false, authorId, user: guest })).toBe(false);
  expect(canDeleteChatMessage({ canDeleteThread: false, authorId, user: reader })).toBe(false);
  expect(canDeleteChatMessage({ canDeleteThread: false, authorId: null, user: reader })).toBe(
    false,
  );
});

it("keeps delete for the author, thread deleters and local messages", () => {
  expect(
    canDeleteChatMessage({ canDeleteThread: false, authorId, user: author }),
  ).toBe(true);
  expect(
    canDeleteChatMessage({ canDeleteThread: true, authorId, user: guest }),
  ).toBe(true);
  expect(
    canDeleteChatMessage({ authorId, user: reader, rootFolderId: DefaultFolderId.PUBLIC }),
  ).toBe(false);
  const shared = { authorId, rootFolderId: DefaultFolderId.SHARED };
  expect(canDeleteChatMessage({ ...shared, user: guest })).toBe(false);
  expect(canDeleteChatMessage({ ...shared, user: reader })).toBe(false);
  expect(canDeleteChatMessage({ ...shared, user: author })).toBe(true);
  expect(
    canDeleteChatMessage({ authorId, user: reader, rootFolderId: DefaultFolderId.PUBLIC, clientOnly: true }),
  ).toBe(true);
  expect(
    canDeleteChatMessage({
      authorId: null,
      user: guest,
      rootFolderId: DefaultFolderId.INCOGNITO,
    }),
  ).toBe(true);
});

it("lets admins and designated moderators delete another user's public message", () => {
  const publicMessage = {
    rootFolderId: DefaultFolderId.PUBLIC,
    authorId,
    canDeleteThread: false,
  };
  expect(canDeleteChatMessage({
    ...publicMessage,
    user: { ...reader, roles: [UserPermissionRole.ADMIN] },
  })).toBe(true);
  expect(canDeleteChatMessage({
    ...publicMessage,
    user: reader,
    canModerateMessages: true,
  })).toBe(true);
  expect(canDeleteChatMessage({ ...publicMessage, user: guest, canModerateMessages: true })).toBe(false);
});

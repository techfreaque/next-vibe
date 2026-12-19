/**
 * The message-deleted event reaches the thread owner's views, not only the
 * caller's: an admin deleting in someone's private thread used to update only
 * the admin's own tab.
 */

import { expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { messageDeleteAudience } from "./repository";

const ownerId = crypto.randomUUID();
const ownerLead = crypto.randomUUID();
const owner: JwtPayloadType = {
  isPublic: false,
  id: ownerId,
  leadId: ownerLead,
  roles: [UserPermissionRole.CUSTOMER],
};
const adminId = crypto.randomUUID();
const admin: JwtPayloadType = {
  isPublic: false,
  id: adminId,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.ADMIN],
};
const privateThread = {
  rootFolderId: DefaultFolderId.PRIVATE,
  userId: ownerId,
  leadId: ownerLead,
};
const channelIds = (audience: JwtPayloadType[]): string[] =>
  audience.map((identity) => (identity.isPublic ? identity.leadId : identity.id));

it("sends an owner's own delete once, without a view check", async () => {
  const canView = mock(() => Promise.resolve(true));
  expect(
    channelIds(await messageDeleteAudience(privateThread, owner, canView)),
  ).toEqual([ownerId]);
  expect(canView).not.toHaveBeenCalled();
});

it("sends an admin's delete in a private thread to the owner and the admin", async () => {
  expect(
    channelIds(
      await messageDeleteAudience(privateThread, admin, () =>
        Promise.resolve(true),
      ),
    ),
  ).toEqual([ownerId, adminId]);
  // A caller who may not view the thread gets no event of their own.
  expect(
    channelIds(
      await messageDeleteAudience(privateThread, admin, () =>
        Promise.resolve(false),
      ),
    ),
  ).toEqual([ownerId]);
});

it("uses the lead's channel for a guest-owned thread", async () => {
  const guestLead = crypto.randomUUID();
  const audience = await messageDeleteAudience(
    { rootFolderId: DefaultFolderId.PRIVATE, userId: null, leadId: guestLead },
    admin,
    () => Promise.resolve(true),
  );
  expect(audience[0]).toEqual({
    isPublic: true,
    leadId: guestLead,
    roles: [UserPermissionRole.PUBLIC],
  });
  expect(channelIds(audience)).toHaveLength(2);
});

it("emits once on the shared channel of a public thread", async () => {
  const canView = mock(() => Promise.resolve(true));
  expect(
    await messageDeleteAudience(
      { ...privateThread, rootFolderId: DefaultFolderId.PUBLIC },
      admin,
      canView,
    ),
  ).toEqual([admin]);
  expect(canView).not.toHaveBeenCalled();
});

import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type {
  JwtPrivatePayloadType,
  JWTPublicPayloadType,
} from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import {
  folderIdToChannelDecision,
  folderIdToChannelKind,
} from "./subscription";

const guest: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "04de8f9b-7bb7-43e9-acdc-a866e6178da9",
  roles: [UserPermissionRole.PUBLIC],
};

const account: JwtPrivatePayloadType = {
  isPublic: false,
  leadId: guest.leadId,
  id: "f6e5cfb8-e5be-4ae2-a5e3-e907aed50985",
  roles: [UserPermissionRole.CUSTOMER],
};

describe("folder contents subscription policy", () => {
  it.each([
    DefaultFolderId.PRIVATE,
    DefaultFolderId.BACKGROUND,
    DefaultFolderId.REMOTE,
  ])("skips guest subscriptions to the %s sign-in view", (rootFolderId) => {
    expect(folderIdToChannelKind(guest, rootFolderId)).toBe("deny");
    expect(folderIdToChannelKind(account, rootFolderId)).toBe("user");
  });

  it.each([DefaultFolderId.PUBLIC, DefaultFolderId.SHARED])(
    "keeps %s subscriptions available to guests with a lead",
    (rootFolderId) => {
      expect(folderIdToChannelKind(guest, rootFolderId)).toBe("resource");
      expect(folderIdToChannelKind(account, rootFolderId)).toBe("resource");
    },
  );

  it("keeps incognito events scoped to each guest or account", () => {
    expect(folderIdToChannelKind(guest, DefaultFolderId.INCOGNITO)).toBe("user");
    expect(folderIdToChannelKind(account, DefaultFolderId.INCOGNITO)).toBe(
      "user",
    );
  });

  it("waits for a guest identity before subscribing", () => {
    expect(folderIdToChannelKind(undefined, DefaultFolderId.PUBLIC)).toBe(
      "deny",
    );
    expect(
      folderIdToChannelKind({ ...guest, leadId: "" }, DefaultFolderId.PUBLIC),
    ).toBe("deny");
  });

  it("tells a guest that account-only roots need a sign-in (e9xH9o)", () => {
    expect(folderIdToChannelDecision(guest, DefaultFolderId.PRIVATE)).toEqual({
      kind: "deny",
      denial: "sign-in-required",
    });
    expect(folderIdToChannelDecision(account, DefaultFolderId.PRIVATE)).toEqual({
      kind: "user",
    });
    expect(
      folderIdToChannelDecision({ ...guest, leadId: "" }, DefaultFolderId.PUBLIC),
    ).toEqual({ kind: "deny" });
  });
});

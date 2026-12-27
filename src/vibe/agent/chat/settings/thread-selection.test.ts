import { describe, expect, it } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

import { ChatModelId } from "../../ai-stream/models";
import { ChatMessageRole } from "../enum";
import {
  ownsComposerSelection,
  resolveComposerSelection,
  type SelectionSourceMessage,
  shouldRefetchThreadSelectionOnFocus,
  shouldVerifyIncognitoThreadBeforePatch,
  usesBrowserComposerSelection,
} from "./thread-selection";

const researcher = {
  activeFavoriteId: "researcher",
  selectedSkill: "researcher",
  selectedModel: ChatModelId.KIMI_K3,
};
const account = {
  activeFavoriteId: "coder",
  selectedSkill: "coder",
  selectedModel: ChatModelId.GEMINI_4_NEON,
};
const legacyReply: SelectionSourceMessage = {
  role: ChatMessageRole.ASSISTANT,
  model: researcher.selectedModel,
  skill: researcher.selectedSkill,
  createdAt: new Date(1),
};
const favorites = [researcher, account].map((selection) => ({
  id: selection.activeFavoriteId,
  skillId: selection.selectedSkill,
  modelId: selection.selectedModel,
}));
const legacy = { defaultModel: null, defaultSkill: null };

describe("composer selection", () => {
  it("uses explicit thread defaults before a reply and ahead of another skill's reply", () => {
    const thread = {
      defaultModel: account.selectedModel,
      defaultSkill: account.selectedSkill,
    };
    for (const messages of [[], [legacyReply]]) {
      expect(
        resolveComposerSelection({
          thread,
          account: researcher,
          messages,
          favorites,
          isUsableModel: () => true,
        }),
      ).toEqual(account);
    }
  });

  it("preserves a stored remote skill even when its model is unknown locally", () => {
    const thread = {
      defaultModel: "synthetic-remote-model",
      defaultSkill: "remote-skill",
    };
    expect(
      resolveComposerSelection({
        thread,
        account,
        messages: [legacyReply],
        favorites,
        isUsableModel: () => true,
      }),
    ).toEqual({
      ...account,
      activeFavoriteId: null,
      selectedSkill: "remote-skill",
      selectedModel: null,
    });
  });

  it("infers legacy selection from completed replies, skipping failed and optimistic turns", () => {
    const messages = [
      legacyReply,
      {
        ...legacyReply,
        model: account.selectedModel,
        skill: account.selectedSkill,
        createdAt: new Date(2),
        metadata: { isOptimistic: true },
      },
      {
        ...legacyReply,
        model: account.selectedModel,
        skill: account.selectedSkill,
        createdAt: new Date(3),
        errorType: "error",
      },
    ];
    expect(
      resolveComposerSelection({
        thread: legacy,
        account,
        messages,
        favorites,
        isUsableModel: () => true,
      }),
    ).toEqual(researcher);
    expect(
      resolveComposerSelection({
        thread: legacy,
        account,
        messages: messages.slice(1),
        favorites,
        isUsableModel: () => true,
      }),
    ).toEqual(account);
  });

  it("keeps a legacy reply's exact skill variant and concrete model", () => {
    const variant = {
      id: "researcher-alt",
      skillId: "researcher__alternate",
      modelId: account.selectedModel,
    };
    expect(
      resolveComposerSelection({
        thread: legacy,
        account,
        messages: [{ ...legacyReply, skill: variant.skillId }],
        favorites: [...favorites, variant],
        isUsableModel: () => true,
      }),
    ).toEqual({
      // The saved slot runs another model, so nothing says it was used here.
      activeFavoriteId: null,
      selectedSkill: variant.skillId,
      selectedModel: researcher.selectedModel,
    });
  });

  it("shows the slot the chat remembers, not the first one that looks alike", () => {
    const twin = {
      id: "coder-2",
      rowId: "row-2",
      skillId: account.selectedSkill,
      modelId: account.selectedModel,
    };
    const base = {
      account: researcher,
      messages: [
        {
          ...legacyReply,
          model: account.selectedModel,
          skill: account.selectedSkill,
        },
      ],
      favorites: [...favorites, twin],
      isUsableModel: () => true,
    };
    const picked = {
      defaultModel: account.selectedModel,
      defaultSkill: account.selectedSkill,
    };
    for (const thread of [picked, legacy]) {
      const slot = (defaultFavoriteId: string | null): string | null =>
        resolveComposerSelection({
          ...base,
          thread: { ...thread, defaultFavoriteId },
        }).activeFavoriteId;
      expect(slot("row-2")).toBe("coder-2");
      expect(slot("coder")).toBe("coder");
      // Two alike and none remembered: the run uses neither, so none is shown.
      expect(slot(null)).toBeNull();
    }
  });

  it("falls back to the matching favorite for a retired legacy reply model", () => {
    const model = ChatModelId.GEMINI_4_NEON;
    expect(
      resolveComposerSelection({
        thread: legacy,
        account,
        messages: [{ ...legacyReply, model }],
        favorites,
        isUsableModel: (candidate) => candidate !== model,
      }),
    ).toEqual(researcher);
  });
});

it("keeps Background execution defaults and Remote mirror defaults origin-authoritative", () => {
  expect(usesBrowserComposerSelection(DefaultFolderId.BACKGROUND)).toBe(true);
  expect(usesBrowserComposerSelection(DefaultFolderId.REMOTE)).toBe(true);
  expect(usesBrowserComposerSelection(DefaultFolderId.PRIVATE)).toBe(false);
  expect(usesBrowserComposerSelection(DefaultFolderId.INCOGNITO)).toBe(false);
});

it("skips window-focus refetch for incognito threads", () => {
  expect(shouldRefetchThreadSelectionOnFocus(DefaultFolderId.INCOGNITO)).toBe(
    false,
  );
  for (const rootFolderId of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.SHARED,
    DefaultFolderId.PUBLIC,
    DefaultFolderId.BACKGROUND,
    DefaultFolderId.REMOTE,
  ]) {
    expect(shouldRefetchThreadSelectionOnFocus(rootFolderId)).toBe(true);
  }
});

it("verifies incognito thread existence before PATCHing thread selection", () => {
  expect(
    shouldVerifyIncognitoThreadBeforePatch(DefaultFolderId.INCOGNITO),
  ).toBe(true);
  for (const rootFolderId of [
    DefaultFolderId.PRIVATE,
    DefaultFolderId.SHARED,
    DefaultFolderId.PUBLIC,
    DefaultFolderId.BACKGROUND,
    DefaultFolderId.REMOTE,
  ]) {
    expect(shouldVerifyIncognitoThreadBeforePatch(rootFolderId)).toBe(false);
  }
});

describe("composer selection ownership", () => {
  const guest: JwtPayloadType = {
    isPublic: true,
    leadId: "owner-lead",
    roles: [UserPermissionRole.PUBLIC],
  };
  const member: JwtPayloadType = {
    isPublic: false,
    id: "owner-account",
    leadId: guest.leadId,
    roles: [UserPermissionRole.CUSTOMER],
  };

  it("requires the account owner even on a shared or remote thread", () => {
    for (const rootFolderId of [
      DefaultFolderId.SHARED,
      DefaultFolderId.REMOTE,
      DefaultFolderId.PRIVATE,
    ]) {
      const thread = { rootFolderId, userId: member.id, leadId: guest.leadId };
      expect(ownsComposerSelection(member, thread)).toBe(true);
      expect(
        ownsComposerSelection(
          { ...member, id: "other-account", roles: [UserPermissionRole.ADMIN] },
          thread,
        ),
      ).toBe(false);
      expect(ownsComposerSelection(guest, thread)).toBe(false);
    }
  });

  it("matches the guest lead only on unclaimed rows", () => {
    const thread = {
      rootFolderId: DefaultFolderId.PUBLIC,
      userId: null,
      leadId: guest.leadId,
    };
    expect(ownsComposerSelection(guest, thread)).toBe(true);
    expect(
      ownsComposerSelection({ ...guest, leadId: "other-lead" }, thread),
    ).toBe(false);
    expect(ownsComposerSelection(guest, { ...thread, leadId: null })).toBe(
      false,
    );
  });
});

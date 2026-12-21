import { expect, it } from "bun:test";
import { eq } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads } from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import {
  PUBLIC_RULES_VERSION,
  UNCENSORED_CONSENT_VERSION,
} from "../../../../models/uncensored-consent/constants";
import { ChatMessageRole } from "../../../enum";
import {
  createE2EUser,
  deleteE2EUser,
  type E2EAccount,
  seedMessage,
  seedPublicChatConsent,
  seedThread,
} from "../../../testing/e2e-seed";
import voteDefinitions from "./[messageId]/vote/definition";
import listDefinitions from "./definition";
import pathDefinitions from "./path/definition";

it("serves public message vote totals and only the viewer's own vote", async () => {
  const stamp = `vote-privacy-${crypto.randomUUID()}`;
  const rootFolderId = DefaultFolderId.PUBLIC;
  const accounts: E2EAccount[] = [];
  try {
    const owner = await createE2EUser(`${stamp}-owner@example.invalid`);
    accounts.push(owner);
    const reader = await createE2EUser(`${stamp}-reader@example.invalid`);
    accounts.push(reader);
    await seedPublicChatConsent(owner);
    await seedPublicChatConsent(reader);

    const now = new Date();
    await db
      .update(leads)
      .set({
        uncensoredConsentAt: now,
        uncensoredConsentVersion: UNCENSORED_CONSENT_VERSION,
        publicRulesAcceptedAt: now,
        publicRulesVersion: PUBLIC_RULES_VERSION,
      })
      .where(eq(leads.id, reader.user.leadId));
    const guest: JwtPayloadType = {
      isPublic: true,
      leadId: reader.user.leadId,
      roles: [UserPermissionRole.PUBLIC],
    };

    const threadId = await seedThread(owner, {
      rootFolderId,
      title: stamp,
      published: true,
    });
    const parentId = await seedMessage(owner, threadId, "A fixture question");
    const messageId = await seedMessage(owner, threadId, "A fixture answer", {
      parentId,
      role: ChatMessageRole.ASSISTANT,
    });

    const castVote = async (
      user: JwtPayloadType,
      vote: "up" | "down" | "remove",
    ): Promise<void> => {
      const response = await sendTestRequest({
        endpoint: voteDefinitions.POST,
        user,
        urlPathParams: { threadId, messageId },
        data: { rootFolderId, vote },
        toolExecutionContext: undefined,
      });
      expect(response.success, JSON.stringify(response)).toBe(true);
      if (response.success) {
        expect(Object.keys(response.data).toSorted()).toEqual([
          "downvotes",
          "upvotes",
          "userVote",
        ]);
        expect(response.data.userVote).toBe(vote === "remove" ? "none" : vote);
      }
    };

    const checkReads = async (
      user: JwtPayloadType,
      vote: "up" | "down" | null,
      downvotes: number,
    ): Promise<void> => {
      const context = {
        user,
        urlPathParams: { threadId },
        toolExecutionContext: undefined,
      };
      const list = await sendTestRequest({
        ...context,
        endpoint: listDefinitions.GET,
        data: { rootFolderId },
      });
      const path = await sendTestRequest({
        ...context,
        endpoint: pathDefinitions.GET,
        data: { rootFolderId, leafMessageId: messageId },
      });
      expect(list.success, JSON.stringify(list)).toBe(true);
      expect(path.success, JSON.stringify(path)).toBe(true);
      for (const response of [list, path]) {
        const message = response.success
          ? response.data.messages.find(({ id }) => id === messageId)
          : undefined;
        expect(message).toMatchObject({ upvotes: 1, downvotes });
        expect(message?.metadata?.voterIds).toBeUndefined();
        const voteDetails = message?.metadata?.voteDetails;
        if (vote && !user.isPublic) {
          expect(
            voteDetails?.map(({ userId, vote: direction }) => ({
              userId,
              vote: direction,
            })),
          ).toEqual([{ userId: user.id, vote }]);
        } else {
          expect(voteDetails).toBeUndefined();
        }
      }
    };

    await castVote(owner.user, "up");
    await castVote(reader.user, "down");
    await checkReads(owner.user, "up", 1);
    await checkReads(reader.user, "down", 1);
    await checkReads(guest, null, 1);
    await castVote(reader.user, "remove");
    await checkReads(reader.user, null, 0);
  } finally {
    for (const account of accounts) {
      await deleteE2EUser(account);
    }
  }
}, 60_000);

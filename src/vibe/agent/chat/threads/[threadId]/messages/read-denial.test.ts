import { expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes, success } from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRolesRepository } from "next-vibe/identity/roles/repository";
import { createEndpointLogger } from "next-vibe/logger/server";

import { ThreadModerationStatus } from "../../../enum";
import { scopedTranslation } from "./i18n";

const thread = {
  id: crypto.randomUUID(),
  userId: crypto.randomUUID(),
  rootFolderId: DefaultFolderId.PRIVATE,
  rolesView: null,
  moderationStatus: ThreadModerationStatus.VISIBLE,
  folderId: null,
};
const select = mock(() => ({
  from: () => ({ where: () => ({ limit: () => Promise.resolve([thread]) }) }),
}));
void mock.module("next-vibe/database", () => ({ db: { select } }));

it("records the same owner-only gate for the HTTP and WS reads and keeps it server-side", async () => {
  const { MessagesRepository } = await import("./repository");
  const user: JwtPrivatePayloadType = {
    isPublic: false,
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    roles: [],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => {});
  const hasRole = spyOn(UserRolesRepository, "hasRole").mockResolvedValue(success(false));
  try {
    const params = { threadId: thread.id };
    const result = await MessagesRepository.listMessages(
      params,
      user,
      scopedTranslation.scopedT(defaultLocale).t,
      logger,
      defaultLocale,
    );
    expect(result).toMatchObject({ success: false, errorType: ErrorResponseTypes.FORBIDDEN });
    expect(JSON.stringify(result)).not.toContain("owner-only");
    expect(
      await MessagesRepository.resolveSubscriptionChannel({
        user,
        urlPathParams: params,
        logger,
        locale: defaultLocale,
      }),
    ).toEqual({ kind: "deny" });
    expect(select).toHaveBeenCalledTimes(2);
    expect(hasRole).toHaveBeenCalledTimes(2);
    for (const operation of ["list-messages", "subscribe-messages"]) {
      expect(warn).toHaveBeenCalledWith("[Chat] Thread message access denied", {
        operation,
        gate: "owner-only",
        rootFolder: "private",
        accountOwner: "different-account",
        actor: "authenticated",
        hasParentFolder: false,
      });
    }
    expect(
      await MessagesRepository.resolveSubscriptionChannel({
        user: { ...user, id: thread.userId },
        urlPathParams: params,
        logger,
        locale: defaultLocale,
      }),
    ).toEqual({ kind: "user" });
    expect(warn).toHaveBeenCalledTimes(2);
  } finally {
    hasRole.mockRestore();
    warn.mockRestore();
  }
});

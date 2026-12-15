import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import renameEndpoints from "./definition";
import { ThreadRenameRepository } from "./repository";
import { threadRenameFragment } from "./system-prompt";

it("keeps the active incognito title when the model updates only the preview", async () => {
  const threadId = crypto.randomUUID();
  const toolExecutionContext = {
    ...makeHeadlessContext(undefined, threadId, "UTC"),
    rootFolderId: DefaultFolderId.INCOGNITO,
  };
  const user: JwtPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const logger = createEndpointLogger(false, defaultLocale);
  const prompt = await threadRenameFragment.build({
    user,
    logger,
    locale: defaultLocale,
    threadId,
    rootFolderId: DefaultFolderId.INCOGNITO,
    subFolderId: null,
    skillId: null,
    isIncognito: true,
    isExposedFolder: false,
    subAgentDepth: 0,
    incognitoThreadTitle: "Existing incognito title",
    incognitoThreadDescription: "Old preview",
    toolExecutionContext,
  });
  expect(prompt).toContain("send the description and omit the title");

  const input = renameEndpoints.PATCH.requestSchema.parse({
    description: "New preview",
  });
  const result = await ThreadRenameRepository.renameThread(
    input,
    user,
    defaultLocale,
    logger,
    toolExecutionContext,
  );
  expect(result).toMatchObject({
    success: true,
    data: {
      updatedThreadId: threadId,
      updatedTitle: "Existing incognito title",
      updatedPreview: "New preview",
    },
  });
});

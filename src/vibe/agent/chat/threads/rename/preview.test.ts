import { expect, it } from "bun:test";
import {
  DefaultFolderId,
  makeHeadlessContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import renameEndpoints from "./definition";
import { ThreadRenameRepository } from "./repository";
import { threadRenameFragment } from "./system-prompt";

const user: JwtPayloadType = {
  isPublic: true,
  leadId: crypto.randomUUID(),
  roles: [UserPermissionRole.PUBLIC],
};
const logger = createEndpointLogger(false, defaultLocale);

function buildPrompt(params: {
  threadId: string;
  streamRunId: string;
  incognitoThreadTitle: string | null;
}): Promise<string | null> {
  return threadRenameFragment.build({
    user,
    logger,
    locale: defaultLocale,
    threadId: params.threadId,
    rootFolderId: DefaultFolderId.INCOGNITO,
    subFolderId: null,
    skillId: null,
    isIncognito: true,
    isExposedFolder: false,
    subAgentDepth: 0,
    incognitoThreadTitle: params.incognitoThreadTitle,
    incognitoThreadDescription: params.incognitoThreadTitle
      ? "Old preview"
      : null,
    streamRunId: params.streamRunId,
    // The stream setup builds the prompt with its own context object, never
    // the one the tools run with (prod 12-19 5VYJha7Y).
    toolExecutionContext: makeHeadlessContext(
      undefined,
      params.threadId,
      "UTC",
    ),
  });
}

it("keeps the active incognito title when the model updates only the preview", async () => {
  const threadId = crypto.randomUUID();
  const streamRunId = crypto.randomUUID();
  const prompt = await buildPrompt({
    threadId,
    streamRunId,
    incognitoThreadTitle: "Existing incognito title",
  });
  // The answer comes first, and a conversation that goes on keeps its title.
  expect(prompt).toContain(
    "After the last sentence, make a separate call to the rename tool as your final action.",
  );
  expect(prompt).toContain("Compare the user's new message with this title");
  expect(prompt).not.toContain("threadId");
  expect(prompt).not.toContain("threadTitleChanged");

  // The tool context carries the title the browser sent with the turn.
  const toolExecutionContext = {
    ...makeHeadlessContext(undefined, threadId, "UTC"),
    rootFolderId: DefaultFolderId.INCOGNITO,
    streamRunId,
    incognitoThreadTitle: "Existing incognito title",
  };
  const input = renameEndpoints.PATCH.requestSchema.parse({
    description: "New preview",
  });
  const result = await ThreadRenameRepository.renameThread(
    input,
    user,
    defaultLocale,
    logger,
    toolExecutionContext,
    Platform.AI,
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

it("shows a rename to the same run's prompt refresh only", async () => {
  const threadId = crypto.randomUUID();
  const streamRunId = crypto.randomUUID();
  const input = renameEndpoints.PATCH.requestSchema.parse({
    title: "Renamed this turn",
    description: "Fresh preview",
  });
  const result = await ThreadRenameRepository.renameThread(
    input,
    user,
    defaultLocale,
    logger,
    {
      ...makeHeadlessContext(undefined, threadId, "UTC"),
      rootFolderId: DefaultFolderId.INCOGNITO,
      streamRunId,
    },
    Platform.AI,
  );
  expect(result.success).toBe(true);

  const sameRun = await buildPrompt({
    threadId,
    streamRunId,
    incognitoThreadTitle: null,
  });
  expect(sameRun).toContain('Current title "Renamed this turn"');

  // The next turn reads only what the browser sends: on another node, or
  // after the user renamed it in the browser, a remembered title is stale.
  const nextRun = await buildPrompt({
    threadId,
    streamRunId: crypto.randomUUID(),
    incognitoThreadTitle: "Renamed by the user",
  });
  expect(nextRun).toContain('Current title "Renamed by the user"');
});

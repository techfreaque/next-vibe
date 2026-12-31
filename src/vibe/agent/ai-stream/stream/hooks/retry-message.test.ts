import { expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as store from "next-vibe/unified-ui/hooks/store";

import { ChatMessageRole } from "../../../chat/enum";
import { ChatModelId } from "../../models-definitions";
import * as shared from "./shared";

const sent: File[][] = [];
void mock.module("./shared", () => ({
  ...shared,
  createAndSendUserMessage: (params: { attachments?: File[] }): Promise<void> => {
    sent.push(params.attachments ?? []);
    return Promise.resolve();
  },
}));

it("sends the picture again when an error's button retries the turn", async () => {
  const { retryMessage } = await import("./retry-message");
  const threadId = "5b1f7c1e-7a51-4b8b-9d8e-0c6f1f0f0a01";
  const messageId = "5b1f7c1e-7a51-4b8b-9d8e-0c6f1f0f0a02";
  store.apiClient.getEndpointData = mock(() => ({
    success: true,
    data: {
      messages: [
        {
          id: messageId,
          threadId,
          role: ChatMessageRole.USER,
          content: "Make the sky orange.",
          parentId: null,
          metadata: {
            attachments: [
              { id: "a", filename: "sky.png", mimeType: "image/png", size: 3, url: "", data: btoa("sky") },
            ],
          },
        },
      ],
    },
  })) as never;
  const deps = {
    logger: createEndpointLogger(false, "en-GLOBAL"),
    startStream: mock(),
    currentRootFolderId: DefaultFolderId.INCOGNITO,
    currentSubFolderId: null,
    activeThreadId: threadId,
    user: { isPublic: true as const, leadId: "lead", roles: [UserPermissionRole.PUBLIC] },
    settings: { selectedModel: ChatModelId.KIMI_K3, selectedSkill: "thea", ttsAutoplay: false },
    favoriteConfig: null,
    locale: "en-GLOBAL" as const,
  };
  await retryMessage(messageId, undefined, deps);
  // The retry editor passes its own list: a picture taken out there stays out.
  await retryMessage(messageId, [], deps);
  expect(sent.map((files) => files.map(({ name }) => name))).toEqual([["sky.png"], []]);
});

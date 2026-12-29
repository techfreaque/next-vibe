import "server-only";

import { expect, it, spyOn } from "bun:test";

import { scopedTranslation as creditsScopedTranslation } from "@/credits/i18n";
import {
  DefaultFolderId,
  rootlessToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { createMessagesEmitter } from "../../../../chat/threads/[threadId]/messages/emitter";
import { ChatModelId } from "../../../models-definitions";
import { MessageDbWriter } from "../message-db-writer";
import type { MessageVariant } from "../../model-choice/modality-resolver";
import { rememberBridgedVariants } from "./media";

// The browser replaces a message's variants with the event's list, and an
// incognito message lives only there: every event has to carry all of them.
it("sends every description of a message, earlier ones included", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const threadId = crypto.randomUUID();
  const writer = new MessageDbWriter(
    true,
    logger,
    creditsScopedTranslation.scopedT(defaultLocale).t,
    defaultLocale,
    createMessagesEmitter(
      logger,
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      { threadId, rootFolderId: DefaultFolderId.INCOGNITO },
    ),
    () => undefined,
    rootlessToolExecutionContext(),
  );
  const emit = spyOn(writer.deps, "wsEmit").mockReturnValue({
    delivered: true,
    relayed: false,
    dropped: false,
  });
  const variant = (attachmentId: string): MessageVariant => ({
    modality: "text",
    content: `about ${attachmentId}`,
    modelId: ChatModelId.DEEPSEEK_V4_1_FLASH,
    createdAt: "2026-12-26T00:00:00.000Z",
    bridgeType: "vision",
    attachmentId,
  });
  const messageId = crypto.randomUUID();
  rememberBridgedVariants(writer, messageId, [variant("a")]);
  for (const attachmentId of ["b", "c"]) {
    await writer.emitGapFillCompleted({
      messageId,
      bridgeType: "vision",
      modality: "image",
      variant: variant(attachmentId),
    });
  }
  expect(emit).toHaveBeenLastCalledWith(
    "gap-fill-completed",
    expect.objectContaining({
      responseData: {
        messages: [
          {
            id: messageId,
            metadata: {
              variants: [variant("a"), variant("b"), variant("c")],
              gapFillStatus: null,
            },
          },
        ],
      },
    }),
  );
});

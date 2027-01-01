import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { EndpointErrorTypes, Methods } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";

import { scopedTranslation } from "./i18n";
import { moveInlineAttachmentFields } from "./widget";

const failure = { title: "title", description: "failed" } as const;

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "chat", "storage", "move-inline-attachments"],
  aliases: ["move-inline-attachments"],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "tasksCron",
  icon: "paperclip",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.AI_ASKS_FIRST],
  timeoutMs: 0,
  fields: moveInlineAttachmentFields,
  errorTypes: {
    [EndpointErrorTypes.UNAUTHORIZED]: failure,
    [EndpointErrorTypes.FORBIDDEN]: failure,
    [EndpointErrorTypes.SERVER_ERROR]: failure,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failure,
    [EndpointErrorTypes.VALIDATION_FAILED]: failure,
    [EndpointErrorTypes.NOT_FOUND]: failure,
    [EndpointErrorTypes.CONFLICT]: failure,
    [EndpointErrorTypes.NETWORK_ERROR]: failure,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failure,
  },
  successTypes: { title: "title", description: "complete" },
  examples: {
    requests: { default: { dryRun: true, scanLimit: 500 } },
    responses: {
      default: {
        preview: true,
        scanned: 500,
        matched: 4,
        encodedBytes: 524288,
        files: 4,
        fileBytes: 393216,
        undecodable: 0,
        wrongType: 0,
        changedMeanwhile: 0,
        failed: 0,
        moved: 0,
        walBytes: null,
        stopped: null,
        nextCursor: "00000000-0000-4000-8000-000000000001",
      },
    },
  },
});

export type MoveInlineAttachmentInput = typeof POST.types.RequestOutput;
export type MoveInlineAttachmentOutput = typeof POST.types.ResponseOutput;
export type MoveStop = NonNullable<MoveInlineAttachmentOutput["stopped"]>;

const definitions = { POST };
export default definitions;

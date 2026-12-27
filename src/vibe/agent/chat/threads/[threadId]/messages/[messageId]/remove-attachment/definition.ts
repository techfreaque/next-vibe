import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  backButton,
  requestField,
  requestUrlPathParamsField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AttachmentRemovalReason,
  AttachmentRemovalReasonDB,
  AttachmentRemovalReasonOptions,
  removedAttachmentSchema,
} from "../../attachment-moderation";
import { scopedTranslation } from "../../i18n";

const RemoveAttachmentWidget = lazyWidget(() => import("./widget"));

const exampleMessagePath = {
  threadId: "550e8400-e29b-41d4-a716-446655440000",
  messageId: "660e8400-e29b-41d4-a716-446655440000",
};

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: [
    "vibe",
    "agent",
    "chat",
    "threads",
    "[threadId]",
    "messages",
    "[messageId]",
    "remove-attachment",
  ],
  aliases: ["remove-attachment"] as const,
  allowedRoles: [UserRole.CUSTOMER, UserRole.ADMIN] as const,
  title: "attachmentModeration.title",
  titleShort: "attachmentModeration.title",
  description: "attachmentModeration.description",
  icon: "image",
  category: "ai",
  subCategory: "messagesModerating",
  tags: ["tags.messages"],
  requiresConfirmation: true,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "attachmentModeration.forbidden",
      description: "attachmentModeration.forbidden",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "attachmentModeration.forbidden",
      description: "attachmentModeration.forbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "attachmentModeration.notFound",
      description: "attachmentModeration.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "attachmentModeration.failed",
      description: "attachmentModeration.failed",
    },
  },
  options: {
    mutationOptions: {
      onSuccess: async ({ responseData, pathParams, logger }) => {
        const { updateCachedAttachmentRemovals } =
          await import("../../hooks/attachment-removals");
        updateCachedAttachmentRemovals(
          pathParams.threadId,
          pathParams.messageId,
          responseData.removedAttachments,
          logger,
        );
      },
    },
  },
  fields: customWidgetObject({
    render: RemoveAttachmentWidget,
    usage: { request: "data&urlPathParams", response: true } as const,
    children: {
      threadId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "get.threadId.label",
        schema: z.uuid(),
      }),
      messageId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "attachmentModeration.messageId",
        schema: z.uuid(),
      }),
      attachmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "attachmentModeration.attachment",
        description: "attachmentModeration.all",
        schema: z.string().trim().min(1).optional(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "attachmentModeration.reason",
        options: AttachmentRemovalReasonOptions,
        schema: z.enum(AttachmentRemovalReasonDB),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "attachmentModeration.note",
        schema: z.string().trim().max(500).optional(),
      }),
      removedAttachments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "attachmentModeration.success",
        schema: z.array(removedAttachmentSchema),
      }),
      summary: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "attachmentModeration.reason",
        schema: z.string(),
      }),
      backButton: backButton(scopedTranslation, { usage: { request: "data" } }),
      submitButton: submitButton(scopedTranslation, {
        label: "attachmentModeration.submit",
        loadingText: "attachmentModeration.submitting",
        variant: "primary",
        usage: { request: "data" },
      }),
    },
  }),
  successTypes: {
    title: "attachmentModeration.success",
    description: "attachmentModeration.successDescription",
  },
  examples: {
    urlPathParams: {
      default: exampleMessagePath,
      one: exampleMessagePath,
    },
    requests: {
      default: { reason: AttachmentRemovalReason.PRIVACY },
      one: {
        attachmentId: "770e8400-e29b-41d4-a716-446655440000",
        reason: AttachmentRemovalReason.PRIVACY,
      },
    },
    responses: {
      default: {
        removedAttachments: [
          {
            id: "770e8400-e29b-41d4-a716-446655440000",
            kind: "image",
            removedAt: "2026-01-15T10:00:00.000Z",
            removedBy: "moderator",
            reason: AttachmentRemovalReason.PRIVACY,
          },
        ],
        summary: "[image removed by moderators: Privacy]",
      },
    },
  },
});

export default { POST };

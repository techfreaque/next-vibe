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

import { scopedTranslation } from "../../i18n";

const RestoreMessageWidget = lazyWidget(() => import("./widget"));

const failed = {
  title: "messageRestore.failed",
  description: "messageRestore.failed",
} as const;

const forbidden = {
  title: "attachmentModeration.forbidden",
  description: "attachmentModeration.forbidden",
} as const;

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
    "restore",
  ],
  aliases: ["restore-message"] as const,
  allowedRoles: [UserRole.ADMIN, UserRole.SKILL_OFF] as const,
  title: "messageRestore.title",
  titleShort: "messageRestore.title",
  description: "messageRestore.description",
  icon: "history",
  category: "ai",
  subCategory: "messagesModerating",
  tags: ["tags.messages"],
  requiresConfirmation: true,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: failed,
    [EndpointErrorTypes.NETWORK_ERROR]: failed,
    [EndpointErrorTypes.UNAUTHORIZED]: forbidden,
    [EndpointErrorTypes.FORBIDDEN]: forbidden,
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "attachmentModeration.notFound",
      description: "attachmentModeration.notFound",
    },
    [EndpointErrorTypes.SERVER_ERROR]: failed,
    [EndpointErrorTypes.UNKNOWN_ERROR]: failed,
    [EndpointErrorTypes.UNSAVED_CHANGES]: failed,
    [EndpointErrorTypes.CONFLICT]: {
      title: "messageRestore.conflict",
      description: "messageRestore.conflict",
    },
  },
  fields: customWidgetObject({
    render: RestoreMessageWidget,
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
      authorId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messageRestore.authorId",
        schema: z.uuid(),
      }),
      authorName: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "messageRestore.authorName",
        schema: z.string().min(1).max(255),
      }),
      createdAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "messageRestore.createdAt",
        schema: z.iso.datetime({ offset: true }),
      }),
      parentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messageRestore.parentId",
        schema: z.uuid().optional(),
      }),
      childId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messageRestore.childId",
        schema: z.uuid(),
      }),
      attachmentId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "messageRestore.attachmentId",
        schema: z.uuid().optional(),
      }),
      content: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "post.content.label",
        schema: z.string().max(100_000),
      }),
      auditReference: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "messageRestore.auditReference",
        schema: z.string().trim().min(1).max(120),
      }),
      restoredId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "messageRestore.success",
        schema: z.uuid(),
      }),
      backButton: backButton(scopedTranslation, { usage: { request: "data" } }),
      submitButton: submitButton(scopedTranslation, {
        label: "messageRestore.title",
        loadingText: "attachmentModeration.submitting",
        variant: "primary",
        usage: { request: "data" },
      }),
    },
  }),
  successTypes: {
    title: "messageRestore.success",
    description: "messageRestore.success",
  },
  examples: {
    urlPathParams: {
      default: {
        threadId: "550e8400-e29b-41d4-a716-446655440000",
        messageId: "660e8400-e29b-41d4-a716-446655440000",
      },
    },
    requests: {
      default: {
        authorId: "770e8400-e29b-41d4-a716-446655440000",
        authorName: "Example author",
        createdAt: "2026-01-15T10:00:00Z",
        childId: "880e8400-e29b-41d4-a716-446655440000",
        content: "Thank you for the explanation.",
        auditReference: "Incident record",
      },
    },
    responses: {
      default: { restoredId: "660e8400-e29b-41d4-a716-446655440000" },
    },
  },
});

export default { POST };

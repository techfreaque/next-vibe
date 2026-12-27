import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { compactionChoiceRequestSchema } from "../compaction-notice";
import { scopedTranslation } from "./i18n";

const error = { title: "title", description: "notice.chooseFailed" } satisfies {
  title: "title";
  description: "notice.chooseFailed";
};

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  resendSafe: true,
  path: ["vibe", "agent", "ai-stream", "compaction"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.AI_TOOL_OFF,
    UserRole.MCP_OFF,
  ],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "ai",
  tags: ["tags.chat"],
  icon: "archive",
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: error,
    [EndpointErrorTypes.NETWORK_ERROR]: error,
    [EndpointErrorTypes.UNAUTHORIZED]: error,
    [EndpointErrorTypes.FORBIDDEN]: error,
    [EndpointErrorTypes.NOT_FOUND]: error,
    [EndpointErrorTypes.SERVER_ERROR]: error,
    [EndpointErrorTypes.UNKNOWN_ERROR]: error,
    [EndpointErrorTypes.UNSAVED_CHANGES]: error,
    [EndpointErrorTypes.CONFLICT]: error,
  },
  successTypes: { title: "fields.sent", description: "fields.sent" },
  fields: objectField(scopedTranslation, {
    type: WidgetType.CONTAINER,
    title: "title",
    description: "description",
    layoutType: LayoutType.STACKED,
    usage: { request: "data", response: true },
    children: {
      threadId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.threadId",
        schema: compactionChoiceRequestSchema.shape.threadId,
      }),
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.id",
        schema: compactionChoiceRequestSchema.shape.id,
      }),
      saveState: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.save",
        schema: z.boolean(),
      }),
      sent: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.sent",
        schema: z.boolean(),
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        threadId: "550e8400-e29b-41d4-a716-446655440000",
        id: "550e8400-e29b-41d4-a716-446655440001",
        saveState: true,
      },
    },
    responses: { default: { sent: true } },
  },
});

export default { POST };

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { codingAgentProviderSchema } from "../enum";
import {
  codingAgentErrorTypes,
  codingAgentRoles,
  optionalNameField,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { agentEventTypeSchema } from "./schema";

const FollowWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.FollowWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "agents", "follow"],
  aliases: ["coding-agent-follow"],
  title: "codingAgent.follow.title",
  titleShort: "codingAgent.follow.title",
  description: "codingAgent.follow.description",
  category: "ai",
  subCategory: "Tools",
  tags: ["codingAgent.tags.tasks"],
  icon: "activity",
  allowedRoles: codingAgentRoles,
  cli: { firstCliArgKey: "name" },
  fields: customWidgetObject({
    render: FollowWidget,
    usage: { request: "data", response: true },
    children: {
      name: optionalNameField,
      all: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "codingAgent.follow.all",
        schema: z.boolean().optional(),
      }),
      since: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "codingAgent.follow.since",
        description: "codingAgent.follow.sinceDescription",
        schema: z.number().int().nonnegative().optional(),
      }),
      poll: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "codingAgent.follow.poll",
        description: "codingAgent.follow.pollDescription",
        schema: z.boolean().optional(),
      }),
      events: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        label: "codingAgent.follow.events",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            cursor: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.follow.cursor",
              schema: z.number(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.run.post.fields.name.label",
              schema: z.string(),
            }),
            provider: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.run.post.fields.provider.label",
              schema: codingAgentProviderSchema,
            }),
            turnId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.follow.turnId",
              schema: z.string(),
            }),
            at: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.follow.at",
              schema: z.string(),
            }),
            type: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.follow.type",
              schema: agentEventTypeSchema,
            }),
            text: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "codingAgent.follow.text",
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
      nextCursor: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.follow.nextCursor",
        schema: z.number(),
      }),
      hasMore: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "codingAgent.follow.more",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: codingAgentErrorTypes,
  successTypes: {
    title: "codingAgent.follow.events",
    description: "codingAgent.follow.sinceDescription",
  },
  examples: {
    requests: {
      default: { all: true, since: 0, poll: true },
      named: { name: "fix-login", since: 20 },
    },
    responses: { default: { events: [], nextCursor: 20, hasMore: false } },
  },
});

export type FollowRequest = typeof POST.types.RequestOutput;
export type FollowResponse = typeof POST.types.ResponseOutput;
export default { POST };

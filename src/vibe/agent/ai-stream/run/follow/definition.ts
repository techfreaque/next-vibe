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

import { AGENT_FOLLOW_ALIAS } from "../constants";
import { agentEventTypeSchema } from "../enum";
import { agentErrorTypes, agentRoles, optionalAgentField } from "../fields";
import { scopedTranslation } from "../i18n";
import { followBeforeSchema, followCursorSchema } from "./cursor";

const FollowWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.FollowWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "run", "follow"],
  aliases: [AGENT_FOLLOW_ALIAS, "coding-agent-follow"],
  title: "follow.title",
  titleShort: "follow.title",
  description: "follow.description",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.tasks" as const],
  icon: "activity",
  allowedRoles: agentRoles,
  // The CLI follows until it is closed.
  timeoutMs: 0,
  cli: { firstCliArgKey: "name" },
  fields: customWidgetObject({
    render: FollowWidget,
    usage: { request: "data", response: true },
    children: {
      name: optionalAgentField,
      since: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "follow.since",
        description: "follow.sinceDescription",
        schema: followCursorSchema.optional(),
      }),
      before: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "follow.before",
        description: "follow.beforeDescription",
        schema: followBeforeSchema.optional(),
      }),
      poll: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "follow.poll",
        description: "follow.pollDescription",
        schema: z.boolean().optional(),
      }),
      events: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        label: "follow.events",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            cursor: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "follow.cursor",
              schema: z.string(),
            }),
            name: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.name.label",
              schema: z.string(),
            }),
            title: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.title",
              schema: z.string(),
            }),
            threadId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.threadId",
              schema: z.string(),
            }),
            at: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "follow.at",
              schema: z.string(),
            }),
            type: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "follow.type",
              schema: agentEventTypeSchema,
            }),
            text: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "follow.text",
              schema: z.string().nullable(),
            }),
          },
        }),
      }),
      nextCursor: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "follow.nextCursor",
        schema: z.string(),
      }),
      earlierCursor: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "follow.earlierCursor",
        schema: z.string().optional(),
      }),
      hasMore: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "follow.more",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: agentErrorTypes,
  successTypes: {
    title: "follow.events",
    description: "follow.sinceDescription",
  },
  examples: {
    requests: {
      default: { since: "0", poll: true },
      named: { name: "fix-login" },
      newest: { before: "end" },
    },
    responses: { default: { events: [], nextCursor: "0", hasMore: false } },
  },
});

export type AgentFollowRequest = typeof POST.types.RequestOutput;
export type AgentFollowResponse = typeof POST.types.ResponseOutput;
export default { POST } as const;

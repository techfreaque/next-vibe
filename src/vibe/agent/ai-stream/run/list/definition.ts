import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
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

import { ChatModelId } from "../../models";
import { AGENT_LIST_ALIAS } from "../constants";
import { agentStatusSchema } from "../enum";
import { agentErrorTypes, agentRoles, optionalAgentField } from "../fields";
import { scopedTranslation } from "../i18n";

const ListWidget = lazyWidget(() =>
  import("./widget").then((module) => ({ default: module.ListWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "run", "list"],
  aliases: [AGENT_LIST_ALIAS, "agent-status", "coding-agent-list"],
  title: "list.title",
  titleShort: "list.titleShort",
  description: "list.description",
  category: "ai",
  subCategory: "Inference",
  tags: ["tags.tasks" as const],
  icon: "list",
  allowedRoles: agentRoles,
  cli: { firstCliArgKey: "name" },
  fields: customWidgetObject({
    render: ListWidget,
    usage: { request: "data", response: true },
    children: {
      name: optionalAgentField,
      lines: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "list.fields.lines.label",
        description: "list.fields.lines.description",
        schema: z.coerce.number().int().nonnegative().optional(),
      }),
      agents: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        label: "list.fields.agents.label",
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          layoutType: LayoutType.STACKED,
          usage: { response: true },
          children: {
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
            model: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.model",
              schema: z.enum(ChatModelId).nullable(),
            }),
            status: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.status",
              schema: agentStatusSchema,
            }),
            threadId: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.threadId",
              schema: z.string(),
            }),
            cwd: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "agent.cwd",
              schema: z.string().optional(),
            }),
            startedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.fields.startedAt.label",
              schema: z.string().optional(),
            }),
            finishedAt: responseField(scopedTranslation, {
              type: WidgetType.TEXT,
              label: "list.fields.finishedAt.label",
              schema: z.string().optional(),
            }),
          },
        }),
      }),
      tail: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.tail.label",
        schema: z.string().optional(),
      }),
      lastMessage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.lastMessage.label",
        schema: z.string().optional(),
      }),
      lastError: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.fields.lastError.label",
        schema: z.string().optional(),
      }),
    },
  }),
  errorTypes: agentErrorTypes,
  successTypes: {
    title: "list.success.title",
    description: "list.success.description",
  },
  examples: {
    requests: { default: {}, one: { name: "fix-login", lines: 30 } },
    responses: {
      default: { agents: [] },
      one: {
        agents: [
          {
            name: "fix-login",
            title: "Fix the login",
            model: ChatModelId.CLAUDE_HAIKU_4_5,
            status: "running",
            threadId: "019e0000-0000-7000-8000-000000000000",
          },
        ],
        tail: "Checking the login tests.",
      },
    },
  },
});

export type AgentListRequest = typeof POST.types.RequestOutput;
export type AgentListResponse = typeof POST.types.ResponseOutput;
export default { POST } as const;

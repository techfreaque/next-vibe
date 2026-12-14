import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  EndpointErrorTypes,
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { BACKGROUND_AGENT_JOB } from "next-vibe/tasks/background-agent/constants";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { ChatModelId } from "../../models";
import { scopedTranslation } from "./i18n";

const BackgroundAgentSetupWidget = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.BackgroundAgentSetupWidget,
  })),
);

const title = z.string().trim().min(1).max(100);
const backgroundAgentSetup = z.discriminatedUnion("action", [
  z.strictObject({
    action: z.literal("main"),
    threadId: z.uuid().optional(),
    title,
    model: z.enum(ChatModelId),
    skill: z.string().trim().min(1).max(200),
    instructions: z.string().trim().max(16_000).optional(),
  }),
  z.strictObject({
    action: z.literal("schedule"),
    threadId: z.uuid(),
    scheduleId: z.uuid().optional(),
    title,
    schedule: z.string().trim().min(1).max(100),
    timezone: z.string().trim().min(1).max(100),
    prompt: z.string().trim().min(1).max(16_000),
    enabled: z.boolean().optional().default(false),
  }),
  z.strictObject({
    action: z.literal("job"),
    threadId: z.uuid(),
    executionId: z.uuid(),
    job: z.literal(BACKGROUND_AGENT_JOB),
  }),
]);

const invalid = {
  title: "failure",
  description: "failureDescription",
} as const;
const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["vibe", "agent", "ai-stream", "run", "scheduling"],
  aliases: ["background-agent"],
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "calendar",
  tags: ["title"],
  category: "devTools",
  subCategory: "tasksCron",
  allowedRoles: [UserRole.ADMIN, UserRole.AI_TOOL_OFF],
  cli: { firstCliArgKey: "setup" },
  fields: customWidgetObject({
    render: BackgroundAgentSetupWidget,
    usage: { request: "data", response: true },
    children: {
      setup: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.JSON,
        label: "setup",
        description: "setupDescription",
        schema: backgroundAgentSetup,
      }),
      threadId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "threadId",
        schema: z.uuid(),
      }),
      scheduleId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "scheduleId",
        schema: z.uuid().optional(),
      }),
      executionId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "executionId",
        schema: z.uuid().optional(),
      }),
    },
  }),
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: invalid,
    [EndpointErrorTypes.NETWORK_ERROR]: invalid,
    [EndpointErrorTypes.UNAUTHORIZED]: invalid,
    [EndpointErrorTypes.FORBIDDEN]: invalid,
    [EndpointErrorTypes.NOT_FOUND]: invalid,
    [EndpointErrorTypes.SERVER_ERROR]: invalid,
    [EndpointErrorTypes.UNKNOWN_ERROR]: invalid,
    [EndpointErrorTypes.UNSAVED_CHANGES]: invalid,
    [EndpointErrorTypes.CONFLICT]: invalid,
  },
  successTypes: { title: "saved", description: "savedDescription" },
  examples: {
    requests: {
      default: {
        setup: {
          action: "main",
          title: "Sample background agent",
          model: ChatModelId.NATIVE_CLAUDE_HAIKU,
          skill: "default",
        },
      },
      schedule: {
        setup: {
          action: "schedule",
          threadId: "2b941c50-137f-484d-b1ce-d898cf0e1463",
          title: "Sample schedule",
          schedule: "0 9 * * 1",
          timezone: "Europe/Vienna",
          prompt: "Summarize the synthetic notes.",
          enabled: false,
        },
      },
      job: {
        setup: {
          action: "job",
          threadId: "2b941c50-137f-484d-b1ce-d898cf0e1463",
          executionId: "29e361c1-a957-4a2d-9e66-330f2284c184",
          job: BACKGROUND_AGENT_JOB,
        },
      },
    },
    responses: {
      default: { threadId: "2b941c50-137f-484d-b1ce-d898cf0e1463" },
    },
  },
});

export type BackgroundAgentSetup =
  (typeof POST)["types"]["RequestOutput"]["setup"];
export default { POST };

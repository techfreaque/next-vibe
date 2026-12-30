/**
 * Is ChatGPT, Claude, Gemini or Grok down? The state each maker reports on its
 * own status page, the last days, and a model that answers here meanwhile.
 * Open to everyone. Never shows routes, prices, error texts, account holds or
 * how much we send to whom.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AI_STATUS_ALIAS,
  componentStateSchema,
  statusErrorTypes,
  statusReadRoles,
} from "../definition-shared";
import { ComponentState } from "../enum";
import { scopedTranslation } from "../i18n";
import { AI_SERVICE_IDS } from "./services";

const AiStatusWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AiStatusWidget })),
);

const incidentSchema = z.object({
  title: z.string(),
  url: z.string(),
  startedAt: z.string().nullable(),
  updatedAt: z.string(),
  resolvedAt: z.string().nullable(),
  outage: z.boolean(),
  latest: z.string(),
  parts: z.array(z.string()),
});

const rowSchema = z.object({
  id: z.enum(AI_SERVICE_IDS),
  name: z.string(),
  maker: z.string(),
  state: componentStateSchema,
  since: z.string().nullable(),
  statusUrl: z.string(),
  readAt: z.string().nullable(),
  incidents: z.array(incidentSchema),
  days: z.array(z.object({ date: z.string(), state: componentStateSchema })),
  answeredWithinHours: z.union([z.literal(1), z.literal(24)]).nullable(),
  alternative: z
    .object({
      id: z.string(),
      slug: z.string(),
      name: z.string(),
      maker: z.string(),
      sameMaker: z.boolean(),
      answeredWithinHours: z.union([z.literal(1), z.literal(24)]),
      /** The free credits of a visitor without an account pay for a message. */
      freeToTry: z.boolean(),
    })
    .nullable(),
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["status", "ai"],
  aliases: [AI_STATUS_ALIAS, "is-chatgpt-down"],
  allowedRoles: statusReadRoles,
  title: "ai.title" as const,
  titleShort: "ai.titleShort" as const,
  description: "ai.description" as const,
  category: "devTools",
  subCategory: "serverManagement",
  icon: "activity" as const,
  tags: ["tags.status" as const],
  ui: { kind: "report", job: "operations", scope: "platform" },
  options: {
    queryOptions: { staleTime: 60_000, refetchInterval: 60_000 },
  },
  fields: customWidgetObject({
    render: AiStatusWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      service: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "ai.service" as const,
        description: "ai.serviceHint" as const,
        options: AI_SERVICE_IDS.map((id) => ({
          value: id,
          label: `ai.names.${id}` as const,
        })),
        schema: z.enum(AI_SERVICE_IDS).optional(),
      }),
      selected: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ai.service" as const,
        schema: z.enum(AI_SERVICE_IDS).nullable(),
      }),
      services: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "ai.title" as const,
        schema: z.array(rowSchema),
      }),
    },
  }),
  errorTypes: statusErrorTypes,
  successTypes: {
    title: "get.success" as const,
    description: "ai.description" as const,
  },
  examples: {
    requests: { default: { service: "chatgpt" } },
    responses: {
      default: {
        selected: "chatgpt",
        services: [
          {
            id: "chatgpt",
            name: "ChatGPT",
            maker: "OpenAI",
            state: ComponentState.DEGRADED,
            since: "2026-12-18T16:21:52.000Z",
            statusUrl: "https://status.openai.com/",
            readAt: "2026-12-18T16:30:00.000Z",
            incidents: [
              {
                title: "Elevated errors with ChatGPT conversations",
                url: "https://status.openai.com/incidents/example",
                startedAt: "2026-12-18T16:21:52.000Z",
                updatedAt: "2026-12-18T16:25:00.000Z",
                resolvedAt: null,
                outage: false,
                latest: "We are investigating.",
                parts: ["Conversations"],
              },
            ],
            days: [{ date: "2026-12-18", state: ComponentState.DEGRADED }],
            answeredWithinHours: 1,
            alternative: {
              id: "example-model",
              slug: "example-model",
              name: "Example Model",
              maker: "Example Lab",
              sameMaker: false,
              answeredWithinHours: 1,
              freeToTry: true,
            },
          },
        ],
      },
    },
  },
});

export type AiStatusRequest = typeof GET.types.RequestOutput;
export type AiStatusResponse = typeof GET.types.ResponseOutput;
export type AiStatusRow = AiStatusResponse["services"][number];

export default { GET };

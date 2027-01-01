import { dateSchema } from "next-vibe/core/definition/common.schema";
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
  requestField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  AlertCaseEvent,
  AlertCaseEventDB,
  AlertCaseState,
  AlertCaseStateDB,
  AlertCaseStateOptions,
  AlertKind,
  AlertKindDB,
  AlertKindOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";

export const ALERT_CASES_ALIAS = "alert-cases" as const;
const ALERT_CASE_CLOSE_ALIAS = "alert-case-close" as const;

const AlertCasesWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AlertCasesWidget })),
);

const AlertCaseCloseWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.AlertCaseCloseWidget })),
);

const figureSchema = z.object({
  label: z.string(),
  value: z.string(),
  normal: z.string().optional(),
});

const caseSchema = z.object({
  id: z.uuid(),
  kind: z.enum(AlertKindDB),
  state: z.enum(AlertCaseStateDB),
  openedAt: dateSchema,
  seenAt: dateSchema,
  solvedAt: dateSchema.nullable(),
  subject: z.string(),
  summary: z.string(),
  effects: z.array(figureSchema),
  cause: z.object({
    text: z.string(),
    proof: z.array(z.string()),
    counted: z.boolean().optional(),
  }),
  steps: z
    .array(
      z.object({
        title: z.string(),
        effect: z.string(),
        undo: z.string().optional(),
        command: z.string().optional(),
        link: z.object({ label: z.string(), href: z.string() }).optional(),
        done: z.literal(true).optional(),
      }),
    )
    .max(3),
  ifNothing: z.string(),
  details: z.array(figureSchema),
  history: z.array(
    z.object({
      event: z.enum(AlertCaseEventDB),
      at: dateSchema,
      mailedAt: dateSchema.nullable(),
      note: z.string().nullable(),
    }),
  ),
});

const errorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.validation.title",
    description: "errors.validation.description",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.network.title",
    description: "errors.network.description",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.access.title",
    description: "errors.access.description",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.access.title",
    description: "errors.access.description",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "empty",
    description: "empty",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.server.title",
    description: "errors.server.description",
  },
} as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["messenger", "alert-cases"],
  aliases: [ALERT_CASES_ALIAS],
  title: "title",
  titleShort: "title",
  description: "description",
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "bell",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { scope: "platform" },
  fields: customWidgetObject({
    render: AlertCasesWidget,
    usage: { request: "data", response: true },
    children: {
      state: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.state",
        options: AlertCaseStateOptions,
        includeInCacheKey: true,
        schema: z.enum(AlertCaseStateDB).optional(),
      }),
      kind: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.kind",
        options: AlertKindOptions,
        includeInCacheKey: true,
        schema: z.enum(AlertKindDB).optional(),
      }),
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.id",
        includeInCacheKey: true,
        schema: z.uuid().optional(),
      }),
      limit: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.limit",
        includeInCacheKey: true,
        schema: z.coerce.number().int().min(1).max(100).default(20),
      }),
      cases: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "title",
        schema: z.array(caseSchema),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "title", description: "description" },
  examples: {
    requests: {
      default: { limit: 20 },
      open: { state: AlertCaseState.OPEN, limit: 20 },
    },
    responses: {
      default: { cases: [] },
      open: {
        cases: [
          {
            id: "00000000-0000-4000-8000-000000000001",
            kind: AlertKind.FREE_POOL,
            state: AlertCaseState.OPEN,
            openedAt: "2027-01-01T15:10:00.000Z",
            seenAt: "2027-01-01T15:20:00.000Z",
            solvedAt: null,
            subject: "Free credits run out about 19:40",
            summary: "Free credits run out about 19:40 UTC.",
            effects: [{ label: "People", value: "1,095", normal: "968" }],
            cause: { text: "More people than yesterday.", proof: [] },
            steps: [],
            ifNothing: "Free chat pauses until 00:00 UTC.",
            details: [],
            history: [
              {
                event: AlertCaseEvent.OPENED,
                at: "2027-01-01T15:10:00.000Z",
                mailedAt: "2027-01-01T15:10:02.000Z",
                note: null,
              },
            ],
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["messenger", "alert-cases"],
  aliases: [ALERT_CASE_CLOSE_ALIAS],
  title: "close.title",
  titleShort: "close.title",
  description: "close.description",
  category: "devTools",
  subCategory: "tasksMonitoring",
  icon: "bell",
  tags: ["title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_ASKS_FIRST],
  ui: { kind: "action", scope: "platform" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: AlertCaseCloseWidget,
    usage: { request: "data", response: true },
    children: {
      id: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.id",
        schema: z.uuid(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "close.note",
        placeholder: "close.notePlaceholder",
        schema: z.string().trim().min(3).max(500),
      }),
      submit: submitButton(scopedTranslation, {
        label: "close.submit",
        loadingText: "close.submit",
        usage: { request: "data" },
      }),
      closed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "close.done",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes: {
    ...errorTypes,
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "close.gone",
      description: "close.gone",
    },
  },
  successTypes: { title: "close.done", description: "close.done" },
  examples: {
    requests: {
      default: {
        id: "00000000-0000-4000-8000-000000000001",
        note: "Checked: one real person, keep the payments.",
      },
    },
    responses: { default: { closed: true } },
  },
});

export type AlertCaseCloseRequestOutput = typeof POST.types.RequestOutput;
export type AlertCaseCloseResponseOutput = typeof POST.types.ResponseOutput;
export type AlertCasesRequestOutput = typeof GET.types.RequestOutput;
export type AlertCasesResponseOutput = typeof GET.types.ResponseOutput;
export type AlertCase = AlertCasesResponseOutput["cases"][number];

const definitions = { GET, POST } as const;
export default definitions;

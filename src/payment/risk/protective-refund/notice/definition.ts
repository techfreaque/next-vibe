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
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { z } from "zod";

import {
  NoticeAction,
  NoticeActionDB,
  NoticeActionOptions,
  NoticeProblem,
  NoticeProblemDB,
} from "./enum";
import { scopedTranslation } from "./i18n";

const listWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RefundNoticeListWidget })),
);
const settleWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RefundNoticeSettleWidget })),
);
const path = ["payment", "risk", "protective-refund", "notice"] as const;
const exampleCaseId = "00000000-0000-4000-8000-000000000001";

const errorTypes = {
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.missing",
    description: "errors.missing",
  },
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.noMail",
    description: "errors.noMail",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.conflict",
    description: "errors.conflict",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.failed",
    description: "errors.failed",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.failed",
    description: "errors.failed",
  },
} as const;

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path,
  aliases: ["payment-refund-notices"] as const,
  title: "list.title",
  titleShort: "list.title",
  description: "list.description",
  category: "payments",
  subCategory: "Providers",
  icon: "mail",
  tags: ["list.title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { kind: "collection", job: "get-paid", scope: "platform" },
  fields: customWidgetObject({
    render: listWidget,
    usage: { response: true },
    children: {
      cases: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "list.title",
        schema: z.array(
          z.object({
            caseId: z.uuid(),
            userId: z.uuid(),
            reason: z.enum(NoticeProblemDB),
            since: dateSchema,
          }),
        ),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "list.title", description: "list.description" },
  examples: {
    responses: {
      default: {
        cases: [
          {
            caseId: exampleCaseId,
            userId: "00000000-0000-4000-8000-000000000002",
            reason: NoticeProblem.BOUNCED,
            since: "2026-01-02T10:00:00.000Z",
          },
        ],
      },
    },
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path,
  aliases: ["payment-refund-notice-settle"] as const,
  title: "settle.title",
  titleShort: "settle.title",
  description: "settle.description",
  category: "payments",
  subCategory: "Providers",
  icon: "mail-open",
  tags: ["list.title"],
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE],
  ui: { kind: "action", job: "get-paid", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        await apiClient.refetchEndpointVariants(GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: settleWidget,
    usage: { request: "data", response: true },
    children: {
      caseId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "settle.caseId",
        prefillDisplay: { variant: "card" },
        schema: z.uuid(),
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "settle.action",
        description: "settle.actionHelp",
        options: NoticeActionOptions,
        schema: z.enum(NoticeActionDB),
      }),
      messageId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "settle.messageId",
        description: "settle.messageIdHelp",
        schema: z.string().trim().max(500).optional(),
      }),
      submit: submitButton(scopedTranslation, {
        label: "settle.submit",
        loadingText: "settle.submit",
        usage: { request: "data" },
      }),
      settled: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "settle.done",
        schema: z.boolean(),
      }),
    },
  }),
  errorTypes,
  successTypes: { title: "settle.title", description: "settle.description" },
  examples: {
    requests: {
      default: {
        caseId: exampleCaseId,
        action: NoticeAction.RECORD,
        messageId: "<notice@example.com>",
      },
    },
    responses: { default: { settled: true } },
  },
});

const definitions = { GET, POST };
export default definitions;

export type NoticeListResponse = typeof GET.types.ResponseOutput;
export type NoticeSettleRequest = typeof POST.types.RequestOutput;
export type NoticeSettleResponse = typeof POST.types.ResponseOutput;

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { UserRole } from "next-vibe/identity/roles/enum";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
  submitButton,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import record from "./[id]/definition";
import { noticeErrorTypes } from "./[id]/shared/errors";
import { refreshNotices } from "./[id]/shared/refresh";
import {
  NoticeAction,
  NoticeActionDB,
  NoticeActionOptions,
  NoticeProblem,
  NoticeProblemDB,
  NoticeProblemOptions,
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

const NoticeControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.RefundNoticeControls })),
);

const fields = customWidgetObject({
  render: listWidget,
  usage: { request: "data", response: true },
  children: {
    reason: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "list.reason",
      options: NoticeProblemOptions,
      schema: z.enum(NoticeProblemDB).optional(),
      includeInCacheKey: true,
    }),
    page: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      hidden: true,
      schema: z.coerce.number().int().min(1).optional(),
      includeInCacheKey: true,
    }),
    pageSize: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      hidden: true,
      schema: z.coerce.number().int().min(1).max(100).optional(),
      includeInCacheKey: true,
    }),
    total: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().nonnegative(),
    }),
    currentPage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().min(1),
    }),
    pageSizeApplied: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.number().int().min(1),
    }),
    cases: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          caseId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "settle.caseId",
            schema: z.uuid(),
          }),
          reason: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "list.reason",
            options: NoticeProblemOptions,
            schema: z.enum(NoticeProblemDB),
          }),
          since: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "list.since",
            fieldType: FieldDataType.DATE,
            schema: z.iso.datetime(),
          }),
        },
      }),
    }),
  },
});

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
  ui: {
    kind: "collection",
    job: "get-paid",
    scope: "platform",
    recordOf: "refund-notice",
    view: {
      rows: "cases",
      identity: "caseId",
      title: "caseId",
      columns: ["caseId", "reason", "since"],
      presentation: { priority: ["reason", "since"] },
      filters: ["reason"],
      paging: {
        kind: "page",
        page: "page",
        pageSize: "pageSize",
        total: "total",
        appliedPage: "currentPage",
        appliedPageSize: "pageSizeApplied",
      },
      group: { field: "reason", filter: "reason" },
      open: resourceViewRef(fields, "cases", record.GET, {
        urlPathParams: { id: "caseId" },
      }),
      controls: NoticeControls,
      empty: { title: "list.empty" },
      create: false,
    },
  },
  options: { formOptions: { autoSubmit: true, persistForm: false } },
  fields,
  errorTypes: noticeErrorTypes,
  successTypes: { title: "list.title", description: "list.description" },
  examples: {
    requests: { default: {} },
    responses: {
      default: {
        total: 1,
        currentPage: 1,
        pageSizeApplied: 20,
        cases: [
          {
            caseId: exampleCaseId,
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
  allowedRoles: [UserRole.ADMIN, UserRole.MCP_VISIBLE, UserRole.AI_TOOL_OFF],
  ui: { kind: "action", job: "get-paid", scope: "platform" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: ({ logger }) => refreshNotices(logger),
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
  errorTypes: noticeErrorTypes,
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

export type NoticeListRequest = typeof GET.types.RequestOutput;
export type NoticeListResponse = typeof GET.types.ResponseOutput;
export type NoticeSettleRequest = typeof POST.types.RequestOutput;
export type NoticeSettleResponse = typeof POST.types.ResponseOutput;

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { collectionSummaryFields } from "next-vibe/dataflow/dashboard/fields";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  INSTALMENT_CADENCES,
  INSTALMENT_PLAN_ACTIONS,
  INSTALMENT_PLAN_STATUSES,
} from "../enum";
import { scopedTranslation } from "../i18n";
import plan from "./[id]/definition";
import {
  allowedRoles,
  errorTypes,
  INSTALMENT_LIST_LIMIT,
  instalmentItemSchema,
  instalmentPlanViewSchema,
  instalmentStatusOptions,
} from "./[id]/shared/fields";
import { refreshInstalments } from "./[id]/shared/refresh";

const InstalmentPlansGetWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InstalmentPlansGetWidget,
  })),
);

const InstalmentPlansPostWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({
    default: m.InstalmentPlansPostWidget,
  })),
);

const instalmentSummarySchema = z.object({
  activeCount: z.number().int().nonnegative(),
  completedCount: z.number().int().nonnegative(),
  defaultedCount: z.number().int().nonnegative(),
  overdueInstalmentsCount: z.number().int().nonnegative(),
});

const InstalmentControlsLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.InstalmentControls })),
);

const fields = customWidgetObject({
  render: InstalmentPlansGetWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...collectionSummaryFields(scopedTranslation, "fields.summary"),
    companyId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.companyId" as const,
      includeInCacheKey: true,
      schema: z.uuid(),
      listEndpoint: async () =>
        (await import("@/companies/list/definition")).default.GET,
      labelField: "name",
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: instalmentStatusOptions,
      schema: z.enum(INSTALMENT_PLAN_STATUSES).optional(),
    }),
    invoiceId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.ENTITY_PICKER,
      label: "fields.invoiceId" as const,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
      listEndpoint: async () =>
        (await import("@/payment/invoice/list/definition")).default.GET,
      labelField: "invoiceNumber",
    }),
    asOfDate: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.DATE,
      label: "fields.asOfDate" as const,
      includeInCacheKey: true,
      schema: z.iso.date().optional(),
    }),
    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId" as const,
      schema: z.uuid(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.canManage" as const,
      schema: z.boolean(),
    }),
    evaluatedAsOfDate: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.asOfDate" as const,
      schema: z.string(),
    }),
    summary: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.summary" as const,
      schema: instalmentSummarySchema,
    }),
    items: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: {
          asOfDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.iso.date(),
          }),
          id: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.planId",
            schema: instalmentPlanViewSchema.shape.id,
            hidden: true,
          }),
          invoiceId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceId",
            schema: instalmentPlanViewSchema.shape.invoiceId,
            hidden: true,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency",
            schema: instalmentPlanViewSchema.shape.currency,
            hidden: true,
          }),
          planNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.planId",
            schema: instalmentPlanViewSchema.shape.planNumber,
          }),
          invoiceNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.invoiceId",
            schema: instalmentPlanViewSchema.shape.invoiceNumber,
          }),
          totalAgreedAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.totalAgreedAmount",
            schema: instalmentPlanViewSchema.shape.totalAgreedAmount,
          }),
          totalPaidAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.paidAmount",
            schema: instalmentPlanViewSchema.shape.totalPaidAmount,
          }),
          totalRemainingAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.amount",
            schema: instalmentPlanViewSchema.shape.totalRemainingAmount,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status",
            options: instalmentStatusOptions,
            schema: instalmentPlanViewSchema.shape.status,
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "credit-control", "instalments"],
  aliases: ["credit-control-instalments"],
  title: "instalments.title" as const,
  titleShort: "instalments.titleShort" as const,
  description: "instalments.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "calendar" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.instalments" as const,
  ],
  allowedRoles,
  ui: {
    kind: "collection",
    scope: "company",
    recordOf: "instalment-plan",
    view: {
      rows: "items",
      identity: "id",
      title: "planNumber",
      columns: [
        "planNumber",
        "invoiceNumber",
        "status",
        "totalAgreedAmount",
        "totalPaidAmount",
        "totalRemainingAmount",
      ],
      presentation: {
        reference: "invoiceNumber",
        priority: ["totalRemainingAmount", "status"],
      },
      filters: ["status", "invoiceId", "asOfDate"],
      paging: { kind: "complete", max: INSTALMENT_LIST_LIMIT },
      company: { request: "companyId", response: "selectedCompanyId" },
      money: [
        { field: "totalAgreedAmount", currency: "currency" },
        { field: "totalPaidAmount", currency: "currency" },
        { field: "totalRemainingAmount", currency: "currency" },
      ],
      open: resourceViewRef(fields, "items", plan.GET, {
        urlPathParams: { id: "id" },
        data: { asOfDate: "asOfDate" },
      }),
      empty: { title: "instalments.empty" },
      controls: InstalmentControlsLazy,
      create: false,
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, debounceMs: 250, persistForm: false },
  },
  fields,
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
      },
    },
    responses: {
      default: {
        selectedCompanyId: "00000000-0000-4000-8000-000000000001",
        canManage: true,
        evaluatedAsOfDate: "2026-06-15",
        summary: {
          activeCount: 0,
          completedCount: 0,
          defaultedCount: 0,
          overdueInstalmentsCount: 0,
        },
        items: [],
      },
    },
  },
  successTypes: {
    title: "instalments.loadSuccess" as const,
    description: "instalments.description" as const,
  },
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  options: {
    mutationOptions: { onSuccess: ({ logger }) => refreshInstalments(logger) },
  },
  path: ["payment", "credit-control", "instalments"],
  aliases: ["credit-control-instalments-save"],
  title: "instalments.saveTitle" as const,
  titleShort: "instalments.saveTitleShort" as const,
  description: "instalments.saveDescription" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "save" as const,
  tags: [
    "tags.payment" as const,
    "tags.creditControl" as const,
    "tags.instalments" as const,
  ],
  allowedRoles,
  fields: customWidgetObject({
    render: InstalmentPlansPostWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      action: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.action" as const,
        options: [
          {
            value: "create_plan",
            label: "instalmentActions.create_plan" as const,
          },
          {
            value: "record_payment",
            label: "instalmentActions.record_payment" as const,
          },
          {
            value: "renegotiate_plan",
            label: "instalmentActions.renegotiate_plan" as const,
          },
          {
            value: "mark_defaulted",
            label: "instalmentActions.mark_defaulted" as const,
          },
          {
            value: "cancel_plan",
            label: "instalmentActions.cancel_plan" as const,
          },
        ],
        schema: z.enum(INSTALMENT_PLAN_ACTIONS).default("create_plan"),
      }),
      invoiceId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.invoiceId" as const,
        schema: z.uuid().nullable().optional(),
        listEndpoint: async () =>
          (await import("@/payment/invoice/list/definition")).default.GET,
        labelField: "invoiceNumber",
      }),
      planId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.planId" as const,
        schema: z.uuid().nullable().optional(),
      }),
      totalAgreedAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.totalAgreedAmount" as const,
        schema: z.string().nullable().optional(),
      }),
      instalmentCount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.instalmentCount" as const,
        schema: z.coerce.number().int().min(1).max(60).default(3),
      }),
      firstDueDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.firstDueDate" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      cadence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "fields.cadence" as const,
        options: [
          { value: "MONTHLY", label: "cadence.MONTHLY" as const },
          { value: "BIWEEKLY", label: "cadence.BIWEEKLY" as const },
          { value: "WEEKLY", label: "cadence.WEEKLY" as const },
          { value: "CUSTOM_DAYS", label: "cadence.CUSTOM_DAYS" as const },
        ],
        schema: z.enum(INSTALMENT_CADENCES).default("MONTHLY"),
      }),
      intervalDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.intervalDays" as const,
        schema: z.coerce.number().int().min(1).max(365).default(30),
      }),
      instalmentIndex: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.instalmentIndex" as const,
        schema: z.coerce.number().int().min(1).max(60).nullable().default(null),
      }),
      paymentAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.paymentAmount" as const,
        schema: z.string().nullable().optional(),
      }),
      paidAt: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.paidAt" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      asOfDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.asOfDate" as const,
        schema: z.iso.date().nullable().optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().max(1500).nullable().optional(),
      }),
      saved: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.saved" as const,
        schema: z.boolean(),
      }),
      actionPerformed: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.action" as const,
        schema: z.enum(INSTALMENT_PLAN_ACTIONS),
      }),
      resultPlanId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planId" as const,
        schema: z.uuid(),
      }),
      planNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.planNumber" as const,
        schema: z.string(),
      }),
      planStatus: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.status" as const,
        schema: z.enum(INSTALMENT_PLAN_STATUSES),
      }),
      revision: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.revision" as const,
        schema: z.number().int().positive(),
      }),
      currency: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      agreedTotal: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.totalAgreedAmount" as const,
        schema: z.string(),
      }),
      instalments: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.items" as const,
        schema: z.array(instalmentItemSchema),
      }),
    },
  }),
  errorTypes,
  examples: {
    requests: {
      default: {
        companyId: "00000000-0000-4000-8000-000000000001",
        action: "create_plan",
        invoiceId: "00000000-0000-4000-8000-000000000002",
        totalAgreedAmount: "1000.00",
        instalmentCount: 3,
        firstDueDate: "2026-07-01",
        cadence: "MONTHLY",
        intervalDays: 30,
        instalmentIndex: null,
      },
    },
    responses: {
      default: {
        saved: true,
        actionPerformed: "create_plan",
        resultPlanId: "00000000-0000-4000-8000-000000000003",
        planNumber: "INST-2026-0001",
        planStatus: "ACTIVE",
        revision: 1,
        currency: "EUR",
        agreedTotal: "1000.00",
        instalments: [
          {
            index: 1,
            dueDate: "2026-07-01",
            amount: "333.33",
            status: "PENDING",
            paidAmount: "0.00",
          },
          {
            index: 2,
            dueDate: "2026-08-01",
            amount: "333.33",
            status: "PENDING",
            paidAmount: "0.00",
          },
          {
            index: 3,
            dueDate: "2026-09-01",
            amount: "333.34",
            status: "PENDING",
            paidAmount: "0.00",
          },
        ],
      },
    },
  },
  successTypes: {
    title: "instalments.saveSuccess" as const,
    description: "instalments.saveDescription" as const,
  },
});

export type InstalmentPlansGetRequest = typeof GET.types.RequestOutput;
export type InstalmentPlansGetResponse = typeof GET.types.ResponseOutput;
export type InstalmentPlansPostRequest = typeof POST.types.RequestOutput;
export type InstalmentPlansPostResponse = typeof POST.types.ResponseOutput;

export default { GET, POST };

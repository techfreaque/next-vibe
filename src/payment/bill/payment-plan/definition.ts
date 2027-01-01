/**
 * Payment plan: when each open supplier bill gets paid and how much. The
 * record of a row is the bill itself.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import {
  dashboardFields,
  senseFigureField,
  senseSourceRequestFields,
} from "next-vibe/dataflow/dashboard/fields";
import { dashboardViewSchema } from "next-vibe/dataflow/dashboard/schema";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import billGet from "../[billId]/get/definition";
import {
  PlanDateSource,
  PlanDateSourceOptions,
  PlanStatus,
  PlanStatusDB,
  PlanStatusOptions,
} from "./enum";
import { scopedTranslation } from "./i18n";
import { PAYMENT_PLAN_ALIAS } from "./layout";
import scheduleDefinition from "./schedule/definition";
import {
  EXAMPLE_BILL_ID,
  EXAMPLE_COMPANY_ID,
  paymentPlanErrorTypes,
  paymentPlanRoles,
  planDateSchema,
  planDaySchema,
  planRowSchema,
  planTotalSchema,
} from "./shared/endpoint-basics";

const PaymentPlanWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentPlanWidget })),
);

const PaymentPlanControls = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentPlanControls })),
);

const dashboard = dashboardFields(scopedTranslation, {
  period: "fields.until",
});

const fields = customWidgetObject({
  render: PaymentPlanWidgetLazy,
  usage: { request: "data", response: true },
  children: {
    ...dashboard,
    view: { ...dashboard.view, schema: dashboardViewSchema.optional() },
    ...senseSourceRequestFields(scopedTranslation, {
      range: "fields.until",
      figures: "fields.totals",
    }),
    planTotals: senseFigureField(scopedTranslation, "records", {
      label: "plan.title",
    }),
    planDays: senseFigureField(scopedTranslation, "records", {
      label: "fields.days",
    }),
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
    until: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.until" as const,
      description: "fields.untilHint" as const,
      includeInCacheKey: true,
      schema: planDateSchema.optional(),
    }),
    status: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "fields.status" as const,
      includeInCacheKey: true,
      options: PlanStatusOptions,
      schema: z.enum(PlanStatusDB).optional(),
    }),
    overdue: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.isOverdue" as const,
      description: "fields.isOverdueHint" as const,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    blocked: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "fields.blocked" as const,
      description: "fields.blockedHint" as const,
      includeInCacheKey: true,
      schema: z.boolean().optional(),
    }),
    changedRunId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "fields.batchNumber" as const,
      description: "fields.changedRunHint" as const,
      hidden: true,
      includeInCacheKey: true,
      schema: z.uuid().optional(),
    }),

    scopeCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.uuid(),
    }),
    today: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.string(),
    }),
    untilOut: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.until" as const,
      schema: z.string(),
    }),
    payingIban: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.payingAccount" as const,
      schema: z.string().nullable(),
    }),
    companyCurrency: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.currency" as const,
      schema: z.string(),
    }),
    canManage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      hidden: true,
      schema: z.boolean(),
    }),
    overdueCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isOverdue" as const,
      schema: z.number().int().nonnegative(),
    }),
    heldCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "enums.planStatus.held" as const,
      schema: z.number().int().nonnegative(),
    }),
    blockedCount: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.blocked" as const,
      schema: z.number().int().nonnegative(),
    }),
    totals: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.totals" as const,
      schema: z.array(planTotalSchema),
    }),
    days: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.days" as const,
      schema: z.array(planDaySchema),
    }),
    rows: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: {
          billId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.billId,
          }),
          vendorId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.supplier" as const,
            hidden: true,
            schema: planRowSchema.shape.vendorId,
          }),
          supplierName: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.supplier" as const,
            schema: planRowSchema.shape.supplierName,
          }),
          billNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.billNumber" as const,
            schema: planRowSchema.shape.billNumber,
          }),
          plannedDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.plannedDate" as const,
            fieldType: FieldDataType.DATE,
            schema: planRowSchema.shape.plannedDate,
          }),
          dateSource: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.dateSource" as const,
            options: [...PlanDateSourceOptions],
            schema: planRowSchema.shape.dateSource,
          }),
          dueDate: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.dueDate" as const,
            fieldType: FieldDataType.DATE,
            schema: planRowSchema.shape.dueDate,
          }),
          discountAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "sums.discounts" as const,
            schema: planRowSchema.shape.discountAmount,
          }),
          discountUntil: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "enums.dateSource.discount" as const,
            fieldType: FieldDataType.DATE,
            schema: planRowSchema.shape.discountUntil,
          }),
          openAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.open" as const,
            schema: planRowSchema.shape.openAmount,
          }),
          plannedAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.plannedAmount" as const,
            schema: planRowSchema.shape.plannedAmount,
          }),
          currency: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.currency" as const,
            hidden: true,
            schema: planRowSchema.shape.currency,
          }),
          status: responseField(scopedTranslation, {
            type: WidgetType.BADGE,
            text: "fields.status" as const,
            options: [...PlanStatusOptions],
            schema: planRowSchema.shape.status,
          }),
          overdue: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.overdue,
          }),
          approved: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.approved,
          }),
          holdReason: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.holdReason" as const,
            schema: planRowSchema.shape.holdReason,
          }),
          note: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.note" as const,
            schema: planRowSchema.shape.note,
          }),
          manualAmount: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.manualAmount,
          }),
          batchId: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.batchId,
          }),
          batchNumber: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            label: "fields.batchNumber" as const,
            schema: planRowSchema.shape.batchNumber,
          }),
          iban: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.iban,
          }),
          bic: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.bic,
          }),
          problems: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: planRowSchema.shape.problems,
          }),
          canChange: responseField(scopedTranslation, {
            type: WidgetType.TEXT,
            hidden: true,
            schema: z.boolean(),
          }),
        },
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "bill", "payment-plan"],
  aliases: [PAYMENT_PLAN_ALIAS],
  allowedRoles: paymentPlanRoles,
  title: "plan.title" as const,
  titleShort: "plan.titleShort" as const,
  description: "plan.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "calendar" as const,
  tags: ["tags.bills" as const, "tags.paymentPlan" as const],
  ui: {
    kind: "collection",
    job: "pay-bills",
    scope: "company",
    view: {
      rows: "rows",
      identity: "billId",
      title: "supplierName",
      presentation: {
        reference: "billNumber",
        priority: ["plannedDate", "plannedAmount", "status"],
      },
      columns: [
        "supplierName",
        "billNumber",
        "plannedDate",
        "dateSource",
        "dueDate",
        "plannedAmount",
        "status",
      ],
      money: [
        { field: "openAmount", currency: "currency" },
        { field: "discountAmount", currency: "currency" },
      ],
      sums: [
        { field: "plannedAmount", currency: "currency", selectionOnly: true },
      ],
      filters: ["until", "status", "overdue", "blocked"],
      paging: { kind: "complete", max: 5000 },
      calendar: { basis: "date", field: "plannedDate" },
      company: { request: "companyId" },
      savable: ["status", "overdue", "blocked"],
      presets: [
        {
          id: "planned",
          title: "enums.planStatus.planned",
          request: { status: PlanStatus.PLANNED },
        },
        {
          id: "overdue",
          title: "fields.isOverdue",
          request: { overdue: true },
          count: "overdueCount",
        },
        {
          id: "blocked",
          title: "fields.blocked",
          request: { blocked: true },
          count: "blockedCount",
        },
        {
          id: "held",
          title: "enums.planStatus.held",
          request: { status: PlanStatus.HELD },
          count: "heldCount",
        },
      ],
      create: false,
      empty: { title: "plan.empty", hint: "plan.emptyMessage" },
      controls: PaymentPlanControls,
      open: resourceViewRef(fields, "rows", billGet.GET, {
        urlPathParams: { billId: "billId" },
      }),
      actions: [
        resourceViewRef(
          fields,
          "rows",
          scheduleDefinition.POST,
          { data: { billId: "billId" } },
          {
            openForm: true,
            placement: "button",
            when: { field: "canChange", in: [true] },
          },
        ),
      ],
    },
  },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields,
  errorTypes: paymentPlanErrorTypes,
  successTypes: {
    title: "plan.success" as const,
    description: "plan.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, until: "2026-12-31" },
    },
    responses: {
      default: {
        scopeCompanyId: EXAMPLE_COMPANY_ID,
        today: "2026-12-11",
        untilOut: "2026-12-31",
        payingIban: "DE89370400440532013000",
        companyCurrency: "EUR",
        canManage: true,
        overdueCount: 0,
        heldCount: 0,
        blockedCount: 0,
        totals: [
          {
            currency: "EUR",
            open: "1200.00",
            later: "0.00",
            due: "1176.00",
            blocked: "0.00",
            overdue: "0.00",
            held: "0.00",
            inBatch: "0.00",
            awaitingBank: "0.00",
            discounts: "24.00",
          },
        ],
        days: [
          { date: "2026-12-18", currency: "EUR", amount: "1176.00", bills: 1 },
        ],
        rows: [
          {
            billId: EXAMPLE_BILL_ID,
            billNumber: "INV-2026-118",
            supplierName: "Office Supply s.r.o.",
            vendorId: null,
            approved: true,
            currency: "EUR",
            dueDate: "2027-01-10",
            openAmount: "1200.00",
            plannedAmount: "1176.00",
            plannedDate: "2026-12-18",
            dateSource: PlanDateSource.DISCOUNT,
            discountAmount: "24.00",
            discountUntil: "2026-12-18",
            status: PlanStatus.PLANNED,
            overdue: false,
            holdReason: null,
            note: null,
            manualAmount: false,
            batchId: null,
            batchNumber: null,
            iban: "SK3112000000198742637541",
            bic: null,
            problems: [],
            canChange: true,
          },
        ],
      },
    },
  },
});

export type PaymentPlanRequest = typeof GET.types.RequestOutput;
export type PaymentPlanResponse = typeof GET.types.ResponseOutput;

export default { GET };

/**
 * Payment plan: when each open supplier bill gets paid and how much.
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

import { PlanDateSource, PlanStatus } from "./enum";
import { scopedTranslation } from "./i18n";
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

export const PAYMENT_PLAN_ALIAS = "payment-plan" as const;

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
  ui: { kind: "collection", job: "pay-bills", scope: "company" },
  options: {
    autoFetchRequires: ["companyId"],
    formOptions: { autoSubmit: true, persistForm: false },
    queryOptions: { staleTime: 0 },
  },
  fields: customWidgetObject({
    render: PaymentPlanWidgetLazy,
    usage: { request: "data", response: true },
    children: {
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
      canManage: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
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
      rows: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bills" as const,
        schema: z.array(planRowSchema),
      }),
    },
  }),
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
        today: "2026-12-11",
        untilOut: "2026-12-31",
        canManage: true,
        totals: [
          {
            currency: "EUR",
            due: "1176.00",
            overdue: "0.00",
            held: "0.00",
            inBatch: "0.00",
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
            holdReason: null,
            note: null,
            manualAmount: false,
            batchNumber: null,
            hasIban: true,
          },
        ],
      },
    },
  },
});

export type PaymentPlanRequest = typeof GET.types.RequestOutput;
export type PaymentPlanResponse = typeof GET.types.ResponseOutput;

export default { GET };

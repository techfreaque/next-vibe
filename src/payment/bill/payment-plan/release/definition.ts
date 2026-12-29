/**
 * Turn the plan into a payment run: every approved bill planned up to the
 * pay date, or the chosen bills, go into one payment batch. It then needs a
 * second person's approval before the bank file can be exported.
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

import { scopedTranslation } from "../i18n";
import { PLAN_BLOCKERS } from "../shared/blockers";
import {
  EXAMPLE_BATCH_ID,
  EXAMPLE_COMPANY_ID,
  paymentPlanErrorTypes,
  paymentPlanRoles,
  planDateSchema,
} from "../shared/endpoint-basics";

const PaymentPlanReleaseWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentPlanReleaseWidget })),
);

const skippedBillSchema = z.object({
  billId: z.uuid(),
  billNumber: z.string().nullable(),
  supplierName: z.string(),
  reason: z.enum(PLAN_BLOCKERS),
});

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-plan", "release"],
  aliases: ["payment-plan-release"],
  allowedRoles: paymentPlanRoles,
  title: "release.title" as const,
  titleShort: "release.titleShort" as const,
  description: "release.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "send" as const,
  tags: ["tags.bills" as const, "tags.paymentPlan" as const],
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, planDef, batchesDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
          import("../../payment-batch/list/definition"),
        ]);
        await Promise.all([
          apiClient.refetchEndpointVariants(planDef.default.GET, logger),
          apiClient.refetchEndpointVariants(batchesDef.default.GET, logger),
        ]);
      },
    },
  },
  fields: customWidgetObject({
    render: PaymentPlanReleaseWidgetLazy,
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
      payDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.payDate" as const,
        description: "fields.payDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: planDateSchema,
      }),
      currency: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.CURRENCY_SELECT,
        label: "fields.currency" as const,
        description: "fields.currencyHint" as const,
        schema: z
          .string()
          .trim()
          .regex(/^[A-Za-z]{3}$/)
          .transform((value) => value.toUpperCase())
          .optional(),
      }),
      billIds: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT_ARRAY,
        label: "fields.bills" as const,
        description: "fields.billIdsHint" as const,
        schema: z.array(z.uuid()).max(500).optional(),
      }),

      batchId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.uuid(),
      }),
      batchNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.batchNumber" as const,
        schema: z.string(),
      }),
      currencyOut: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.currency" as const,
        schema: z.string(),
      }),
      itemCount: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.billCount" as const,
        schema: z.number().int().positive(),
      }),
      controlSum: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.plannedAmount" as const,
        schema: z.string(),
      }),
      executionDate: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.executionDate" as const,
        schema: z.string(),
      }),
      skipped: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.skipped" as const,
        schema: z.array(skippedBillSchema),
      }),
    },
  }),
  errorTypes: paymentPlanErrorTypes,
  successTypes: {
    title: "release.success" as const,
    description: "release.description" as const,
  },
  examples: {
    requests: {
      default: { companyId: EXAMPLE_COMPANY_ID, payDate: "2026-12-18" },
    },
    responses: {
      default: {
        batchId: EXAMPLE_BATCH_ID,
        batchNumber: "PAY-2026-0007",
        currencyOut: "EUR",
        itemCount: 3,
        controlSum: "4180.00",
        executionDate: "2026-12-18",
        skipped: [],
      },
    },
  },
});

export type PaymentPlanReleaseRequest = typeof POST.types.RequestOutput;
export type PaymentPlanReleaseResponse = typeof POST.types.ResponseOutput;

export default { POST };

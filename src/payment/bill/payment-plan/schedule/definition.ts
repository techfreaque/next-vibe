/**
 * Move a bill's pay date, pay part of it, or hold it back.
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

import { ACCEPTABLE_WARNINGS } from "../../payment-batch/problems";
import { PlanDateSource, PlanStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import {
  EXAMPLE_BILL_ID,
  paymentPlanErrorTypes,
  paymentPlanRoles,
  planDateSchema,
  planRowSchema,
} from "../shared/endpoint-basics";

const PaymentPlanScheduleWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentPlanScheduleWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-plan", "schedule"],
  aliases: ["payment-plan-schedule"],
  allowedRoles: paymentPlanRoles,
  title: "schedule.title" as const,
  titleShort: "schedule.titleShort" as const,
  description: "schedule.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "clock" as const,
  tags: ["tags.bills" as const, "tags.paymentPlan" as const],
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, planDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(planDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: PaymentPlanScheduleWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.billId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      plannedDate: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.plannedDate" as const,
        description: "fields.plannedDateHint" as const,
        placeholder: "fields.datePlaceholder" as const,
        schema: planDateSchema.optional(),
      }),
      amount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.plannedAmount" as const,
        description: "fields.plannedAmountHint" as const,
        schema: z.number().positive().max(999_999_999_999).optional(),
      }),
      onHold: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.onHold" as const,
        description: "fields.onHoldHint" as const,
        schema: z.boolean().optional(),
      }),
      holdReason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.holdReason" as const,
        schema: z.string().trim().max(200).optional(),
      }),
      note: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.note" as const,
        schema: z.string().trim().max(1000).optional(),
      }),
      reset: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.reset" as const,
        description: "fields.resetHint" as const,
        schema: z.boolean().optional(),
      }),

      acceptWarning: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.acceptWarning" as const,
        description: "fields.acceptWarningHint" as const,
        hidden: true,
        schema: z.enum(ACCEPTABLE_WARNINGS).optional(),
      }),

      row: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.bills" as const,
        schema: planRowSchema,
      }),
    },
  }),
  errorTypes: paymentPlanErrorTypes,
  successTypes: {
    title: "schedule.success" as const,
    description: "schedule.description" as const,
  },
  examples: {
    requests: {
      default: { billId: EXAMPLE_BILL_ID, plannedDate: "2026-12-22" },
    },
    responses: {
      default: {
        row: {
          billId: EXAMPLE_BILL_ID,
          billNumber: "INV-2026-118",
          supplierName: "Office Supply s.r.o.",
          vendorId: null,
          approved: true,
          currency: "EUR",
          dueDate: "2027-01-10",
          openAmount: "1200.00",
          plannedAmount: "1200.00",
          plannedDate: "2026-12-22",
          dateSource: PlanDateSource.MANUAL,
          discountAmount: null,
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
        },
      },
    },
  },
});

export type PaymentPlanScheduleRequest = typeof POST.types.RequestOutput;
export type PaymentPlanScheduleResponse = typeof POST.types.ResponseOutput;

export default { POST };

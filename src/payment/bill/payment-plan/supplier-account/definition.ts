/**
 * The bank account a supplier is paid to: fixed where it keeps a bill from
 * being paid, without leaving the payment.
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
import {
  EXAMPLE_BILL_ID,
  paymentPlanErrorTypes,
  paymentPlanRoles,
} from "../shared/endpoint-basics";

const SupplierAccountWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.SupplierAccountWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "bill", "payment-plan", "supplier-account"],
  aliases: ["payment-plan-supplier-account"],
  allowedRoles: paymentPlanRoles,
  title: "account.title" as const,
  titleShort: "account.titleShort" as const,
  description: "account.description" as const,
  category: "payments",
  subCategory: "Transactions",
  icon: "credit-card" as const,
  tags: ["tags.bills" as const, "tags.paymentPlan" as const],
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) =>
        (
          await import("../../payment-batch/[batchId]/shared/refresh")
        ).refreshPaymentRun(logger),
    },
  },
  fields: customWidgetObject({
    render: SupplierAccountWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      billId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.billId" as const,
        schema: z.uuid(),
        listEndpoint: async () =>
          (await import("../../list/definition")).default.GET,
        labelField: "billNumber",
      }),
      iban: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "account.iban" as const,
        description: "account.ibanHint" as const,
        schema: z.string().trim().min(1).max(42),
      }),
      bic: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "account.bic" as const,
        description: "account.bicHint" as const,
        schema: z.string().trim().max(11).optional(),
      }),
      confirmShared: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "account.confirmShared" as const,
        description: "account.confirmSharedHint" as const,
        schema: z.boolean().optional(),
      }),
      supplierName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.supplier" as const,
        schema: z.string(),
      }),
      savedIban: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "account.iban" as const,
        schema: z.string(),
      }),
    },
  }),
  errorTypes: paymentPlanErrorTypes,
  successTypes: {
    title: "account.success" as const,
    description: "account.description" as const,
  },
  examples: {
    requests: {
      default: { billId: EXAMPLE_BILL_ID, iban: "SK3112000000198742637541" },
    },
    responses: {
      default: {
        supplierName: "Office Supply s.r.o.",
        savedIban: "SK3112000000198742637541",
      },
    },
  },
});

export type SupplierAccountRequest = typeof POST.types.RequestOutput;
export type SupplierAccountResponse = typeof POST.types.ResponseOutput;

export default { POST };

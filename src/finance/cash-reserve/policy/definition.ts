/**
 * Set the company's minimum cash reserve policy.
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
  cashReserveErrorTypes,
  cashReserveRoles,
  EXAMPLE_COMPANY_ID,
  policySchema,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const PolicyWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.CashReservePolicyWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["finance", "cash-reserve", "policy"],
  aliases: ["cash-reserve-policy"],
  allowedRoles: cashReserveRoles,
  title: "policy.title" as const,
  titleShort: "policy.titleShort" as const,
  description: "policy.description" as const,
  category: "finance",
  subCategory: "Monitoring",
  icon: "sliders" as const,
  tags: ["tags.cash" as const, "tags.reserve" as const],
  ui: { kind: "action", job: "pay-bills", scope: "company" },
  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async ({ logger }) => {
        const [{ apiClient }, reportDef] = await Promise.all([
          import("next-vibe/unified-ui/hooks/store"),
          import("../definition"),
        ]);
        await apiClient.refetchEndpointVariants(reportDef.default.GET, logger);
      },
    },
  },
  fields: customWidgetObject({
    render: PolicyWidgetLazy,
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
      reserveMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.reserveMonths" as const,
        description: "fields.reserveMonthsHint" as const,
        schema: z.number().min(0).max(24),
      }),
      minimumAmount: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.minimumAmount" as const,
        description: "fields.minimumAmountHint" as const,
        schema: z.number().min(0).max(999_999_999_999),
      }),
      horizonDays: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.horizonDays" as const,
        description: "fields.horizonDaysHint" as const,
        schema: z.number().int().min(1).max(365),
      }),
      outflowBufferPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.outflowBufferPercent" as const,
        description: "fields.outflowBufferPercentHint" as const,
        schema: z.number().min(0).max(100),
      }),
      receivablesPercent: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "percent-points",
        label: "fields.receivablesPercent" as const,
        description: "fields.receivablesPercentHint" as const,
        schema: z.number().min(0).max(100),
      }),
      averageMonths: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.averageMonths" as const,
        description: "fields.averageMonthsHint" as const,
        schema: z.number().int().min(1).max(24),
      }),

      policy: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.policy" as const,
        schema: policySchema,
      }),
    },
  }),
  errorTypes: cashReserveErrorTypes,
  successTypes: {
    title: "policy.success" as const,
    description: "policy.description" as const,
  },
  examples: {
    requests: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        reserveMonths: 2,
        minimumAmount: 5000,
        horizonDays: 30,
        outflowBufferPercent: 10,
        receivablesPercent: 50,
        averageMonths: 3,
      },
    },
    responses: {
      default: {
        policy: {
          reserveMonths: 2,
          minimumAmount: "5000.00",
          horizonDays: 30,
          outflowBufferPercent: 10,
          receivablesPercent: 50,
          averageMonths: 3,
          saved: true,
        },
      },
    },
  },
});

export type CashReservePolicyRequest = typeof POST.types.RequestOutput;
export type CashReservePolicyResponse = typeof POST.types.ResponseOutput;

export default { POST };

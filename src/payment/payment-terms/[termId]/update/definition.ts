/**
 * Payment Terms Update
 * PATCH: rename terms, change the printed text or replace the instalments.
 * Issued invoices keep the schedule stored on them.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  requestField,
  requestUrlPathParamsField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  exampleTermSummary,
  PAYMENT_TERMS_EXAMPLE_IDS,
  paymentTermsAllowedRoles,
  paymentTermsErrorTypes,
  termLinesOptionalField,
  termNoteField,
  termSummaryResponse,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const TermUpdateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentTermsUpdateWidget })),
);

const { PATCH } = createEndpoint({
  scopedTranslation,
  method: Methods.PATCH,
  path: ["payment", "payment-terms", "[termId]", "update"],
  aliases: ["payment-terms-update"],
  title: "update.title" as const,
  titleShort: "update.titleShort" as const,
  description: "update.description" as const,
  category: "payments",
  subCategory: "Payment terms",
  icon: "pencil" as const,
  tags: ["tags.paymentTerms" as const],
  allowedRoles: paymentTermsAllowedRoles,
  ui: {
    kind: "action",
    job: "get-paid",
    recordOf: "payment-terms",
    scope: "company",
  },

  options: {
    formOptions: { persistForm: false },
    mutationOptions: {
      onSuccess: async (data) => {
        const { refreshPaymentTerms } = await import("../../cache");
        await refreshPaymentTerms(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: TermUpdateWidgetLazy,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      termId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.termId.label" as const,
        description: "fields.termId.description" as const,
        hidden: true,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../../list/definition")).default.GET,
        labelField: "name",
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(120).optional(),
      }),
      note: termNoteField,
      lines: termLinesOptionalField,

      term: termSummaryResponse,
    },
  }),

  errorTypes: paymentTermsErrorTypes,

  successTypes: {
    title: "update.success.title" as const,
    description: "update.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { termId: PAYMENT_TERMS_EXAMPLE_IDS.term } },
    requests: {
      default: { name: "30 days net, 2% within 10 days" },
    },
    responses: {
      default: { term: { ...exampleTermSummary, isDefault: false } },
    },
  },
});

export type PaymentTermsUpdateRequestOutput = typeof PATCH.types.RequestOutput;
export type PaymentTermsUpdateResponseOutput =
  typeof PATCH.types.ResponseOutput;

const definitions = { PATCH } as const;
export default definitions;

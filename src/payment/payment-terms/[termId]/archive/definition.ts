/**
 * Payment Terms Archive
 * POST: hide payment terms from pickers. Contacts and issued invoices keep
 * their reference and stored schedule.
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
import { requestUrlPathParamsField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  exampleTermSummary,
  PAYMENT_TERMS_EXAMPLE_IDS,
  paymentTermsAllowedRoles,
  paymentTermsErrorTypes,
  termSummaryResponse,
} from "../../definition-shared";
import { scopedTranslation } from "../../i18n";

const TermArchiveWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentTermsArchiveWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "payment-terms", "[termId]", "archive"],
  aliases: ["payment-terms-archive"],
  title: "archive.title" as const,
  titleShort: "archive.titleShort" as const,
  description: "archive.description" as const,
  category: "payments",
  subCategory: "Payment terms",
  icon: "archive" as const,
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
    render: TermArchiveWidgetLazy,
    usage: { request: "urlPathParams", response: true },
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

      term: termSummaryResponse,
    },
  }),

  errorTypes: paymentTermsErrorTypes,

  successTypes: {
    title: "archive.success.title" as const,
    description: "archive.success.description" as const,
  },

  examples: {
    urlPathParams: { default: { termId: PAYMENT_TERMS_EXAMPLE_IDS.term } },
    responses: {
      default: { term: { ...exampleTermSummary, isActive: false } },
    },
  },
});

export type PaymentTermsArchiveResponseOutput =
  typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;

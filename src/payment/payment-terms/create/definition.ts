/**
 * Payment Terms Create
 * POST: new payment terms with instalments and an optional early-payment
 * discount. The shares must add up to 100%.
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
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  exampleTermSummary,
  PAYMENT_TERMS_EXAMPLE_IDS,
  paymentTermsAllowedRoles,
  paymentTermsErrorTypes,
  termLinesField,
  termNoteField,
  termSummaryResponse,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const TermCreateWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentTermsCreateWidget })),
);

const { POST } = createEndpoint({
  scopedTranslation,
  method: Methods.POST,
  path: ["payment", "payment-terms", "create"],
  aliases: ["payment-terms-create"],
  title: "create.title" as const,
  titleShort: "create.titleShort" as const,
  description: "create.description" as const,
  category: "payments",
  subCategory: "Payment terms",
  icon: "plus" as const,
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
        const { refreshPaymentTerms } = await import("../cache");
        await refreshPaymentTerms(data.logger);
      },
    },
  },

  fields: customWidgetObject({
    render: TermCreateWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
        label: "fields.companyId.label" as const,
        description: "fields.companyId.description" as const,
        placeholder: "fields.companyId.placeholder" as const,
        columns: 12,
        schema: z.uuid(),
      }),
      name: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.name.label" as const,
        description: "fields.name.description" as const,
        placeholder: "fields.name.placeholder" as const,
        columns: 12,
        schema: z.string().trim().min(1).max(120),
      }),
      note: termNoteField,
      lines: termLinesField,

      term: termSummaryResponse,
    },
  }),

  errorTypes: paymentTermsErrorTypes,

  successTypes: {
    title: "create.success.title" as const,
    description: "create.success.description" as const,
  },

  examples: {
    requests: {
      default: {
        companyId: PAYMENT_TERMS_EXAMPLE_IDS.company,
        name: "30 days net, 2% within 10 days",
        lines: [
          {
            percent: 100,
            days: 30,
            endOfMonth: false,
            discountPercent: 2,
            discountDays: 10,
          },
        ],
      },
    },
    responses: {
      default: { term: { ...exampleTermSummary, isDefault: false } },
    },
  },
});

export type PaymentTermsCreateRequestOutput = typeof POST.types.RequestOutput;
export type PaymentTermsCreateResponseOutput = typeof POST.types.ResponseOutput;

const definitions = { POST } as const;
export default definitions;

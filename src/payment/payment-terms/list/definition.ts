/**
 * Payment Terms List
 * GET: the company's payment terms with their instalments in words. The
 * first call for a company creates the default terms.
 */

import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { resourceViewRef } from "next-vibe/core/definition/resource-view";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import termArchive from "../[termId]/archive/definition";
import termUpdate from "../[termId]/update/definition";
import {
  exampleTermSummary,
  PAYMENT_TERMS_EXAMPLE_IDS,
  paymentTermsAllowedRoles,
  paymentTermsErrorTypes,
  termSummaryChildren,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const TermListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.PaymentTermsListWidget })),
);

const fields = customWidgetObject({
  render: TermListWidgetLazy,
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
      schema: z.uuid().optional(),
    }),

    selectedCompanyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid().nullable(),
    }),
    canWrite: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.canWrite" as const,
      hidden: true,
      schema: z.boolean(),
    }),
    terms: responseArrayField(scopedTranslation, {
      type: WidgetType.CONTAINER,
      child: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        layoutType: LayoutType.STACKED,
        usage: { response: true },
        children: termSummaryChildren,
      }),
    }),
  },
});

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["payment", "payment-terms", "list"],
  aliases: ["payment-terms"] as const,
  title: "list.title" as const,
  titleShort: "list.titleShort" as const,
  description: "list.description" as const,
  category: "payments",
  subCategory: "Payment terms",
  icon: "calendar" as const,
  tags: ["tags.paymentTerms" as const],
  allowedRoles: paymentTermsAllowedRoles,

  fields,
  ui: {
    kind: "collection",
    job: "get-paid",
    recordOf: "payment-terms",
    scope: "company",
    view: {
      rows: "terms",
      identity: "id",
      title: "name",
      columns: ["name", "summary", "isDefault"],
      paging: { kind: "complete", max: 200 },
      company: { request: "companyId", response: "selectedCompanyId" },
      actions: [
        resourceViewRef(fields, "terms", termUpdate.PATCH, {
          urlPathParams: { termId: "id" },
        }),
        resourceViewRef(fields, "terms", termArchive.POST, {
          urlPathParams: { termId: "id" },
        }),
      ],
    },
  },

  options: {
    formOptions: { autoSubmit: true, debounceMs: 300, persistForm: false },
  },

  errorTypes: paymentTermsErrorTypes,

  successTypes: {
    title: "list.success.title" as const,
    description: "list.success.description" as const,
  },

  examples: {
    requests: { default: { companyId: PAYMENT_TERMS_EXAMPLE_IDS.company } },
    responses: {
      default: {
        selectedCompanyId: PAYMENT_TERMS_EXAMPLE_IDS.company,
        canWrite: true,
        terms: [exampleTermSummary],
      },
    },
  },
});

export type PaymentTermsListRequestOutput = typeof GET.types.RequestOutput;
export type PaymentTermsListResponseOutput = typeof GET.types.ResponseOutput;

const definitions = { GET } as const;
export default definitions;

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

import { taxAllowedRoles } from "../../../allowed-roles";
import { EXAMPLE_COMPANY_ID, intlTaxErrorTypes } from "../../definition-shared";
import { scopedTranslation } from "../../i18n";
import { EXAMPLE_RECORD, withholdingRecordSchema } from "../../record-fields";

const WithholdingListWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingListWidget })),
);

const totalsSchema = z.array(
  z.object({ currency: z.string(), amountCents: z.number().int() }),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "international", "withholding", "list"],
  aliases: ["tax-withholding"],
  allowedRoles: taxAllowedRoles,
  title: "withholdingList.title" as const,
  titleShort: "withholdingList.titleShort" as const,
  description: "withholdingList.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "scale" as const,
  tags: ["tags.tax" as const, "tags.withholding" as const],
  ui: { kind: "collection", scope: "company" },
  fields: customWidgetObject({
    render: WithholdingListWidgetLazy,
    usage: { request: "data", response: true },
    children: {
      companyId: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "fields.companyId" as const,
        schema: z.uuid(),
        includeInCacheKey: true,
        listEndpoint: async () =>
          (await import("@/companies/list/definition")).default.GET,
        labelField: "name",
      }),
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.INT,
        label: "fields.year" as const,
        schema: z.coerce.number().int().min(2000).max(2100).optional(),
        includeInCacheKey: true,
      }),

      records: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.records" as const,
        schema: z.array(withholdingRecordSchema),
      }),
      toRemit: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.toRemit" as const,
        schema: totalsSchema,
      }),
      remitted: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.remitted" as const,
        schema: totalsSchema,
      }),
      creditable: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.creditable" as const,
        schema: totalsSchema,
      }),
    },
  }),
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "withholdingList.success" as const,
    description: "withholdingList.description" as const,
  },
  examples: {
    requests: { default: { companyId: EXAMPLE_COMPANY_ID, year: 2026 } },
    responses: {
      default: {
        records: [EXAMPLE_RECORD],
        toRemit: [{ currency: "EUR", amountCents: 10000 }],
        remitted: [],
        creditable: [],
      },
    },
  },
});

export type WithholdingListRequest = typeof GET.types.RequestOutput;
export type WithholdingListResponse = typeof GET.types.ResponseOutput;

export default { GET };

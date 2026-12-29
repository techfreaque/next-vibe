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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { taxAllowedRoles } from "../../../allowed-roles";
import { scopedTranslation } from "../../i18n";
import {
  EXAMPLE_COMPANY_ID,
  EXAMPLE_RECORD_ID,
  intlTaxErrorTypes,
} from "../../shared/endpoint-basics";
import {
  EXAMPLE_RECORD,
  withholdingRecordSchema,
} from "../shared/record-fields";

const WithholdingRecordWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.WithholdingRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "international", "withholding", "[recordId]"],
  aliases: ["tax-withholding-get"],
  allowedRoles: taxAllowedRoles,
  title: "withholdingGet.title" as const,
  titleShort: "withholdingGet.titleShort" as const,
  description: "withholdingGet.description" as const,
  category: "tax",
  subCategory: "Tax Reports" as const,
  icon: "scale" as const,
  tags: ["tags.tax" as const, "tags.withholding" as const],
  ui: { kind: "record", recordOf: "tax-withholding", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: WithholdingRecordWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      recordId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "withholdingGet.titleShort" as const,
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../list/definition")).default.GET,
        labelField: "payeeName",
      }),
      companyId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.companyId" as const,
        hidden: true,
        schema: z.uuid(),
      }),
      canWrite: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        hidden: true,
        schema: z.boolean(),
      }),
      nonCooperative: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.nonCooperative" as const,
        hidden: true,
        schema: z.boolean(),
      }),
      counterRecordId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "withholdingGet.counterEntry" as const,
        schema: z.uuid().nullable(),
      }),
      correctedRecordId: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "withholdingGet.correctedEntry" as const,
        schema: z.uuid().nullable(),
      }),
      record: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "withholdingGet.titleShort" as const,
        schema: withholdingRecordSchema,
      }),
    },
  }),
  errorTypes: intlTaxErrorTypes,
  successTypes: {
    title: "withholdingGet.success" as const,
    description: "withholdingGet.description" as const,
  },
  examples: {
    urlPathParams: { default: { recordId: EXAMPLE_RECORD_ID } },
    responses: {
      default: {
        companyId: EXAMPLE_COMPANY_ID,
        canWrite: true,
        nonCooperative: false,
        counterRecordId: null,
        correctedRecordId: null,
        record: EXAMPLE_RECORD,
      },
    },
  },
});

export type WithholdingRecordResponse = typeof GET.types.ResponseOutput;

export default { GET };

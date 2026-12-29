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

import { scopedTranslation } from "../i18n";
import {
  exampleFiling,
  exampleHistory,
  filingErrors,
  filingRoles,
  historyFields,
  responseText,
} from "../shared/fields";

const FilingWidgetLazy = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.FilingWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["tax", "filings", "[filingId]"],
  aliases: ["tax-filing-get"],
  category: "tax",
  icon: "file-text",
  title: "record.title",
  titleShort: "record.title",
  description: "record.description",
  tags: ["list.title"],
  allowedRoles: filingRoles,
  ui: { kind: "record", recordOf: "statutory-filing", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: FilingWidgetLazy,
    usage: { request: "urlPathParams", response: true },
    children: {
      filingId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.ENTITY_PICKER,
        label: "record.title",
        schema: z.uuid(),
        listEndpoint: async (): Promise<CreateApiEndpointAny> =>
          (await import("../definition")).default.GET,
        labelField: "name",
      }),
      ...historyFields,
      canOperate: responseText("fields.operator", z.boolean()),
      createdByName: responseText("fields.operator", z.string().nullable()),
      downloadedByName: responseText("fields.operator", z.string().nullable()),
      resolvedByName: responseText("fields.operator", z.string().nullable()),
    },
  }),
  errorTypes: filingErrors,
  successTypes: { title: "record.title", description: "record.description" },
  examples: {
    urlPathParams: { default: { filingId: exampleFiling } },
    responses: {
      default: {
        ...exampleHistory,
        canOperate: true,
        createdByName: "Alex Example",
        downloadedByName: null,
        resolvedByName: null,
      },
    },
  },
});

export type FilingRecord = typeof GET.types.ResponseOutput;

export default { GET };

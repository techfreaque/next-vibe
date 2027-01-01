import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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
  common,
  companyField,
  exampleCompany,
  fileContents,
  responseSequence,
  sequenceSchema,
  textOutput,
  yearSchema,
} from "../fields";
import { scopedTranslation } from "../i18n";

const ExportWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveExportWidget })),
);
const cursor = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.sequence",
  schema: sequenceSchema.optional(),
  hidden: true,
});

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "document-archive", "export"],
  aliases: ["archive-year-export"],
  icon: "download",
  title: "export.title",
  titleShort: "export.title",
  description: "export.description",
  ui: { canvas: "workspace", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: ExportWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      year: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        presentation: "year",
        label: "fields.year",
        schema: yearSchema,
      }),
      after: cursor,
      until: cursor,
      filename: textOutput("fields.filename", z.string()),
      count: textOutput("fields.count", z.number().int()),
      selectedCompanyId: textOutput("fields.company", z.uuid()),
      selectedYear: textOutput("fields.year", z.number().int()),
      snapshot: textOutput("fields.sequence", responseSequence),
      next: textOutput("fields.sequence", responseSequence.nullable()),
      contents: fileContents,
    },
  }),
  examples: {
    requests: { default: { companyId: exampleCompany, year: 2026 } },
    responses: {
      default: {
        filename: "originals-2026-through-0-after-0.zip",
        count: 0,
        selectedCompanyId: exampleCompany,
        selectedYear: 2026,
        snapshot: 0,
        next: null,
        contents: "UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==",
      },
    },
  },
});

export default { POST };

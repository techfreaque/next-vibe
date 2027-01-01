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
  common,
  companyField,
  exampleCompany,
  output,
  yearField,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { auditParts, auditTableSchema } from "../model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "tax-audit", "export"],
  aliases: ["tax-audit-export"],
  title: "exportTitle",
  titleShort: "exportTitle",
  description: "exportDescription",
  icon: "download",
  successTypes: { title: "ready", description: "ready" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((module) => ({
        default: module.TaxAuditExportWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      year: yearField,
      part: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.SELECT,
        label: "part",
        options: [
          { value: "data", label: "dataTitle" },
          { value: "documentation", label: "documentationTitle" },
        ],
        schema: z.enum(auditParts).default("data"),
      }),
      filename: output("filename", z.string()),
      mimeType: output("filename", z.string()),
      tables: output("dataTitle", z.array(auditTableSchema)),
      /** Base64 of the file. */
      contents: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "filename",
        schema: z.string(),
        hidden: true,
      }),
    },
  }),
  examples: {
    requests: {
      default: { companyId: exampleCompany, year: 2026, part: "data" },
    },
    responses: {
      default: {
        filename: "Pruefung_2026-01-01_2026-12-31.zip",
        mimeType: "application/zip",
        tables: [{ name: "Buchungen", rows: 1240 }],
        contents: "UEsFBgAAAAAAAAAAAAAAAAAAAAAAAA==",
      },
    },
  },
});

export type TaxAuditExportRequestOutput = typeof POST.types.RequestOutput;
export type TaxAuditExportResponseOutput = typeof POST.types.ResponseOutput;
export default { POST } as const;

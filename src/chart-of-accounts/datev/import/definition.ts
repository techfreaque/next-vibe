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

import { common, companyField, exampleCompany, output } from "../fields";
import { scopedTranslation } from "../i18n";
import {
  importedBookingSchema,
  importIssueSchema,
  MAX_IMPORT_BYTES,
} from "./model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["chart-of-accounts", "datev", "import"],
  aliases: ["datev-import"],
  title: "importTitle",
  titleShort: "importTitle",
  description: "importDescription",
  icon: "upload",
  successTypes: { title: "importTitle", description: "importDescription" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() =>
      import("./widget").then((module) => ({
        default: module.DatevImportWidget,
      })),
    ),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      filename: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "filename",
        schema: z.string().trim().min(1).max(200),
      }),
      file: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "importFile",
        description: "importFileHint",
        schema: z.base64().max(Math.ceil((MAX_IMPORT_BYTES * 4) / 3) + 4),
      }),
      /** False only checks the file and shows what would be entered. */
      enter: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "importEnter",
        schema: z.boolean().default(false),
      }),
      entered: output("importEntered", z.boolean()),
      fromOut: output("from", z.iso.date()),
      toOut: output("to", z.iso.date()),
      bookingCount: output("bookings", z.number().int()),
      /** Rows from our own export that are in the books already. */
      knownCount: output("importKnown", z.number().int()),
      newAccounts: output("importNewAccounts", z.array(z.string())),
      issues: output("missingTitle", z.array(importIssueSchema)),
      rows: output("bookings", z.array(importedBookingSchema)),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        filename: "EXTF_Buchungsstapel.csv",
        file: "RVhURg==",
        enter: false,
      },
    },
    responses: {
      default: {
        entered: false,
        fromOut: "2026-12-01",
        toOut: "2026-12-31",
        bookingCount: 1,
        knownCount: 0,
        newAccounts: [],
        issues: [],
        rows: [
          {
            line: 3,
            day: "2026-12-31",
            text: "Abschreibung Pkw",
            documentNumber: "",
            debit: "4832 Abschreibungen auf Kfz",
            credit: "0320 Pkw",
            amount: 531.16,
            tax: 0,
          },
        ],
      },
    },
  },
});

export type DatevImportRequestOutput = typeof POST.types.RequestOutput;
export type DatevImportResponseOutput = typeof POST.types.ResponseOutput;
export default { POST } as const;

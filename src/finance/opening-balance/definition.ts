import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  common,
  companyField,
  exampleCompany,
  exampleEntry,
  exampleImport,
} from "./fields";
import { scopedTranslation } from "./i18n";
import { importRecordSchema } from "./model";

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["finance", "opening-balance"],
  aliases: ["opening-balance"],
  title: "title",
  titleShort: "title",
  description: "description",
  icon: "upload",
  ui: { kind: "report", job: "close-month", scope: "company" },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      imports: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "imports.label",
        schema: z.array(importRecordSchema),
      }),
    },
  }),
  successTypes: { title: "imports.label", description: "description" },
  examples: {
    requests: { default: { companyId: exampleCompany } },
    responses: {
      default: {
        imports: [
          {
            importId: exampleImport,
            entryId: exampleEntry,
            entryNumber: "JE-2027-0001",
            goLiveDate: "2027-01-01",
            status: "posted",
            reversalEntryNumber: null,
            invoiceCount: 1,
            billCount: 1,
            debitTotal: 2620,
            currency: "EUR",
            differenceReason: null,
          },
        ],
      },
    },
  },
});

export type OpeningBalanceListResponse = typeof GET.types.ResponseOutput;

export default { GET } as const;

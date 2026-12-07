import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import { Methods, WidgetType } from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import { responseField } from "next-vibe/unified-ui/_shared/utils-i18n";

import {
  common,
  exampleCompany,
  exampleInput,
  openingInputFields,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { previewSchema } from "../model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "opening-balance", "preview"],
  aliases: ["opening-balance-preview"],
  title: "previewTitle",
  titleShort: "previewTitle",
  description: "previewDescription",
  icon: "search",
  ui: { kind: "action", job: "close-month", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      ...openingInputFields,
      preview: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "preview.label",
        schema: previewSchema,
      }),
    },
  }),
  successTypes: { title: "preview.label", description: "previewDescription" },
  examples: {
    requests: { default: exampleInput },
    responses: {
      default: {
        preview: {
          companyId: exampleCompany,
          companyName: "Example Ltd",
          currency: "EUR",
          goLiveDate: "2027-01-01",
          importKey:
            "3c9df73d58c27a62ee43f8312cebe0d8744260aeba80b50128e602a5e425b5a2",
          accounts: [
            {
              row: 1,
              accountCode: "1000",
              accountId: null,
              accountName: null,
              debit: 2500,
              credit: 0,
              issue: "unknownAccount",
            },
          ],
          items: [],
          totals: { debit: 2500, credit: 0, difference: 2500 },
          receivable: { ledger: 0, items: 0, difference: 0 },
          payable: { ledger: 0, items: 0, difference: 0 },
          issues: ["unbalanced"],
          existingImportId: null,
          alreadyApplied: false,
          ready: false,
        },
      },
    },
  },
});

export type OpeningPreviewRequest = typeof POST.types.RequestOutput;

export default { POST } as const;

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
  exampleEntry,
  exampleImport,
  exampleInput,
  openingInputFields,
} from "../fields";
import { scopedTranslation } from "../i18n";
import { receiptSchema } from "../model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "opening-balance", "apply"],
  aliases: ["opening-balance-apply"],
  title: "applyTitle",
  titleShort: "applyTitle",
  description: "applyDescription",
  icon: "check-circle",
  ui: { kind: "action", job: "close-month", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data", response: true },
    children: {
      ...openingInputFields,
      confirmed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "confirmed",
        schema: z.boolean().default(false),
      }),
      receipt: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "receipt.label",
        schema: receiptSchema,
      }),
    },
  }),
  successTypes: { title: "receipt.label", description: "receipt.help" },
  examples: {
    requests: { default: { ...exampleInput, confirmed: true } },
    responses: {
      default: {
        receipt: {
          importId: exampleImport,
          entryId: exampleEntry,
          entryNumber: "JE-2027-0001",
          invoiceCount: 1,
          billCount: 1,
          alreadyApplied: false,
        },
      },
    },
  },
});

export default { POST } as const;

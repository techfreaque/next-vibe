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
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { common, exampleEntry, exampleImport } from "../../fields";
import { scopedTranslation } from "../../i18n";
import { reverseResultSchema } from "../../model";

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "opening-balance", "[importId]", "reverse"],
  aliases: ["opening-balance-reverse"],
  title: "reverseTitle",
  titleShort: "reverseTitle",
  description: "reverseDescription",
  icon: "rotate-ccw",
  ui: { kind: "action", job: "close-month", scope: "company" },
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: lazyWidget(() => import("./widget")),
    usage: { request: "data&urlPathParams", response: true },
    children: {
      importId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "importId",
        hidden: true,
        schema: z.uuid(),
      }),
      confirmed: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "reverseConfirm",
        description: "reverseWarning",
        schema: z.boolean().default(false),
      }),
      result: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "result.label",
        schema: reverseResultSchema,
      }),
    },
  }),
  successTypes: { title: "result.label", description: "result.help" },
  examples: {
    urlPathParams: { default: { importId: exampleImport } },
    requests: { default: { confirmed: true } },
    responses: {
      default: {
        result: {
          importId: exampleImport,
          reversalEntryId: exampleEntry,
          reversalEntryNumber: "JE-2027-0002",
          voidedInvoices: 1,
          removedBills: 1,
        },
      },
    },
  },
});

export default { POST } as const;

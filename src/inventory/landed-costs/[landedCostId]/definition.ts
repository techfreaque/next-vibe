import { createEndpoint } from "next-vibe/core/definition/create-i18n";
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

import {
  EXAMPLE_LANDED_ID,
  landedCostErrorTypes,
  landedCostExample,
  landedCostLineExample,
  landedCostLineSchema,
  landedCostRoles,
  landedCostRowFields,
} from "../definition-shared";
import { scopedTranslation } from "../i18n";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.LandedCostRecordWidget })),
);

const { GET } = createEndpoint({
  scopedTranslation,
  method: Methods.GET,
  path: ["inventory", "landed-costs", "[landedCostId]"],
  aliases: ["inventory-landed-cost"],
  allowedRoles: landedCostRoles,
  title: "fields.allocations",
  titleShort: "fields.allocations",
  description: "list.description",
  category: "inventory",
  subCategory: "Inventory: Stock",
  icon: "package-plus",
  tags: ["tags.inventory", "tags.landedCost"],
  ui: { kind: "record", recordOf: "inventory-landed-cost", scope: "company" },
  fields: customWidgetObject({
    render: RecordWidget,
    usage: { request: "urlPathParams", response: true },
    children: {
      landedCostId: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXT,
        label: "fields.reference",
        schema: z.uuid(),
      }),
      ...landedCostRowFields,
      note: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.note",
        schema: z.string().nullable(),
      }),
      counterAccountName: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.counterAccountId",
        schema: z.string(),
      }),
      journalNumber: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.journalEntry",
        schema: z.string().nullable(),
      }),
      lines: responseField(scopedTranslation, {
        type: WidgetType.TEXT,
        label: "fields.lots",
        schema: z.array(landedCostLineSchema),
      }),
    },
  }),
  errorTypes: landedCostErrorTypes,
  successTypes: { title: "list.success", description: "list.description" },
  examples: {
    urlPathParams: { default: { landedCostId: EXAMPLE_LANDED_ID } },
    responses: {
      default: {
        ...landedCostExample,
        counterAccountName: "504 Freight in",
        journalNumber: "JE-42",
        note: null,
        lines: [landedCostLineExample],
      },
    },
  },
});

export type LandedCostRecordResponse = typeof GET.types.ResponseOutput;

export default { GET };

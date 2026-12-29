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

import { refreshArchive } from "../[id]/shared/refresh";
import {
  billField,
  common,
  companyField,
  exampleBill,
  exampleCompany,
  exampleEvidence,
  idField,
  responseSequence,
  sequenceSchema,
  textOutput,
} from "../fields";
import { scopedTranslation } from "../i18n";

const HoldWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveHoldWidget })),
);

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  options: {
    mutationOptions: { onSuccess: ({ logger }) => refreshArchive(logger) },
  },
  path: ["finance", "document-archive", "hold"],
  aliases: ["archive-legal-hold"],
  icon: "lock",
  title: "hold.title",
  titleShort: "hold.title",
  description: "hold.description",

  fields: customWidgetObject({
    render: HoldWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      billId: billField,
      id: idField,
      previousSequence: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.sequence",
        schema: sequenceSchema,
        hidden: true,
      }),
      active: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.BOOLEAN,
        label: "fields.held",
        schema: z.boolean(),
      }),
      reason: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.TEXTAREA,
        label: "fields.reason",
        schema: z.string().trim().min(1).max(500),
      }),
      sequence: textOutput("fields.sequence", responseSequence),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        billId: exampleBill,
        id: exampleEvidence,
        previousSequence: 0,
        active: true,
        reason: "Audit request 412",
      },
    },
    responses: { default: { sequence: 1 } },
  },
});

export default { POST };

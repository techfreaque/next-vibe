import { createEndpoint } from "next-vibe/core/definition/create-i18n";
import {
  FieldDataType,
  Methods,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { lazyWidget } from "next-vibe/unified-ui/_shared/lazy-widget";
import { customWidgetObject } from "next-vibe/unified-ui/_shared/utils";
import {
  objectField,
  requestField,
  responseArrayField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  auditFields,
  billField,
  common,
  companyField,
  exampleBill,
  exampleCompany,
  exampleContents,
  exampleEvidence,
  exampleMetadata,
  fileContents,
  idField,
  metadataFields,
  nameFields,
  responseSequence,
  sequenceSchema,
  textOutput,
} from "../fields";
import { scopedTranslation } from "../i18n";

const OriginalWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveOriginalWidget })),
);

const { POST } = createEndpoint({
  ...common,
  method: Methods.POST,
  path: ["finance", "document-archive", "original"],
  aliases: ["archive-original"],
  icon: "download",
  title: "original.title",
  titleShort: "original.title",
  description: "original.description",
  options: { formOptions: { persistForm: false } },
  fields: customWidgetObject({
    render: OriginalWidget,
    usage: { request: "data", response: true },
    children: {
      companyId: companyField,
      billId: billField,
      id: idField,
      before: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.sequence",
        schema: sequenceSchema.optional(),
        hidden: true,
      }),
      original: objectField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        usage: { response: true },
        children: metadataFields,
      }),
      ...nameFields,
      canRelease: textOutput("actions.release", z.boolean()),
      currentHold: textOutput("fields.sequence", responseSequence),
      next: textOutput("fields.sequence", responseSequence.nullable()),
      contents: fileContents,
      events: responseArrayField(scopedTranslation, {
        type: WidgetType.CONTAINER,
        child: objectField(scopedTranslation, {
          type: WidgetType.CONTAINER,
          usage: { response: true },
          children: {
            sequence: textOutput("fields.sequence", responseSequence),
            active: textOutput("fields.held", z.boolean()),
            reason: textOutput("fields.reason", z.string()),
            ...auditFields,
          },
        }),
      }),
    },
  }),
  examples: {
    requests: {
      default: {
        companyId: exampleCompany,
        billId: exampleBill,
        id: exampleEvidence,
      },
    },
    responses: {
      default: {
        original: exampleMetadata,
        companyName: "Example Company",
        people: { [exampleMetadata.recordedBy]: "Alex Example" },
        canRelease: true,
        currentHold: 0,
        next: null,
        contents: exampleContents,
        events: [],
      },
    },
  },
});

export default { POST };

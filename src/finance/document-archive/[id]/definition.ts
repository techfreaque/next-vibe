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
  requestUrlPathParamsField,
  responseArrayField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  auditFields,
  common,
  exampleContents,
  exampleEvidence,
  exampleMetadata,
  fileContents,
  metadataFields,
  nameFields,
  responseSequence,
  sequenceSchema,
  textOutput,
} from "../fields";
import { scopedTranslation } from "../i18n";

const RecordWidget = lazyWidget(() =>
  import("./widget").then((m) => ({ default: m.ArchiveRecordWidget })),
);

const { GET } = createEndpoint({
  ...common,
  method: Methods.GET,
  path: ["finance", "document-archive", "[id]"],
  aliases: ["archive-original-record"],
  icon: "file-text",
  title: "original.title",
  titleShort: "original.title",
  description: "original.description",
  ui: { kind: "record", recordOf: "accounting-original", scope: "company" },
  options: { queryOptions: { staleTime: 0 } },
  fields: customWidgetObject({
    render: RecordWidget,
    usage: { request: "data&urlPathParams", response: true },
    children: {
      id: requestUrlPathParamsField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.UUID,
        label: "fields.id",
        schema: z.uuid(),
        hidden: true,
      }),
      before: requestField(scopedTranslation, {
        type: WidgetType.FORM_FIELD,
        fieldType: FieldDataType.NUMBER,
        label: "fields.sequence",
        schema: sequenceSchema.optional(),
        hidden: true,
        includeInCacheKey: true,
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
    requests: { default: {} },
    urlPathParams: { default: { id: exampleEvidence } },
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

export default { GET };

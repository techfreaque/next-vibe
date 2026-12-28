import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "./i18n";

export const moveInlineAttachmentFields = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { request: "data", response: true },
  children: {
    dryRun: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "dryRun",
      description: "dryRunHelp",
      schema: z.boolean().default(true),
    }),
    afterId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "afterId",
      description: "afterIdHelp",
      schema: z.uuid().optional(),
    }),
    scanLimit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "scanLimit",
      schema: z.coerce.number().int().min(1).max(2000).default(500),
    }),
    preview: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "dryRun",
      schema: z.boolean(),
    }),
    scanned: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "scanned",
      schema: z.number(),
    }),
    matched: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "matched",
      schema: z.number(),
    }),
    encodedBytes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "encodedBytes",
      schema: z.number(),
    }),
    files: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "files",
      schema: z.number(),
    }),
    fileBytes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fileBytes",
      schema: z.number(),
    }),
    undecodable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "undecodable",
      schema: z.number(),
    }),
    wrongType: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "wrongType",
      schema: z.number(),
    }),
    changedMeanwhile: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "changedMeanwhile",
      schema: z.number(),
    }),
    failed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "failedMessages",
      schema: z.number(),
    }),
    moved: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "moved",
      schema: z.number(),
    }),
    walBytes: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "walBytes",
      schema: z.number().nullable(),
    }),
    stopped: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "stopped",
      schema: z.enum(["release", "cpuSteal", "otherRun"]).nullable(),
    }),
    nextCursor: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "nextCursor",
      schema: z.uuid().nullable(),
    }),
  },
});

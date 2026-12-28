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

export const scrubStoredFields = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { request: "data", response: true },
  children: {
    part: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.SELECT,
      label: "part",
      options: [
        { value: "errorRows", label: "errorRows" },
        { value: "leadLinks", label: "leadLinks" },
      ],
      schema: z.enum(["errorRows", "leadLinks"]),
    }),
    dryRun: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "dryRun",
      description: "dryRunHelp",
      schema: z.boolean().default(true),
    }),
    cursor: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "cursor",
      description: "cursorHelp",
      schema: z
        .string()
        .regex(/^[a-z_]+:[0-9a-f-]{36}$/)
        .optional(),
    }),
    scanLimit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "scanLimit",
      schema: z.coerce.number().int().min(1).max(100_000).default(20_000),
    }),
    preview: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "dryRun",
      schema: z.boolean(),
    }),
    checked: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "checked",
      schema: z.number(),
    }),
    typedValues: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "typedValues",
      schema: z.number(),
    }),
    links: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "links",
      schema: z.number(),
    }),
    changed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "changed",
      schema: z.number(),
    }),
    changedMeanwhile: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "changedMeanwhile",
      schema: z.number(),
    }),
    failed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "failedRows",
      schema: z.number(),
    }),
    stopped: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "stopped",
      schema: z.enum(["release", "cpuSteal", "otherRun"]).nullable(),
    }),
    nextCursor: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "nextCursor",
      schema: z.string().nullable(),
    }),
  },
});

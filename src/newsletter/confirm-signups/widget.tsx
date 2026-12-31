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

export const confirmSignupsFields = objectField(scopedTranslation, {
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
    undoRun: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "undoRun",
      description: "undoRunHelp",
      schema: z
        .string()
        .trim()
        .transform((run) => run || undefined)
        .pipe(
          z
            .string()
            .regex(/^signup-checkbox:\d{4}-\d{2}-\d{2}:[0-9a-f]{8}$/)
            .optional(),
        )
        .optional(),
    }),
    limit: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.NUMBER,
      label: "limit",
      description: "limitHelp",
      schema: z.coerce.number().int().min(1).max(100_000).default(100_000),
    }),
    preview: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "dryRun",
      schema: z.boolean(),
    }),
    run: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "run",
      schema: z.string().nullable(),
    }),
    found: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "found",
      schema: z.number(),
    }),
    changed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "changed",
      schema: z.number(),
    }),
    heldWave: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "heldWave",
      schema: z.number(),
    }),
    heldBanned: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "heldBanned",
      schema: z.number(),
    }),
    heldSuppressed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "heldSuppressed",
      schema: z.number(),
    }),
    heldUndeliverable: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "heldUndeliverable",
      schema: z.number(),
    }),
    heldOtherAddress: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "heldOtherAddress",
      schema: z.number(),
    }),
  },
});

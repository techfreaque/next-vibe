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

export const removeSubscriptionFields = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { request: "data", response: true },
  children: {
    email: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.EMAIL,
      label: "email",
      schema: z.string().trim().pipe(z.email()).optional(),
    }),
    subscriptionId: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.TEXT,
      label: "subscriptionId",
      hidden: true,
      schema: z.uuid().optional(),
    }),
    dryRun: requestField(scopedTranslation, {
      type: WidgetType.FORM_FIELD,
      fieldType: FieldDataType.BOOLEAN,
      label: "dryRun",
      description: "dryRunHelp",
      schema: z.boolean().default(true),
    }),
    preview: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "dryRun",
      schema: z.boolean(),
    }),
    wouldRemove: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "wouldRemove",
      schema: z.boolean(),
    }),
    removed: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "removed",
      schema: z.boolean(),
    }),
  },
});

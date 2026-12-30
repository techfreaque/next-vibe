import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { projectsDateSchema } from "./definition-shared";

export const billingPeriodFields = {
  fromDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.fromDate.label",
    columns: 6,
    schema: projectsDateSchema.optional(),
    includeInCacheKey: true,
  }),
  upToDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.upToDate.label",
    description: "fields.upToDate.description",
    columns: 6,
    schema: projectsDateSchema.optional(),
    includeInCacheKey: true,
  }),
};

export const billedPeriodFields = {
  periodStart: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.periodStart",
    schema: z.iso.date().nullable(),
  }),
  periodEnd: responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label: "response.periodEnd",
    schema: z.iso.date().nullable(),
  }),
};

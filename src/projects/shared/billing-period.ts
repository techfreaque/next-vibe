import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";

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

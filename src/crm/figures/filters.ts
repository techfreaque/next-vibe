import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { crmDateSchema } from "../shared/endpoint-basics";

export const UNASSIGNED_SALESPERSON = "unassigned";

export const pipelineFilters = {
  companyId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    listEndpoint: async () =>
      (await import("@/companies/list/definition")).default.GET,
    labelField: "name",
    label: "fields.companyId.label",
    description: "fields.companyId.description",
    placeholder: "fields.companyId.placeholder",
    schema: z.uuid().optional(),
  }),
  from: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.from.label",
    description: "fields.from.description",
    placeholder: "fields.from.placeholder",
    includeInCacheKey: true,
    schema: crmDateSchema.optional(),
  }),
  to: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.to.label",
    description: "fields.to.description",
    placeholder: "fields.to.placeholder",
    includeInCacheKey: true,
    schema: crmDateSchema.optional(),
  }),
  ownerUserId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.ownerUserId.label",
    includeInCacheKey: true,
    schema: z.union([z.uuid(), z.literal(UNASSIGNED_SALESPERSON)]).optional(),
  }),
};

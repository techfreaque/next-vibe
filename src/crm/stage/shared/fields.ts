/**
 * Stage fields shared by the stage endpoints: the editable request fields and
 * the stage summary in responses.
 */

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

import { scopedTranslation } from "../../i18n";

export const stageNameField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.name.label" as const,
  description: "fields.name.description" as const,
  placeholder: "fields.name.placeholder" as const,
  columns: 6,
  schema: z.string().trim().min(1).max(80),
});

export const stageProbabilityField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.stageProbability.label" as const,
  description: "fields.stageProbability.description" as const,
  placeholder: "fields.stageProbability.placeholder" as const,
  columns: 6,
  schema: z.coerce.number().int().min(0).max(100),
});

export const stageNameOptionalField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.TEXT,
  label: "fields.name.label" as const,
  description: "fields.name.description" as const,
  placeholder: "fields.name.placeholder" as const,
  columns: 6,
  schema: z.string().trim().min(1).max(80).optional(),
});

export const stageProbabilityOptionalField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.stageProbability.label" as const,
  description: "fields.stageProbability.description" as const,
  placeholder: "fields.stageProbability.placeholder" as const,
  columns: 6,
  schema: z.coerce.number().int().min(0).max(100).optional(),
});

export const stageWonField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.isWonStage.label" as const,
  description: "fields.isWonStage.description" as const,
  columns: 6,
  schema: z.boolean().optional(),
});

export const stageFoldedField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.BOOLEAN,
  label: "fields.isFolded.label" as const,
  description: "fields.isFolded.description" as const,
  columns: 6,
  schema: z.boolean().optional(),
});

export const stageSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  layoutType: LayoutType.STACKED,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    companyId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.companyId.label" as const,
      hidden: true,
      schema: z.uuid(),
    }),
    name: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.name" as const,
      schema: z.string(),
    }),
    sequence: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.sequence" as const,
      schema: z.number().int(),
    }),
    probability: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      fieldType: FieldDataType.NUMBER,
      label: "response.probability" as const,
      schema: z.number().int(),
    }),
    isWonStage: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.isWonStage" as const,
      schema: z.boolean(),
    }),
    isFolded: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.isFolded" as const,
      schema: z.boolean(),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.status" as const,
      hidden: true,
      schema: z.boolean(),
    }),
  },
});

export const stageSummarySchema = z.object({
  id: z.uuid(),
  companyId: z.uuid(),
  name: z.string(),
  sequence: z.number().int(),
  probability: z.number().int(),
  isWonStage: z.boolean(),
  isFolded: z.boolean(),
  isActive: z.boolean(),
});

/**
 * Shared time off type fields and the saved type returned by create/update.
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

import { TimeOffUnitDB, TimeOffUnitOptions } from "../../../enum";
import { scopedTranslation } from "../../../i18n";

export const timeOffTypeEditableFields = {
  unit: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.unit.label" as const,
    description: "fields.unit.description" as const,
    columns: 4,
    options: TimeOffUnitOptions,
    schema: z.enum(TimeOffUnitDB).optional(),
  }),
  isPaid: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.isPaid.label" as const,
    description: "fields.isPaid.description" as const,
    columns: 4,
    schema: z.boolean().optional(),
  }),
  requiresApproval: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.requiresApproval.label" as const,
    description: "fields.requiresApproval.description" as const,
    columns: 4,
    schema: z.boolean().optional(),
  }),
  requiresAllocation: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.requiresAllocation.label" as const,
    description: "fields.requiresAllocation.description" as const,
    columns: 4,
    schema: z.boolean().optional(),
  }),
  sortOrder: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.sortOrder.label" as const,
    description: "fields.sortOrder.description" as const,
    columns: 4,
    schema: z.coerce.number().int().min(0).max(10_000).optional(),
  }),
};

export const timeOffTypeResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.type" as const,
  layoutType: LayoutType.GRID,
  columns: 12,
  usage: { response: true },
  children: {
    id: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.id" as const,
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
      label: "fields.name.label" as const,
      schema: z.string(),
    }),
    code: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.code.label" as const,
      schema: z.string(),
    }),
    unit: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.unit.label" as const,
      options: TimeOffUnitOptions,
      schema: z.enum(TimeOffUnitDB),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isActive.label" as const,
      schema: z.boolean(),
    }),
  },
});

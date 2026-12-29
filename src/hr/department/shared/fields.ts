/**
 * Shared department fields: editable fields for create and update, and the
 * saved summary they return.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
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

export const departmentEditableFields = {
  code: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.code.label" as const,
    description: "fields.departmentCode.description" as const,
    placeholder: "fields.departmentCode.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(30).optional(),
  }),
  parentId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.parentId.label" as const,
    description: "fields.parentId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("../list/definition")).default.GET,
    labelField: "name",
  }),
  managerEmployeeId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.managerEmployeeId.label" as const,
    description: "fields.managerEmployeeId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: async (): Promise<CreateApiEndpointAny> =>
      (await import("../../employee/list/definition")).default.GET,
    labelField: "name",
  }),
  createDimension: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "fields.createDimension.label" as const,
    description: "fields.createDimension.description" as const,
    columns: 12,
    schema: z.boolean().optional(),
  }),
};

export const departmentSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.department" as const,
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
      schema: z.string().nullable(),
    }),
    dimensionId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.dimensionId" as const,
      schema: z.uuid().nullable(),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isActive.label" as const,
      schema: z.boolean(),
    }),
  },
});

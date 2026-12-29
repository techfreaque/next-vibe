/**
 * Shared project field declarations
 * Editable fields used by create and update, and the saved summary returned
 * by create, update and archive. On update, undefined keeps a stored value
 * and an empty text clears it.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  FieldDataType,
  LayoutType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import {
  objectField,
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import {
  ProjectBillingModeDB,
  ProjectBillingModeOptions,
  ProjectStatusDB,
  ProjectStatusOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { projectsDateSchema } from "../../shared/definition-shared";

const partnerListEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/contacts/partner/list/definition")).default.GET;
const employeeListEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("@/hr/employee/list/definition")).default.GET;

export const projectEditableFields = {
  code: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.code.label" as const,
    description: "fields.code.description" as const,
    placeholder: "fields.code.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(40).optional(),
  }),
  partnerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.partnerId.label" as const,
    description: "fields.partnerId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: partnerListEndpoint,
    labelField: "name",
  }),
  managerEmployeeId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.managerEmployeeId.label" as const,
    description: "fields.managerEmployeeId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: employeeListEndpoint,
    labelField: "name",
  }),
  billingMode: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.billingMode.label" as const,
    description: "fields.billingMode.description" as const,
    columns: 4,
    options: ProjectBillingModeOptions,
    schema: z.enum(ProjectBillingModeDB).optional(),
  }),
  hourlyRate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.hourlyRate.label" as const,
    description: "fields.hourlyRate.description" as const,
    placeholder: "fields.hourlyRate.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
  }),
  currency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.CURRENCY_SELECT,
    label: "fields.currency.label" as const,
    description: "fields.currency.description" as const,
    placeholder: "fields.currency.placeholder" as const,
    columns: 4,
    schema: z.enum(CurrenciesArr).optional(),
  }),
  fixedPrice: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.fixedPrice.label" as const,
    description: "fields.fixedPrice.description" as const,
    placeholder: "fields.fixedPrice.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(100_000_000).nullable().optional(),
  }),
  budgetHours: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.budgetHours.label" as const,
    description: "fields.budgetHours.description" as const,
    placeholder: "fields.budgetHours.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(1_000_000).nullable().optional(),
  }),
  startDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.startDate.label" as const,
    description: "fields.startDate.description" as const,
    columns: 4,
    schema: projectsDateSchema.nullable().optional(),
  }),
  endDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.endDate.label" as const,
    description: "fields.endDate.description" as const,
    columns: 4,
    schema: projectsDateSchema.nullable().optional(),
  }),
  description: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.description.label" as const,
    description: "fields.description.description" as const,
    placeholder: "fields.description.placeholder" as const,
    columns: 12,
    schema: z.string().max(4000).optional(),
  }),
};

export const projectStatusField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.SELECT,
  label: "fields.status.label" as const,
  description: "fields.status.description" as const,
  columns: 4,
  options: ProjectStatusOptions,
  schema: z.enum(ProjectStatusDB).optional(),
});

/** Saved project returned by create, update and archive. */
export const projectSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.project" as const,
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
    status: responseField(scopedTranslation, {
      type: WidgetType.BADGE,
      text: "fields.status.label" as const,
      options: ProjectStatusOptions,
      schema: z.enum(ProjectStatusDB),
    }),
    dimensionId: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "response.dimensionId" as const,
      schema: z.uuid().nullable(),
    }),
  },
});

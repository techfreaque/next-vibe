/**
 * Shared employee field declarations
 * Editable fields used by create and update, and the saved summary returned
 * by create, update and archive. On update, undefined keeps a stored value
 * and an empty string clears it.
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

import {
  EmploymentTypeDB,
  EmploymentTypeOptions,
  WorkWeekdayDB,
  WorkWeekdayOptions,
} from "../../enum";
import { scopedTranslation } from "../../i18n";
import { hrDateSchema } from "../../shared/definition-shared";

const departmentListEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("../../department/list/definition")).default.GET;
const employeeListEndpoint = async (): Promise<CreateApiEndpointAny> =>
  (await import("../list/definition")).default.GET;

/** Fields every member may read (the directory). */
export const employeeDirectoryFields = {
  employeeNumber: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.employeeNumber.label" as const,
    description: "fields.employeeNumber.description" as const,
    placeholder: "fields.employeeNumber.placeholder" as const,
    columns: 4,
    schema: z.string().trim().max(50).optional(),
  }),
  jobTitle: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.jobTitle.label" as const,
    description: "fields.jobTitle.description" as const,
    placeholder: "fields.jobTitle.placeholder" as const,
    columns: 8,
    schema: z.string().trim().max(120).optional(),
  }),
  departmentId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.departmentId.label" as const,
    description: "fields.departmentId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: departmentListEndpoint,
    labelField: "name",
  }),
  managerId: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.managerId.label" as const,
    description: "fields.managerId.description" as const,
    columns: 6,
    schema: z.uuid().nullable().optional(),
    listEndpoint: employeeListEndpoint,
    labelField: "name",
  }),
  employmentType: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.SELECT,
    label: "fields.employmentType.label" as const,
    description: "fields.employmentType.description" as const,
    columns: 4,
    options: EmploymentTypeOptions,
    schema: z.enum(EmploymentTypeDB).optional(),
  }),
  weeklyHours: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.weeklyHours.label" as const,
    description: "fields.weeklyHours.description" as const,
    placeholder: "fields.weeklyHours.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(168).nullable().optional(),
  }),
  startDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.startDate.label" as const,
    description: "fields.employeeStartDate.description" as const,
    columns: 4,
    schema: hrDateSchema.nullable().optional(),
  }),
  endDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "fields.endDate.label" as const,
    description: "fields.employeeEndDate.description" as const,
    columns: 4,
    schema: hrDateSchema.nullable().optional(),
  }),
  workEmail: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.EMAIL,
    label: "fields.workEmail.label" as const,
    description: "fields.workEmail.description" as const,
    placeholder: "fields.workEmail.placeholder" as const,
    columns: 6,
    schema: z.union([z.email(), z.literal("")]).optional(),
  }),
  workPhone: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.workPhone.label" as const,
    description: "fields.workPhone.description" as const,
    placeholder: "fields.workPhone.placeholder" as const,
    columns: 6,
    schema: z.string().trim().max(50).optional(),
  }),
  country: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.COUNTRY_SELECT,
    label: "fields.country.label" as const,
    description: "fields.country.description" as const,
    placeholder: "fields.country.placeholder" as const,
    columns: 4,
    schema: z
      .string()
      .trim()
      .regex(/^([A-Za-z]{2})?$/)
      .optional(),
  }),
  workWeek: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.MULTISELECT,
    label: "fields.workWeek.label" as const,
    description: "fields.workWeek.description" as const,
    options: WorkWeekdayOptions,
    schema: z.array(z.enum(WorkWeekdayDB)).max(WorkWeekdayDB.length).optional(),
  }),
  extraWorkDays: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT_ARRAY,
    label: "fields.extraWorkDays.label" as const,
    description: "fields.extraWorkDays.description" as const,
    schema: z.array(z.iso.date()).optional(),
  }),
  daysOff: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT_ARRAY,
    label: "fields.daysOff.label" as const,
    description: "fields.daysOff.description" as const,
    schema: z.array(z.iso.date()).optional(),
  }),
  loginEmail: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.EMAIL,
    label: "fields.loginEmail.label" as const,
    description: "fields.loginEmail.description" as const,
    placeholder: "fields.loginEmail.placeholder" as const,
    columns: 8,
    schema: z.union([z.email(), z.literal("")]).optional(),
  }),
};

/** Private fields: OWNER, ADMIN and ACCOUNTANT only. */
export const employeePrivateFields = {
  iban: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "fields.iban.label" as const,
    description: "fields.iban.description" as const,
    placeholder: "fields.iban.placeholder" as const,
    columns: 8,
    schema: z.string().trim().max(42).optional(),
  }),
  hourlyCost: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.NUMBER,
    label: "fields.hourlyCost.label" as const,
    description: "fields.hourlyCost.description" as const,
    placeholder: "fields.hourlyCost.placeholder" as const,
    columns: 4,
    schema: z.coerce.number().min(0).max(100_000).nullable().optional(),
  }),
  notes: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "fields.notes.label" as const,
    description: "fields.notes.description" as const,
    placeholder: "fields.notes.placeholder" as const,
    columns: 12,
    schema: z.string().max(4000).optional(),
  }),
};

/** Saved employee returned by create, update and archive. */
export const employeeSummaryResponse = objectField(scopedTranslation, {
  type: WidgetType.CONTAINER,
  title: "response.employee" as const,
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
    jobTitle: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.jobTitle.label" as const,
      schema: z.string().nullable(),
    }),
    isActive: responseField(scopedTranslation, {
      type: WidgetType.TEXT,
      label: "fields.isActive.label" as const,
      schema: z.boolean(),
    }),
  },
});

export type EmployeeSummary = {
  id: string;
  companyId: string;
  name: string;
  jobTitle: string | null;
  isActive: boolean;
};

import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { scopedTranslation } from "../i18n";
import { recordYearSchema } from "./period";

export const taxRecordRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const taxRecordErrors = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "errors.invalid",
    description: "errors.invalid",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "errors.forbidden",
    description: "errors.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "errors.methodRequired",
    description: "errors.methodRequired",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "errors.methodConflict",
    description: "errors.methodConflict",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "errors.server",
    description: "errors.server",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "errors.unsaved",
    description: "errors.unsaved",
  },
} as const;

export const companyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
  label: "fields.company",
  schema: z.uuid(),
  includeInCacheKey: true,
});

export const yearField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.year",
  schema: recordYearSchema.default(() => new Date().getUTCFullYear()),
  includeInCacheKey: true,
});

export const referenceSchema = z.string().trim().min(1).max(240);
export const exampleCompany = "00000000-0000-4000-8000-000000000001";

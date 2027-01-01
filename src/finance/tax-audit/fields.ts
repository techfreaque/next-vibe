import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import {
  requestField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingAllowedRoles } from "@/chart-of-accounts/shared/allowed-roles";

import { scopedTranslation, type TaxAuditKey } from "./i18n";

export const exampleCompany = "00000000-0000-4000-8000-000000000001";

const error = <TKey extends TaxAuditKey>(
  key: TKey,
): { title: TKey; description: TKey } => ({ title: key, description: key });

export const common = {
  scopedTranslation,
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tag"],
  allowedRoles: accountingAllowedRoles,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: error("errorInvalid"),
    [EndpointErrorTypes.UNAUTHORIZED]: error("errorForbidden"),
    [EndpointErrorTypes.FORBIDDEN]: error("errorForbidden"),
    [EndpointErrorTypes.NOT_FOUND]: error("errorNotFound"),
    [EndpointErrorTypes.CONFLICT]: error("errorInvalid"),
    [EndpointErrorTypes.SERVER_ERROR]: error("errorServer"),
    [EndpointErrorTypes.NETWORK_ERROR]: error("errorServer"),
    [EndpointErrorTypes.UNKNOWN_ERROR]: error("errorServer"),
    [EndpointErrorTypes.UNSAVED_CHANGES]: error("errorUnsaved"),
  },
} as const;

export const companyField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  listEndpoint: async () =>
    (await import("@/companies/list/definition")).default.GET,
  labelField: "name",
  label: "company",
  schema: z.uuid(),
});

/** The year a business year starts in; the last full one when left out. */
export const yearField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  presentation: "year",
  label: "year",
  schema: z.coerce
    .number()
    .int()
    .min(2000)
    .max(2100)
    .default(() => new Date().getUTCFullYear() - 1),
});

export function output<TKey extends TaxAuditKey, TSchema extends z.ZodType>(
  label: TKey,
  schema: TSchema,
): {
  type: WidgetType.TEXT;
  label: TKey;
  schema: TSchema;
  schemaType: "primitive";
  usage: { response: true };
} {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

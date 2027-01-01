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

import { reportDay, reportPeriodRange } from "@/finance/report-period";

import { accountingAllowedRoles } from "../shared/allowed-roles";
import { accountingDateSchema } from "../shared/calendar-date";
import { type DatevKey, scopedTranslation } from "./i18n";

export const exampleCompany = "00000000-0000-4000-8000-000000000001";

export const common = {
  scopedTranslation,
  category: "accounting",
  subCategory: "Ledger",
  tags: ["tag"],
  allowedRoles: accountingAllowedRoles,
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errorInvalid",
      description: "errorInvalid",
    },
    [EndpointErrorTypes.UNAUTHORIZED]: {
      title: "errorForbidden",
      description: "errorForbidden",
    },
    [EndpointErrorTypes.FORBIDDEN]: {
      title: "errorForbidden",
      description: "errorForbidden",
    },
    [EndpointErrorTypes.NOT_FOUND]: {
      title: "errorNotFound",
      description: "errorNotFound",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "blocked",
      description: "blocked",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
      title: "errorServer",
      description: "errorServer",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errorServer",
      description: "errorServer",
    },
    [EndpointErrorTypes.UNKNOWN_ERROR]: {
      title: "errorServer",
      description: "errorServer",
    },
    [EndpointErrorTypes.UNSAVED_CHANGES]: {
      title: "errorUnsaved",
      description: "errorUnsaved",
    },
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

export const fromField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.DATE,
  label: "from",
  schema: accountingDateSchema.prefault(() =>
    reportDay(reportPeriodRange("lastMonth").from),
  ),
});

export const toField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.DATE,
  label: "to",
  schema: accountingDateSchema.prefault(() =>
    reportDay(reportPeriodRange("lastMonth").to),
  ),
});

export function output<TKey extends DatevKey, TSchema extends z.ZodType>(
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

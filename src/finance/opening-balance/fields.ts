import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

import { accountingDateSchema } from "@/chart-of-accounts/shared/calendar-date";

import { scopedTranslation } from "./i18n";
import {
  MAX_REASON_CHARS,
  MAX_TABLE_CHARS,
  OPEN_ITEMS_TEMPLATE,
  TRIAL_BALANCE_TEMPLATE,
} from "./model";

export const exampleCompany = "00000000-0000-4000-8000-000000000001";
export const exampleImport = "00000000-0000-4000-8000-000000000002";
export const exampleEntry = "00000000-0000-4000-8000-000000000003";

export const common = {
  scopedTranslation,
  category: "finance",
  tags: ["tag"],
  allowedRoles: [
    UserRole.ADMIN,
    UserRole.CUSTOMER,
    UserRole.PARTNER_ADMIN,
    UserRole.PARTNER_EMPLOYEE,
  ],
  errorTypes: {
    [EndpointErrorTypes.VALIDATION_FAILED]: {
      title: "errors.validation",
      description: "errors.validation",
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
      title: "errors.notFound",
      description: "errors.notFound",
    },
    [EndpointErrorTypes.CONFLICT]: {
      title: "errors.conflict",
      description: "errors.conflict",
    },
    [EndpointErrorTypes.NETWORK_ERROR]: {
      title: "errors.server",
      description: "errors.server",
    },
    [EndpointErrorTypes.SERVER_ERROR]: {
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

/** Request fields shared by preview and apply: the same input, checked twice. */
export const openingInputFields = {
  companyId: companyField,
  goLiveDate: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.DATE,
    label: "goLiveDate",
    description: "goLiveHelp",
    schema: accountingDateSchema,
  }),
  trialBalance: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "trialBalance",
    description: "trialBalanceHelp",
    schema: z.string().min(1).max(MAX_TABLE_CHARS),
  }),
  openItems: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXTAREA,
    label: "openItems",
    description: "openItemsHelp",
    schema: z.string().max(MAX_TABLE_CHARS).optional(),
  }),
  acceptDifference: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label: "acceptDifference",
    description: "acceptDifferenceHelp",
    schema: z.boolean().optional(),
  }),
  differenceReason: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label: "differenceReason",
    schema: z.string().max(MAX_REASON_CHARS).optional(),
  }),
};

export const exampleInput = {
  companyId: exampleCompany,
  goLiveDate: "2027-01-01",
  trialBalance: TRIAL_BALANCE_TEMPLATE,
  openItems: OPEN_ITEMS_TEMPLATE,
} as const;

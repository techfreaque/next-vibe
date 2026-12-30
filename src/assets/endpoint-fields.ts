import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import {
  EndpointErrorTypes,
  FieldDataType,
  WidgetType,
} from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import {
  requestField,
  requestUrlPathParamsField,
  responseField,
} from "next-vibe/unified-ui/_shared/utils-i18n";
import type { TextWidgetConfig } from "next-vibe/unified-ui/widgets/display-only/text/types";
import type { EntityPickerFieldWidgetConfig } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/types";
import type { TextFieldWidgetConfig } from "next-vibe/unified-ui/widgets/form-fields/text-field/types";
import { z } from "zod";

import { AssetStatusDB, AssetStatusOptions } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  acquisitionCostSchema,
  assetCurrencySchema,
  assetDateSchema,
  assetIdSchema,
  assetNameSchema,
  assetRevisionSchema,
  inventoryNumberSchema,
} from "./schema";

type FieldLabel = Extract<
  (typeof scopedTranslation)["ScopedTranslationKey"],
  `fields.${string}`
>;
type FormatKey = Extract<
  (typeof scopedTranslation)["ScopedTranslationKey"],
  `format.${string}`
>;

type RequestUsage = { request: "data"; response?: never };
type ResponseUsage = { request?: never; response: true };

export function assetTextInput<
  TKey extends FieldLabel,
  TSchema extends z.ZodType<string | undefined>,
>(
  label: TKey,
  schema: TSchema,
  description?: FormatKey,
): TextFieldWidgetConfig<TKey | FormatKey, TSchema, RequestUsage> & {
  fieldType: FieldDataType.TEXT;
  label: TKey;
} {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label,
    description,
    schema,
  });
}

export function assetTextOutput<
  TKey extends FieldLabel,
  TSchema extends z.ZodType<string | null>,
>(
  label: TKey,
  schema: TSchema,
): TextWidgetConfig<TKey, TSchema, ResponseUsage, "primitive"> & {
  label: TKey;
} {
  return responseField(scopedTranslation, {
    type: WidgetType.TEXT,
    label,
    schema,
  });
}

export function assetCompanyField<
  TSchema extends z.ZodType<string | undefined>,
>(
  schema: TSchema,
): EntityPickerFieldWidgetConfig<"fields.companyId", TSchema, RequestUsage> & {
  includeInCacheKey: true;
} {
  return requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.ENTITY_PICKER,
    label: "fields.companyId",
    includeInCacheKey: true,
    schema,
    listEndpoint: async () =>
      (await import("@/companies/list/definition")).default.GET,
    labelField: "name",
  });
}

export const assetIdField = requestUrlPathParamsField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.ENTITY_PICKER,
  label: "fields.name",
  schema: assetIdSchema,
  listEndpoint: async (): Promise<CreateApiEndpointAny> =>
    (await import("./list/definition")).default.GET,
  labelField: "name",
});

export const assetStatusField = responseField(scopedTranslation, {
  type: WidgetType.BADGE,
  label: "fields.status",
  enumOptions: AssetStatusOptions,
  schema: z.enum(AssetStatusDB),
});

export const revisionField = requestField(scopedTranslation, {
  type: WidgetType.FORM_FIELD,
  fieldType: FieldDataType.NUMBER,
  label: "fields.revision",
  schema: assetRevisionSchema,
  hidden: true,
});

export const assignmentFields = {
  name: assetTextInput("fields.name", assetNameSchema),
  location: assetTextInput(
    "fields.location",
    z.string().trim().max(160).optional(),
  ),
  responsiblePerson: assetTextInput(
    "fields.responsiblePerson",
    z.string().trim().max(160).optional(),
  ),
};

export const acquisitionFields = {
  inventoryNumber: assetTextInput(
    "fields.inventoryNumber",
    inventoryNumberSchema,
  ),
  acquisitionCost: assetTextInput(
    "fields.acquisitionCost",
    acquisitionCostSchema,
    "format.amount",
  ),
  currency: requestField(scopedTranslation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.CURRENCY_SELECT,
    label: "fields.currency",
    schema: assetCurrencySchema,
  }),
  acquiredOn: assetTextInput("fields.acquiredOn", assetDateSchema),
};

export const assetWriteResult = assetTextOutput("fields.id", assetIdSchema);

export const assetRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const exampleCompanyId = "00000000-0000-4000-8000-000000000001";
export const exampleAssetId = "00000000-0000-4000-8000-000000000002";

export const exampleAcquisition = {
  inventoryNumber: "FA-001",
  name: "Workshop drill",
  location: "Workshop",
  responsiblePerson: "Alex Novak",
  acquisitionCost: "1250.00",
  currency: "EUR",
  acquiredOn: "2026-01-03",
};

export const assetErrorTypes = {
  [EndpointErrorTypes.VALIDATION_FAILED]: {
    title: "feedback.validation",
    description: "feedback.validation",
  },
  [EndpointErrorTypes.UNAUTHORIZED]: {
    title: "feedback.signIn",
    description: "feedback.signIn",
  },
  [EndpointErrorTypes.FORBIDDEN]: {
    title: "feedback.forbidden",
    description: "feedback.forbidden",
  },
  [EndpointErrorTypes.NOT_FOUND]: {
    title: "feedback.missing",
    description: "feedback.missing",
  },
  [EndpointErrorTypes.CONFLICT]: {
    title: "feedback.state",
    description: "feedback.stale",
  },
  [EndpointErrorTypes.SERVER_ERROR]: {
    title: "feedback.error",
    description: "feedback.error",
  },
  [EndpointErrorTypes.NETWORK_ERROR]: {
    title: "feedback.network",
    description: "feedback.network",
  },
  [EndpointErrorTypes.UNKNOWN_ERROR]: {
    title: "feedback.error",
    description: "feedback.error",
  },
  [EndpointErrorTypes.UNSAVED_CHANGES]: {
    title: "feedback.unsaved",
    description: "feedback.unsaved",
  },
} as const;

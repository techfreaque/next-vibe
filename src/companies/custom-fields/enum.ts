/**
 * Custom field enums: which records a company field extends and how its
 * value is entered. Stored values are the translation keys.
 *
 * Client-safe: no db or server-only imports.
 */

import type { CustomColumnKind } from "next-vibe/core/definition/custom-columns";
import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: CustomFieldEntity,
  options: CustomFieldEntityOptions,
  Value: CustomFieldEntityValue,
} = createEnumOptions(scopedTranslation, {
  CONTACT_PARTNER: "enums.entity.contactPartner",
  PRODUCT: "enums.entity.product",
  PROJECT: "enums.entity.project",
});

export const {
  enum: CustomFieldType,
  options: CustomFieldTypeOptions,
  Value: CustomFieldTypeValue,
} = createEnumOptions(scopedTranslation, {
  TEXT: "enums.fieldType.text",
  NUMBER: "enums.fieldType.number",
  DATE: "enums.fieldType.date",
  BOOLEAN: "enums.fieldType.boolean",
  CHOICE: "enums.fieldType.choice",
});

export const {
  enum: CustomFieldStatusFilter,
  options: CustomFieldStatusFilterOptions,
  Value: CustomFieldStatusFilterValue,
} = createEnumOptions(scopedTranslation, {
  ACTIVE: "enums.status.active",
  ARCHIVED: "enums.status.archived",
  ALL: "enums.status.all",
});

// DB enum arrays for Drizzle (stored values are the enum translation keys)
export const CustomFieldEntityDB = [
  CustomFieldEntity.CONTACT_PARTNER,
  CustomFieldEntity.PRODUCT,
  CustomFieldEntity.PROJECT,
] as const;

export const CustomFieldTypeDB = [
  CustomFieldType.TEXT,
  CustomFieldType.NUMBER,
  CustomFieldType.DATE,
  CustomFieldType.BOOLEAN,
  CustomFieldType.CHOICE,
] as const;

export const CustomFieldStatusFilterDB = [
  CustomFieldStatusFilter.ACTIVE,
  CustomFieldStatusFilter.ARCHIVED,
  CustomFieldStatusFilter.ALL,
] as const;

/** How a stored field type renders in a collection view. */
export const CUSTOM_FIELD_KIND: Record<
  typeof CustomFieldTypeValue,
  CustomColumnKind
> = {
  [CustomFieldType.TEXT]: "text",
  [CustomFieldType.NUMBER]: "number",
  [CustomFieldType.DATE]: "date",
  [CustomFieldType.BOOLEAN]: "boolean",
  [CustomFieldType.CHOICE]: "choice",
};

/** Custom fields one company may define per record type. */
export const CUSTOM_FIELDS_MAX_PER_ENTITY = 50;

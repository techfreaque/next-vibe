import { FieldDataType, WidgetType } from "next-vibe/core/definition/enums";
import { UserRole } from "next-vibe/identity/roles/enum";
import { requestField } from "next-vibe/unified-ui/_shared/utils-i18n";
import { z } from "zod";

export const newsletterWorkspaceRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
  UserRole.AI_TOOL_OFF,
] as const;

interface ScopeField<TKey extends string, TKind, TSchema> {
  type: WidgetType.FORM_FIELD;
  fieldType: TKind;
  label: TKey;
  hidden: true;
  includeInCacheKey: true;
  schema: TSchema;
  usage: { request: "data"; response?: never };
  schemaType: "primitive";
}

export function newsletterCompanyField<
  TST extends { ScopedTranslationKey: string },
>(
  translation: TST,
  label: TST["ScopedTranslationKey"],
): ScopeField<
  TST["ScopedTranslationKey"],
  FieldDataType.TEXT,
  z.ZodOptional<z.ZodUUID>
> {
  return requestField(translation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.TEXT,
    label,
    hidden: true,
    includeInCacheKey: true,
    schema: z.uuid().optional(),
  });
}

export function platformNewsletterField<
  TST extends { ScopedTranslationKey: string },
>(
  translation: TST,
  label: TST["ScopedTranslationKey"],
): ScopeField<
  TST["ScopedTranslationKey"],
  FieldDataType.BOOLEAN,
  z.ZodOptional<z.ZodBoolean>
> {
  return requestField(translation, {
    type: WidgetType.FORM_FIELD,
    fieldType: FieldDataType.BOOLEAN,
    label,
    hidden: true,
    includeInCacheKey: true,
    schema: z.boolean().optional(),
  });
}

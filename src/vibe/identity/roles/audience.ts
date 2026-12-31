import type { CountryLanguage } from "../../core/i18n/core/config";
import { UserPermissionRole, type UserPermissionRoleValue } from "./enum";
import { scopedTranslation } from "./i18n";

/** Whom a rule of an administrator can be limited to. */
export const AUDIENCE_ROLES = [
  UserPermissionRole.PUBLIC,
  UserPermissionRole.CUSTOMER,
  UserPermissionRole.PARTNER_EMPLOYEE,
  UserPermissionRole.PARTNER_ADMIN,
  UserPermissionRole.ADMIN,
] as const;
export type AudienceRole = typeof UserPermissionRoleValue;

const LABELS = {
  [UserPermissionRole.PUBLIC]: "audience.public",
  [UserPermissionRole.CUSTOMER]: "audience.customer",
  [UserPermissionRole.PARTNER_EMPLOYEE]: "audience.partnerEmployee",
  [UserPermissionRole.PARTNER_ADMIN]: "audience.partnerAdmin",
  [UserPermissionRole.ADMIN]: "audience.admin",
} as const satisfies Record<AudienceRole, string>;

/** Who that is, in words that fit a shop, a company and a town alike. */
export function audienceLabel(
  role: AudienceRole,
  locale: CountryLanguage,
): string {
  return scopedTranslation.scopedT(locale).t(LABELS[role]);
}

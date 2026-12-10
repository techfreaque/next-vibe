/**
 * Platform roles that may open company records and company-scoped settings. Company roles (owner, admin,
 * accountant, member, viewer) are checked in the repositories, so a user only
 * ever reaches the companies they belong to.
 */

import { UserRole } from "next-vibe/identity/roles/enum";

export const companyAllowedRoles = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

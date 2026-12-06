import { UserRole } from "next-vibe/identity/roles/enum";

import { CompanyMemberRole } from "@/companies/enum";

export const journalCompanyActors = [
  UserRole.ADMIN,
  UserRole.CUSTOMER,
  UserRole.PARTNER_ADMIN,
  UserRole.PARTNER_EMPLOYEE,
] as const;

export const journalTemplateReadRole = CompanyMemberRole.VIEWER;
export function canWriteJournal(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

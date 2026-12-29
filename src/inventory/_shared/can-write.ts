import { CompanyMemberRole } from "@/companies/enum";

/** Who may receive, count and take out goods; everybody else reads. */
export function canWriteInventory(role: string): boolean {
  return (
    role === CompanyMemberRole.OWNER ||
    role === CompanyMemberRole.ADMIN ||
    role === CompanyMemberRole.ACCOUNTANT
  );
}

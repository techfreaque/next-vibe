import { CompanyMemberRole } from "@/companies/enum";

const EDITORS: ReadonlySet<string> = new Set([
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
]);

/** Members who may create and change the categories of a company. */
export function mayEditCategories(role: string): boolean {
  return EDITORS.has(role);
}

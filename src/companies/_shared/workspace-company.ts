import type { CompanyMemberRoleValue } from "../enum";

export interface WorkspaceCompany {
  id: string;
  name: string;
  currency: string | null;
  /** Where the company sits, as a code; new addresses start with it. */
  country?: string | null;
  role?: typeof CompanyMemberRoleValue;
  /** False only when the company has no booking, invoice, bill or bank line. */
  hasRecords?: boolean;
}

export const WORKSPACE_COMPANY_COOKIE = "erp-workspace-company";

export function workspaceCompanyCookieName(userId: string): string {
  return `${WORKSPACE_COMPANY_COOKIE}.${userId}`;
}

export function readWorkspaceCompanyCookie(
  value: string | undefined,
  userId: string,
): string | undefined {
  const [owner, companyId] = value?.split(".") ?? [];
  return owner === userId && companyId ? companyId : undefined;
}

export function resolveWorkspaceCompany(
  companies: readonly WorkspaceCompany[],
  preferredId: string | undefined,
): WorkspaceCompany | undefined {
  return companies.find(({ id }) => id === preferredId) ?? companies[0];
}

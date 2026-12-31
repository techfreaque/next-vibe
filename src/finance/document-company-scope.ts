import "server-only";

import { and, eq, inArray, type SQL } from "drizzle-orm";
import { db } from "next-vibe/database";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";

const documentManagerRoles = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
];

function activeMembership(userId: string, companyId?: string): SQL | undefined {
  return and(
    eq(companyMembers.userId, userId),
    activeCompanyOperationsMembership(),
    eq(companies.isActive, true),
    companyId ? eq(companies.id, companyId) : undefined,
  );
}

export function canManageCompanyDocuments(
  role: typeof CompanyMemberRoleValue,
): boolean {
  return documentManagerRoles.some((managerRole) => managerRole === role);
}

export async function getDocumentAccess(
  userId: string,
  scope: { companyId: string | null; userId?: string | null },
  tx?: Pick<typeof db, "select">,
): Promise<{ companyName: string | null; canManage: boolean } | null> {
  // A document without a company is the platform's own record for that user
  // (a checkout invoice): its user reads it, nobody edits, pays or voids it here.
  if (!scope.companyId) {
    return scope.userId === userId
      ? { companyName: null, canManage: false }
      : null;
  }

  const memberships = (tx ?? db)
    .select({ companyName: companies.name, role: companyMembers.role })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(activeMembership(userId, scope.companyId))
    .limit(1);
  const [member] = tx
    ? await memberships.for("share", { of: companyMembers })
    : await memberships;
  return member
    ? {
        companyName: member.companyName,
        canManage: canManageCompanyDocuments(member.role),
      }
    : null;
}

/** Whether this person may set a dashboard layout for the whole company. */
export async function managesCompany(
  userId: string | undefined,
  companyId: string | null | undefined,
): Promise<boolean> {
  if (!userId || !companyId) {
    return false;
  }
  const rows = await db
    .select({ role: companyMembers.role })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(
      and(
        activeMembership(userId, companyId),
        inArray(companyMembers.role, [
          CompanyMemberRole.OWNER,
          CompanyMemberRole.ADMIN,
        ]),
      ),
    )
    .limit(1);
  return rows.length > 0;
}

export async function getDocumentCompanies(
  userId: string,
  companyId?: string,
): Promise<
  {
    id: string;
    name: string;
    currency: string | null;
    country: string | null;
    role: typeof CompanyMemberRoleValue;
  }[]
> {
  return await db
    .select({
      id: companies.id,
      name: companies.name,
      currency: companies.currency,
      country: companies.country,
      role: companyMembers.role,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(activeMembership(userId, companyId));
}

export async function canManageDocumentsInCompanySelection(
  userId: string,
  companyId?: string,
): Promise<boolean> {
  const [member] = await db
    .select({ role: companyMembers.role })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(
      and(
        activeMembership(userId, companyId),
        inArray(companyMembers.role, documentManagerRoles),
      ),
    )
    .limit(1);
  return Boolean(member);
}

/**
 * A platform user may be named as a document's customer only when the caller
 * already shares that user's company (or is the user, or a platform admin):
 * documents resolve the customer's name and email on read and delivery, so an
 * arbitrary user id would disclose a stranger's contact details.
 */
export async function canNameUserAsCustomer(
  reader: Pick<typeof db, "select">,
  scope: {
    companyId: string;
    customerId: string;
    callerId: string;
    callerIsPlatformAdmin: boolean;
  },
): Promise<boolean> {
  if (scope.callerIsPlatformAdmin || scope.customerId === scope.callerId) {
    return true;
  }
  const [member] = await reader
    .select({ id: companyMembers.id })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(activeMembership(scope.customerId, scope.companyId))
    .limit(1);
  return Boolean(member);
}

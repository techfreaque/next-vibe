import "server-only";

import { and, asc, eq } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companies, companyMembers } from "../db";
import type { WorkspaceCompany } from "./workspace-company";

export async function listWorkspaceCompanies(
  userId: string,
): Promise<WorkspaceCompany[]> {
  const memberships = await listWorkspaceMemberships(userId);
  return memberships.map(({ id, name, currency, country }) => ({
    id,
    name,
    currency,
    country,
  }));
}

export function listWorkspaceMemberships(
  userId: string,
  companyId?: string,
): Promise<WorkspaceCompany[]> {
  return db
    .select({
      id: companies.id,
      name: companies.name,
      currency: companies.currency,
      country: companies.country,
      role: companyMembers.role,
    })
    .from(companyMembers)
    .innerJoin(companies, eq(companyMembers.companyId, companies.id))
    .where(
      and(
        eq(companyMembers.userId, userId),
        eq(companyMembers.isActive, true),
        eq(companies.isActive, true),
        companyId ? eq(companies.id, companyId) : undefined,
      ),
    )
    .orderBy(asc(companies.name), asc(companies.id));
}

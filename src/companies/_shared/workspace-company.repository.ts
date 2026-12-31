import "server-only";

import { and, asc, eq, exists, or } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import { db } from "next-vibe/database";
import { Environment } from "next-vibe/env/env-util";
import { cookies } from "next-vibe/ui/lib/headers";

import { journalEntries } from "@/chart-of-accounts/db";
import { bankStatementLines } from "@/finance/bank/db";
import { paymentBills, paymentInvoices } from "@/payment/db";

import { companies, companyMembers } from "../db";
import { DEMO_COMPANY_NAME } from "../demo-company";
import {
  readWorkspaceCompanyCookie,
  resolveWorkspaceCompany,
  WORKSPACE_COMPANY_COOKIE,
  type WorkspaceCompany,
  workspaceCompanyCookieName,
} from "./workspace-company";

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

/** The company somebody works in here: the one they chose last, or their first. */
export async function currentWorkspaceCompany(
  userId: string,
  memberships: readonly WorkspaceCompany[],
): Promise<WorkspaceCompany | undefined> {
  const store = await cookies();
  const savedId =
    store.get(workspaceCompanyCookieName(userId))?.value ??
    readWorkspaceCompanyCookie(
      store.get(WORKSPACE_COMPANY_COOKIE)?.value,
      userId,
    );
  const preferredId =
    savedId ??
    (coreEnv.NODE_ENV === Environment.DEVELOPMENT
      ? memberships.find(({ name }) => name === DEMO_COMPANY_NAME)?.id
      : undefined);
  return resolveWorkspaceCompany(memberships, preferredId);
}

/** The user's companies that hold at least one booking, invoice, bill or bank line. */
export async function listCompanyIdsWithRecords(
  userId: string,
): Promise<ReadonlySet<string>> {
  const rows = await db
    .select({ id: companyMembers.companyId })
    .from(companyMembers)
    .where(
      and(
        eq(companyMembers.userId, userId),
        eq(companyMembers.isActive, true),
        or(
          ...[
            journalEntries,
            bankStatementLines,
            paymentInvoices,
            paymentBills,
          ].map((records) =>
            exists(
              db
                .select({ id: records.id })
                .from(records)
                .where(eq(records.companyId, companyMembers.companyId)),
            ),
          ),
        ),
      ),
    );
  return new Set(rows.map(({ id }) => id));
}

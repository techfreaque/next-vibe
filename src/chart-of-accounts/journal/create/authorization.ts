import "server-only";

import { and, eq } from "drizzle-orm";

import { companies, companyMembers } from "@/companies/db";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "../../shared/ledger-write";
import { canWriteJournal } from "../templates/access";

export async function lockJournalWriteCompany(
  tx: LedgerTransaction,
  companyId: string,
  userId: string,
): ReturnType<typeof lockLedgerCompany> {
  const company = await lockLedgerCompany(tx, companyId);
  if (!company) {
    return undefined;
  }
  const [member] = await tx
    .select({ role: companyMembers.role })
    .from(companyMembers)
    .innerJoin(companies, eq(companies.id, companyMembers.companyId))
    .where(
      and(
        eq(companyMembers.companyId, companyId),
        eq(companyMembers.userId, userId),
        eq(companyMembers.isActive, true),
        eq(companies.isActive, true),
      ),
    )
    .for("share", { of: companyMembers });
  return member && canWriteJournal(member.role) ? company : undefined;
}

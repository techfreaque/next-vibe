/**
 * Disposable company for the expenses tests: members per role, a manager
 * and an employee with logins, a small SKR03-like chart (travel, meals,
 * input VAT, employee payables, bank, company card), an open period for
 * this year and a project dimension. Real database; cleanup removes
 * everything the fixture and the flows made.
 */

import { createHash } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { accountingPeriods, accountNodes } from "@/chart-of-accounts/db";
import { accountingDimensions } from "@/chart-of-accounts/dimensions/db";
import {
  AccountSubtype,
  AccountType,
  PeriodStatus,
} from "@/chart-of-accounts/enum";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { hrEmployees } from "@/hr/db";

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export interface ExpensesCompany {
  companyId: string;
  managerEmployeeId: string;
  workerEmployeeId: string;
  travelId: string;
  mealsId: string;
  vatId: string;
  payableId: string;
  bankId: string;
  cardId: string;
  dimensionId: string;
}

export async function createExpensesCompany(opts: {
  ownerUserId: string;
  name: string;
  managerUserId: string;
  workerUserId: string;
  members?: { userId: string; role: MemberRole }[];
  withPayable?: boolean;
}): Promise<ExpensesCompany | null> {
  const [company] = await db
    .insert(companies)
    .values({
      name: opts.name,
      type: CompanyType.B2B,
      ownerUserId: opts.ownerUserId,
      currency: "EUR",
      country: "DE",
      email: "expenses-test@example.com",
    })
    .returning({ id: companies.id });
  if (!company) {
    return null;
  }
  const companyId = company.id;
  await db.insert(companyMembers).values(
    [
      { userId: opts.ownerUserId, role: CompanyMemberRole.OWNER },
      { userId: opts.managerUserId, role: CompanyMemberRole.MEMBER },
      { userId: opts.workerUserId, role: CompanyMemberRole.MEMBER },
      ...(opts.members ?? []),
    ].map((member) => ({
      companyId,
      userId: member.userId,
      role: member.role,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    })),
  );
  const [manager] = await db
    .insert(hrEmployees)
    .values({ companyId, name: "Mara Boss", userId: opts.managerUserId })
    .returning({ id: hrEmployees.id });
  if (!manager) {
    return null;
  }
  const [worker] = await db
    .insert(hrEmployees)
    .values({
      companyId,
      name: "Tom Traveller",
      userId: opts.workerUserId,
      managerId: manager.id,
    })
    .returning({ id: hrEmployees.id });
  if (!worker) {
    return null;
  }

  const ids = {
    travelId: crypto.randomUUID(),
    mealsId: crypto.randomUUID(),
    vatId: crypto.randomUUID(),
    payableId: crypto.randomUUID(),
    bankId: crypto.randomUUID(),
    cardId: crypto.randomUUID(),
  };
  await db.insert(accountNodes).values([
    {
      id: ids.travelId,
      companyId,
      code: "4670",
      name: "Reisekosten Arbeitnehmer",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: ids.mealsId,
      companyId,
      code: "4650",
      name: "Bewirtungskosten",
      type: AccountType.EXPENSE,
      subtype: AccountSubtype.OPEX,
    },
    {
      id: ids.vatId,
      companyId,
      code: "1576",
      name: "Abziehbare Vorsteuer",
      type: AccountType.ASSET,
      subtype: AccountSubtype.VAT_RECEIVABLE,
    },
    {
      id: ids.payableId,
      companyId,
      code: "1700",
      name: "Sonstige Verbindlichkeiten (Auslagen Mitarbeiter)",
      type: AccountType.LIABILITY,
      subtype:
        opts.withPayable === false
          ? AccountSubtype.OTHER
          : AccountSubtype.EMPLOYEE_PAYABLE,
    },
    {
      id: ids.bankId,
      companyId,
      code: "1200",
      name: "Bank",
      type: AccountType.ASSET,
      subtype: AccountSubtype.BANK,
    },
    {
      id: ids.cardId,
      companyId,
      code: "1730",
      name: "Kreditkartenabrechnung",
      type: AccountType.LIABILITY,
      subtype: AccountSubtype.SHORT_TERM_DEBT,
    },
  ]);
  const year = new Date().getUTCFullYear();
  await db.insert(accountingPeriods).values({
    companyId,
    name: `FY ${year}`,
    startDate: new Date(Date.UTC(year, 0, 1)),
    endDate: new Date(Date.UTC(year, 11, 31)),
    status: PeriodStatus.OPEN,
  });
  const [dimension] = await db
    .insert(accountingDimensions)
    .values({
      companyId,
      dimensionType: "PROJECT",
      code: "FAIR",
      name: "Trade fair",
      createdByUserId: opts.ownerUserId,
    })
    .returning({ id: accountingDimensions.id });
  if (!dimension) {
    return null;
  }
  return {
    companyId,
    managerEmployeeId: manager.id,
    workerEmployeeId: worker.id,
    ...ids,
    dimensionId: dimension.id,
  };
}

/** Delete everything the fixture and the flow created. Safe to call twice. */
export async function deleteExpensesCompany(companyId: string): Promise<void> {
  const statements = [
    sql`delete from journal_line_dimensions where company_id = ${companyId}`,
    sql`delete from journal_entry_lines where journal_entry_id in (select id from journal_entries where company_id = ${companyId})`,
    sql`delete from journal_entries where company_id = ${companyId}`,
    sql`delete from record_attachments where company_id = ${companyId}`,
    sql`delete from expense_reports where company_id = ${companyId}`,
    sql`delete from accounting_dimensions where company_id = ${companyId}`,
    sql`delete from account_nodes where company_id = ${companyId}`,
    sql`delete from accounting_periods where company_id = ${companyId}`,
    sql`update hr_employees set manager_id = null where company_id = ${companyId}`,
    sql`delete from hr_employees where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}

/** A receipt file on the report, as the attachments upload stores it. */
export async function attachReceipt(
  companyId: string,
  reportId: string,
  userId: string,
): Promise<void> {
  const contents = Buffer.from(`%PDF-1.4 receipt ${crypto.randomUUID()}`);
  const digest = createHash("sha256").update(contents).digest("hex");
  await db.execute(sql`
    insert into record_attachments
      (company_id, record_type, record_id, filename, mime_type, length, sha256, contents, uploaded_by_user_id)
    values
      (${companyId}, 'enums.recordType.expenseReport', ${reportId}, 'receipt.pdf', 'application/pdf',
       ${contents.length}, ${digest}, decode(${contents.toString("hex")}, 'hex'), ${userId})
  `);
}

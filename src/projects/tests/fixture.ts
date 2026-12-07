/**
 * Disposable company for the Projects tests: the owner plus members per
 * role and a customer contact. Real database; cleanup removes everything the
 * fixture and the flow made (projects, hours, draft invoices, employees).
 */

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export async function createProjectsCompany(opts: {
  ownerUserId: string;
  name: string;
  members?: { userId: string; role: MemberRole }[];
}): Promise<{ companyId: string; partnerId: string } | null> {
  const [company] = await db
    .insert(companies)
    .values({
      name: opts.name,
      type: CompanyType.B2B,
      ownerUserId: opts.ownerUserId,
      currency: "EUR",
      country: "DE",
      email: "projects-test@example.com",
    })
    .returning({ id: companies.id });
  if (!company) {
    return null;
  }
  await db.insert(companyMembers).values([
    {
      companyId: company.id,
      userId: opts.ownerUserId,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    },
    ...(opts.members ?? []).map((member) => ({
      companyId: company.id,
      userId: member.userId,
      role: member.role,
      invitedByUserId: opts.ownerUserId,
      isActive: true,
    })),
  ]);
  const [partner] = await db
    .insert(contactPartners)
    .values({
      companyId: company.id,
      name: "Nordlicht Media GmbH",
      email: "billing@example.com",
      isCustomer: true,
    })
    .returning({ id: contactPartners.id });
  if (!partner) {
    return null;
  }
  return { companyId: company.id, partnerId: partner.id };
}

/** Delete everything the fixture and the flow created. Safe to call twice. */
export async function deleteProjectsCompany(companyId: string): Promise<void> {
  const statements = [
    sql`delete from timesheet_entries where company_id = ${companyId}`,
    sql`update project_tasks set parent_id = null where company_id = ${companyId}`,
    sql`delete from project_tasks where company_id = ${companyId}`,
    sql`delete from projects where company_id = ${companyId}`,
    sql`delete from payment_invoice_receipts where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    sql`delete from payment_invoice_lines where invoice_id in (select id from payment_invoices where company_id = ${companyId})`,
    sql`delete from payment_invoices where company_id = ${companyId}`,
    sql`delete from journal_entry_lines where journal_entry_id in (select id from journal_entries where company_id = ${companyId})`,
    sql`delete from journal_entries where company_id = ${companyId}`,
    sql`update hr_employees set manager_id = null where company_id = ${companyId}`,
    sql`delete from hr_employees where company_id = ${companyId}`,
    sql`delete from accounting_dimensions where company_id = ${companyId}`,
    sql`delete from contact_partners where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}

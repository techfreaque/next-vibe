/**
 * Disposable company for the CRM tests: an owner plus members per role.
 * Real database; cleanup removes everything the company and the flows made.
 */

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export async function createCrmCompany(opts: {
  ownerUserId: string;
  name: string;
  members?: { userId: string; role: MemberRole }[];
}): Promise<string | null> {
  const [company] = await db
    .insert(companies)
    .values({
      name: opts.name,
      type: CompanyType.B2B,
      ownerUserId: opts.ownerUserId,
      currency: "EUR",
      country: "DE",
      email: "crm-test@example.com",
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
  return company.id;
}

/** Delete everything the company and the CRM flows created. Safe twice. */
export async function deleteCrmCompany(companyId: string): Promise<void> {
  const statements = [
    sql`delete from crm_activities where company_id = ${companyId}`,
    sql`delete from crm_opportunities where company_id = ${companyId}`,
    sql`delete from crm_stages where company_id = ${companyId}`,
    sql`delete from payment_estimate_lines where estimate_id in (select id from payment_estimates where company_id = ${companyId})`,
    sql`delete from payment_estimates where company_id = ${companyId}`,
    sql`delete from contact_partners where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}

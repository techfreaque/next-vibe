/**
 * Disposable company for the HR tests: the owner plus members per role.
 * Real database; cleanup removes everything the fixture and the flow made.
 */

import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

type MemberRole = (typeof CompanyMemberRole)[keyof typeof CompanyMemberRole];

export async function createHrCompany(opts: {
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
      email: "hr-test@example.com",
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

/** Delete everything the fixture and the flow created. Safe to call twice. */
export async function deleteHrCompany(companyId: string): Promise<void> {
  const statements = [
    sql`delete from hr_time_off_requests where company_id = ${companyId}`,
    sql`delete from hr_time_off_allocations where company_id = ${companyId}`,
    sql`delete from hr_time_off_types where company_id = ${companyId}`,
    sql`update hr_employees set manager_id = null where company_id = ${companyId}`,
    sql`delete from hr_employees where company_id = ${companyId}`,
    sql`update hr_departments set parent_id = null where company_id = ${companyId}`,
    sql`delete from hr_departments where company_id = ${companyId}`,
    sql`delete from accounting_dimensions where company_id = ${companyId}`,
    sql`delete from company_members where company_id = ${companyId}`,
  ];
  for (const statement of statements) {
    await db.execute(statement);
  }
  await db.delete(companies).where(eq(companies.id, companyId));
}

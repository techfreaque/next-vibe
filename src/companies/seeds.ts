import { and, eq, inArray, ne } from "drizzle-orm";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { DEV_SEED_DEMO_USER_EMAIL } from "@/user/dev-seed-users";

import { companies, companyMembers } from "./db";
import { DEMO_COMPANY_NAME } from "./demo-company";
import {
  demoRecordId,
  findDemoAdmin,
  findDemoCompany,
} from "./demo-company.repository";
import { CompanyMemberRole, CompanyType } from "./enum";

export const priority = 80;

/** Dev users that work in the shared demo company as owners. */
const DEMO_CO_OWNER_EMAILS = [DEV_SEED_DEMO_USER_EMAIL, "user1@example.com"];

export async function dev(logger: EndpointLogger): Promise<void> {
  const adminId = await findDemoAdmin();
  if (!adminId) {
    logger.warn("Configured development admin is missing; skipping ERP demo");
    return;
  }
  const existing = await findDemoCompany(adminId);
  const companyId = existing?.id ?? demoRecordId(adminId, "company");
  const coOwners = await db
    .select({ id: users.id })
    .from(users)
    .where(inArray(users.email, DEMO_CO_OWNER_EMAILS));
  const ownerIds = [adminId, ...coOwners.map(({ id }) => id)];

  await db.transaction(async (tx) => {
    if (!existing) {
      await tx
        .insert(companies)
        .values({
          id: companyId,
          name: DEMO_COMPANY_NAME,
          type: CompanyType.B2B,
          ownerUserId: adminId,
          currency: "EUR",
          country: "DE",
          city: "Berlin",
          email: "accounts@demo-company.example",
          website: "https://demo-company.example",
        })
        .onConflictDoNothing();
    }

    await tx
      .insert(companyMembers)
      .values(
        ownerIds.map((userId) => ({
          companyId,
          userId,
          role: CompanyMemberRole.OWNER,
          joinedAt: new Date(),
        })),
      )
      .onConflictDoNothing();

    // Every dev owner sees exactly one "Demo Company": older empty copies
    // that dev users created for themselves are archived, so the workspace
    // switcher and seeded data always point at the same company.
    await tx
      .update(companies)
      .set({ isActive: false, updatedAt: new Date() })
      .where(
        and(
          eq(companies.name, DEMO_COMPANY_NAME),
          eq(companies.isActive, true),
          ne(companies.id, companyId),
          inArray(companies.ownerUserId, ownerIds),
        ),
      );
  });
  logger.debug("ERP demo company is ready", { companyId });
}

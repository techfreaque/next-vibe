import { and, eq } from "drizzle-orm";
import { users } from "next-vibe/identity/user/db";

import { companyMembers } from "../../../../db";

export const memberColumns = {
  id: companyMembers.id,
  userId: companyMembers.userId,
  email: users.email,
  name: users.publicName,
  role: companyMembers.role,
  isActive: companyMembers.isActive,
  joinedAt: companyMembers.joinedAt,
};

export function activeMemberScope(companyId: string): ReturnType<typeof and> {
  return and(
    eq(companyMembers.companyId, companyId),
    eq(companyMembers.isActive, true),
  );
}

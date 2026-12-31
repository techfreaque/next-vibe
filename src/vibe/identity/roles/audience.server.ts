import "server-only";

import { isWebsiteOn } from "../../core/installation-modules/store.server";
import { db } from "../../database";
import { userRoles } from "../user/db";
import { AUDIENCE_ROLES, type AudienceRole } from "./audience";
import { UserPermissionRole } from "./enum";

/** The groups somebody belongs to here. Guests only come through the website. */
export async function audienceRolesInUse(): Promise<AudienceRole[]> {
  const held = await db
    .selectDistinct({ role: userRoles.role })
    .from(userRoles);
  const inUse = new Set<string>([
    UserPermissionRole.CUSTOMER,
    UserPermissionRole.ADMIN,
    ...held.map(({ role }) => role),
  ]);
  const websiteOn = await isWebsiteOn();
  return AUDIENCE_ROLES.filter((role) =>
    role === UserPermissionRole.PUBLIC ? websiteOn : inUse.has(role),
  );
}

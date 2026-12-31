/**
 * The question pages are a preview: they answer on a dev server only. Every
 * page, picture, endpoint and list that would show them asks here first. The
 * release check reads this rule from the page (`pageGate`) and expects 404.
 */

import "server-only";

import { coreEnv } from "next-vibe/core/env";
import { Environment } from "next-vibe/env/env-util";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

/** Without a reader: what everybody sees. An admin reads the answers anywhere. */
export function refusedPagesOpen(reader?: JwtPayloadType): boolean {
  return (
    coreEnv.NODE_ENV === Environment.DEVELOPMENT ||
    (reader !== undefined &&
      !reader.isPublic &&
      reader.roles.includes(UserPermissionRole.ADMIN))
  );
}

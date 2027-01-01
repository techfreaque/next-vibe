import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

/**
 * Identity for demo user bubbles. It must be a guest: a placeholder signed-in
 * user makes their hooks (read-aloud voices) call private APIs with the
 * visitor's guest cookies, and the resulting 403 forces a page reload.
 */
export const STORY_DEMO_VISITOR: JWTPublicPayloadType = {
  isPublic: true,
  leadId: "00000000-0000-0000-0000-000000000000",
  roles: [UserPermissionRole.PUBLIC],
};

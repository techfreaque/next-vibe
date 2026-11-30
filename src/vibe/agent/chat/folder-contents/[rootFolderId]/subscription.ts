import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { ChannelKind } from "next-vibe/core/route/handler-realtime";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";

/** Root-level channel policy shared by the sidebar and the socket resolver. */
export function folderIdToChannelKind(
  user: JwtPayloadType | undefined,
  rootFolderId: DefaultFolderId,
): ChannelKind {
  if (!user) {
    return "deny";
  }
  switch (rootFolderId) {
    case DefaultFolderId.INCOGNITO:
      // Guests receive their own incognito events on their lead-scoped channel.
      return (user.isPublic ? user.leadId : user.id) ? "user" : "deny";
    case DefaultFolderId.PUBLIC:
    case DefaultFolderId.SHARED:
      return user.isPublic ? (user.leadId ? "resource" : "deny") : "resource";
    case DefaultFolderId.PRIVATE:
    case DefaultFolderId.BACKGROUND:
    case DefaultFolderId.REMOTE:
      return !user.isPublic && !!user.id ? "user" : "deny";
  }
}

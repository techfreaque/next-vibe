/**
 * Chat Folder Configuration
 * Default folder definitions and utilities
 */

import { EXECUTE_TOOL_ALIAS } from "next-vibe/execute-tool/constants";
import {
  type UserPermissionRoleValue,
  UserRole,
} from "next-vibe/identity/roles/enum";
import type { IconKey } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icons";

import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "../../core/execution-context";
import {
  AGENT_FOLLOW_ALIAS,
  AGENT_LIST_ALIAS,
  AGENT_SAY_ALIAS,
  AGENT_STOP_ALIAS,
} from "../ai-stream/run/constants";
import type { ChatTranslationKey } from "./i18n";
import { CHAT_THREADS_ALIAS } from "./threads/constants";
import { THREAD_MEDIA_LIST_ALIAS } from "./threads/media/constants";
import { SEARCH_MESSAGES_ALIAS } from "./threads/search-messages/constants";
import { SEARCH_THREADS_ALIAS } from "./threads/search-threads/constants";

/** Root folder options shared by the get/patch/delete rootFolderId SELECT fields. */
export const rootFolderIdOptions = [
  { value: DefaultFolderId.PRIVATE, label: "config.folders.private" as const },
  { value: DefaultFolderId.SHARED, label: "config.folders.shared" as const },
  { value: DefaultFolderId.PUBLIC, label: "config.folders.public" as const },
  {
    value: DefaultFolderId.BACKGROUND,
    label: "config.folders.background" as const,
  },
  {
    value: DefaultFolderId.INCOGNITO,
    label: "config.folders.incognito" as const,
  },
  { value: DefaultFolderId.REMOTE, label: "config.folders.remote" as const },
];

/**
 * Whether a chat in this folder works with the person's Cortex. An incognito
 * chat lives only in the browser, and everybody reads a public one.
 */
export function folderHasCortex(rootFolderId: DefaultFolderId): boolean {
  return (
    rootFolderId !== DefaultFolderId.INCOGNITO &&
    rootFolderId !== DefaultFolderId.PUBLIC
  );
}

/**
 * The one answer for every tool and prompt that touches Cortex files. Without
 * Cortex a tool opens none of them and stores what it makes as a file of the
 * chat. A run started from such a chat gets `memoryDisabled`.
 */
export function chatHasCortex(
  context: Pick<ToolExecutionContext, "rootFolderId" | "memoryDisabled">,
): boolean {
  return !context.memoryDisabled && folderHasCortex(context.rootFolderId);
}

/**
 * Tool IDs denied per folder type. Stacked onto deniedToolIds in stream-setup.
 * The Cortex tools are not listed: folderHasCortex decides about all of them.
 * Admin-only tools (campaign-starter, leads-import, etc.) are already gated by allowedRoles
 * and don't need explicit denial here.
 */
export const FOLDER_DENIED_TOOL_IDS: Partial<
  Record<DefaultFolderId, readonly string[]>
> = {
  [DefaultFolderId.INCOGNITO]: [
    // Task infrastructure - results can't route back to localStorage-only threads.
    // execute-tool itself stays ALLOWED: it is the only way the AI reaches
    // discoverable tools (generate_image, rename-thread, ...) and is loaded in
    // the default incognito tool set. Denying it made every such call fail
    // with "Forbidden" (prod 2026-11-14/16: "incognito refuses image
    // generation"), while the same tools stayed callable by name through the
    // fallback path, so the deny protected nothing. The async modes it could
    // open are blocked by FOLDER_BLOCKED_CALLBACK_MODES, and every denied
    // TARGET below is still refused by the execute-tool permission guard.
    AGENT_SAY_ALIAS,
    AGENT_STOP_ALIAS,
    AGENT_LIST_ALIAS,
    AGENT_FOLLOW_ALIAS,
    "await-task",
    "complete-task",
    "cron-create",
    "execute-task",
    "task-sync",
    // Incognito history lives only on the user's device; the tool lists saved
    // chats from the server. One deny keeps it out of the offered set, tool
    // discovery (tool-help) and execute-tool alike (prod lx3yVHS6J9sOwvhq:
    // models found it through discovery although the loader never offered it).
    THREAD_MEDIA_LIST_ALIAS,
  ],
  [DefaultFolderId.PUBLIC]: [
    // They find the person's private chats, and others read the answer.
    CHAT_THREADS_ALIAS,
    SEARCH_MESSAGES_ALIAS,
    SEARCH_THREADS_ALIAS,
    AGENT_SAY_ALIAS,
    AGENT_STOP_ALIAS,
    AGENT_LIST_ALIAS,
    AGENT_FOLLOW_ALIAS,
    // Everybody reads the answer: only tools offered by name, not every one of the writer.
    EXECUTE_TOOL_ALIAS,
    "await-task",
    "complete-task",
    "cron-create",
    "execute-task",
    "task-sync",
  ],
};

/**
 * Callback modes blocked per folder type. Enforced at schema injection
 * (AI never sees them) and execution time (defense in depth).
 */
export const FOLDER_BLOCKED_CALLBACK_MODES: Partial<
  Record<DefaultFolderId, readonly string[]>
> = {
  [DefaultFolderId.INCOGNITO]: ["detach", "wakeUp"],
  [DefaultFolderId.PUBLIC]: ["detach", "wakeUp"],
};

/**
 * Whether remote tools (instanceId__toolName) are allowed for this folder type.
 * Explicit false = blocked. Absent = allowed (default).
 */
export const FOLDER_ALLOWS_REMOTE_TOOLS: Partial<
  Record<DefaultFolderId, false>
> = {
  [DefaultFolderId.INCOGNITO]: false,
  [DefaultFolderId.PUBLIC]: false,
};

/**
 * Default folder configuration with all metadata
 * These folders are created automatically for all users
 */
export interface DefaultFolderConfig {
  /** Folder ID (string, not UUID) */
  id: DefaultFolderId;

  /** Translation key for folder name */
  translationKey: ChatTranslationKey;

  /** Icon identifier (lucide icon name or si icon name) */
  icon: IconKey;

  /** Display order (0-based) */
  order: number;

  /** Color identifier for UI theming */
  color: string;

  /** Default permission roles for folders in this root folder */
  /** Roles that can view/read this folder and its contents */
  rolesView: (typeof UserPermissionRoleValue)[];
  /** Roles that can edit folder and create subfolders */
  rolesManage: (typeof UserPermissionRoleValue)[];
  /** Roles that can create threads in this folder */
  rolesCreateThread: (typeof UserPermissionRoleValue)[];
  /** Roles that can post messages in threads */
  rolesPost: (typeof UserPermissionRoleValue)[];
  /** Roles that can moderate/hide content in this folder */
  rolesModerate: (typeof UserPermissionRoleValue)[];
  /** Roles that can delete content and manage permissions */
  rolesAdmin: (typeof UserPermissionRoleValue)[];
}

/**
 * Default folder configurations
 * Defines all system folders with their metadata
 * Keyed by folder ID for clean direct access
 */
export const DEFAULT_FOLDER_CONFIGS = {
  [DefaultFolderId.PRIVATE]: {
    id: DefaultFolderId.PRIVATE,
    translationKey: "config.folderTitles.private",
    icon: "lock",
    order: 0,
    color: "sky", // Softer blue for private/secure
    rolesView: [], // Owner only
    rolesManage: [], // Owner only
    rolesCreateThread: [], // Owner only
    rolesPost: [], // Owner only
    rolesModerate: [], // Owner only
    rolesAdmin: [], // Owner only
  },
  [DefaultFolderId.INCOGNITO]: {
    id: DefaultFolderId.INCOGNITO,
    translationKey: "config.folderTitles.incognito",
    icon: "shield-plus",
    order: 1,
    color: "purple", // Purple for incognito/private
    rolesView: [], // Local only
    rolesManage: [], // Local only
    rolesCreateThread: [], // Local only
    rolesPost: [], // Local only
    rolesModerate: [], // Local only
    rolesAdmin: [], // Local only
  },
  [DefaultFolderId.SHARED]: {
    id: DefaultFolderId.SHARED,
    translationKey: "config.folderTitles.shared",
    icon: "users",
    order: 2,
    color: "teal", // Collaborative teal for shared
    rolesView: [], // Will be set via share links
    rolesManage: [], // Will be set via share links
    rolesCreateThread: [], // Will be set via share links
    rolesPost: [], // Will be set via share links
    rolesModerate: [], // Will be set via share links
    rolesAdmin: [], // Will be set via share links
  },
  [DefaultFolderId.PUBLIC]: {
    id: DefaultFolderId.PUBLIC,
    translationKey: "config.folderTitles.public",
    icon: "1a",
    order: 3,
    color: "amber", // Premium gold/amber for public 1A
    rolesView: [UserRole.PUBLIC, UserRole.CUSTOMER, UserRole.ADMIN], // Visible to all
    rolesManage: [UserRole.ADMIN], // Only admins can manage folder
    rolesCreateThread: [UserRole.CUSTOMER, UserRole.ADMIN], // Signed-in users start threads; guests read only
    rolesPost: [UserRole.CUSTOMER, UserRole.ADMIN], // Signed-in users reply; guests read only
    rolesModerate: [UserRole.PARTNER_ADMIN, UserRole.ADMIN], // Moderators and admins can moderate
    rolesAdmin: [UserRole.ADMIN], // Only admins can delete
  },
  [DefaultFolderId.BACKGROUND]: {
    id: DefaultFolderId.BACKGROUND,
    translationKey: "config.folderTitles.background",
    icon: "clock",
    order: 4,
    color: "green", // Green for automated/background tasks
    rolesView: [UserRole.CUSTOMER, UserRole.ADMIN], // Customers see their own threads, admins see all
    rolesManage: [UserRole.ADMIN], // Only admins can manage the folder
    rolesCreateThread: [UserRole.CUSTOMER, UserRole.ADMIN], // Cron system creates on behalf of user
    rolesPost: [UserRole.CUSTOMER, UserRole.ADMIN], // Users can post in their own cron threads
    rolesModerate: [UserRole.ADMIN], // Only admins
    rolesAdmin: [UserRole.ADMIN], // Only admins
  },
  [DefaultFolderId.REMOTE]: {
    id: DefaultFolderId.REMOTE,
    translationKey: "config.folderTitles.remote",
    icon: "plug",
    order: 5,
    color: "indigo",
    rolesView: [UserRole.CUSTOMER, UserRole.ADMIN], // Authenticated users see their own connected remote instances
    rolesManage: [UserRole.ADMIN], // Owners manage their own folders; admins can manage all
    rolesCreateThread: [UserRole.CUSTOMER, UserRole.ADMIN], // Users create threads in their connected remote instances
    rolesPost: [UserRole.CUSTOMER, UserRole.ADMIN], // Users post in their own remote threads
    rolesModerate: [UserRole.ADMIN],
    rolesAdmin: [UserRole.ADMIN],
  },
} as const satisfies Record<DefaultFolderId, DefaultFolderConfig>;

/**
 * Check if a folder ID is a default system folder
 * @param folderId - Folder ID to check
 * @returns True if the folder is a default system folder
 */
export function isDefaultFolderId(
  folderId: string,
): folderId is DefaultFolderId {
  return (Object.values(DefaultFolderId) as string[]).includes(folderId);
}

/**
 * Get default folder config by ID
 * @param folderId - Default folder ID
 * @returns Default folder configuration or undefined
 */
export function getDefaultFolderConfig(
  folderId: string,
): DefaultFolderConfig | undefined {
  if (!isDefaultFolderId(folderId)) {
    return undefined;
  }
  return DEFAULT_FOLDER_CONFIGS[folderId];
}

/**
 * Check if a folder is incognito (localStorage only)
 * @param folderId - Folder ID to check
 * @returns True if the folder is incognito
 */
export function isIncognitoFolder(folderId: string): boolean {
  return isDefaultFolderId(folderId) && folderId === DefaultFolderId.INCOGNITO;
}

/**
 * Auth Definition
 * Defines API types for authentication endpoints
 * Repository-first architecture: exports TypeOutput types for repositories and routes
 */

import { z } from "zod";

import {
  UserPermissionRole,
  type UserRole,
  UserRoleDB,
  type UserRoleValue,
} from "../roles/enum";

/**
 * JWT Payload Schema
 * Defines the structure of JWT token payloads using discriminated union
 *
 * IMPORTANT: Roles are fetched from DB and included in JWT during token creation/refresh.
 * Once in the JWT, roles can be trusted because the JWT is signed and cannot be tampered with.
 * Never fetch roles from cookies - always use roles from the verified JWT payload.
 */

export const publicJwtPayloadSchema = z.object({
  isPublic: z.literal(true),
  leadId: z.uuid(),
  roles: z
    .array(z.enum([UserPermissionRole.PUBLIC]))
    .default([UserPermissionRole.PUBLIC]),
});

export const privateJwtPayloadSchema = z.object({
  id: z.uuid(),
  // user has always a leadId
  leadId: z.uuid(),
  isPublic: z.literal(false),
  // Roles are fetched from DB during login/signup and stored in JWT
  roles: z.array(z.enum(UserRoleDB)),
});

export type JWTPublicPayloadType = z.infer<typeof publicJwtPayloadSchema> & {
  id?: never;
};
export type JwtPrivatePayloadType = z.infer<typeof privateJwtPayloadSchema>;

export type JwtPayloadType = JWTPublicPayloadType | JwtPrivatePayloadType;

/**
 * Type helper to filter out platform markers from role arrays
 * Platform markers (CLI_OFF, WEB_OFF, etc.) don't affect JWT payload type
 *
 * Platform markers are identified by their values:
 * - CLI_OFF, CLI_AUTH_BYPASS, AI_TOOL_OFF, AI_ASKS_FIRST, WEB_OFF, MCP_VISIBLE, PRODUCTION_OFF, REMOTE_SKILL
 */
type FilterPlatformMarkers<TRoles extends readonly UserRoleValue[]> = Exclude<
  TRoles[number],
  | typeof UserRole.CLI_OFF
  | typeof UserRole.CLI_AUTH_BYPASS
  | typeof UserRole.AI_TOOL_OFF
  | typeof UserRole.AI_ASKS_FIRST
  | typeof UserRole.WEB_OFF
  | typeof UserRole.MCP_VISIBLE
  | typeof UserRole.PRODUCTION_OFF
  | typeof UserRole.SKILL_OFF
>;

/**
 * Type helper for arrays of user roles
 *
 * Logic:
 * 1. First, filter out platform markers (CLI_OFF, WEB_OFF, etc.) - they don't affect auth
 * 2. Check if filtering resulted in an empty set (never):
 *    - If FilterPlatformMarkers<TRoles> is never → only platform markers, treat as private (JwtPrivatePayloadType)
 * 3. Otherwise, apply the standard logic:
 *    - Exclude<FilteredRoles, "PUBLIC"> removes "PUBLIC" from the union
 *    - If the result is never, then ONLY PUBLIC was in the filtered array → JWTPublicPayloadType
 *    - If FilteredRoles includes "PUBLIC" (check with Extract) → JwtPayloadType (mixed)
 *    - Otherwise → JwtPrivatePayloadType (no PUBLIC, guaranteed authenticated)
 *
 * Examples:
 * - ["PUBLIC", "CLI_OFF", "WEB_OFF"] → JWTPublicPayloadType (only PUBLIC after filtering)
 * - ["PUBLIC", "ADMIN", "CLI_OFF"] → JwtPayloadType (PUBLIC + ADMIN after filtering)
 * - ["ADMIN", "CLI_OFF"] → JwtPrivatePayloadType (only ADMIN after filtering)
 * - ["CLI_OFF"] → JwtPrivatePayloadType (no user permission roles, platform markers only)
 */
export type InferUserType<TRoles extends readonly UserRoleValue[]> = [
  FilterPlatformMarkers<TRoles>,
] extends [never]
  ? JwtPrivatePayloadType
  : Exclude<FilterPlatformMarkers<TRoles>, typeof UserRole.PUBLIC> extends never
    ? JWTPublicPayloadType
    : Extract<
          FilterPlatformMarkers<TRoles>,
          typeof UserRole.PUBLIC
        > extends never
      ? JwtPrivatePayloadType
      : JwtPayloadType;

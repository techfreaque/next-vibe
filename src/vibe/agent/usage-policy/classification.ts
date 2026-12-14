import {
  DefaultFolderId,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";

export type PolicyExecutionContextSlice = Pick<
  ToolExecutionContext,
  | "cronTaskId"
  | "callerToolCallId"
  | "parentThreadId"
  | "subAgentDepth"
  | "isRevival"
  | "headless"
  | "relayReceiver"
  | "remoteOriginInstanceId"
  | "remoteHttpDispatch"
>;

export interface RequestActorClassificationInput {
  user?: JwtPayloadType | null;
  rootFolderId?: DefaultFolderId | null;
  toolExecutionContext?: Partial<PolicyExecutionContextSlice> | null;
}

export interface RequestActorClassification {
  isAdmin: boolean;
  ownerInteractive: boolean;
  userId: string | null;
}

/** True only for an authenticated local instance admin. */
export function isLocalAdminUser(
  user: JwtPayloadType | null | undefined,
): boolean {
  return Boolean(
    user && !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN),
  );
}

/**
 * Direct owner interactive requests may use the configured owner reserve.
 * Scheduled tasks, sub-agents, revivals, background runs, headless runs,
 * remote dispatches, and non-admin callers are always classified as autonomous
 * (never permitted to exhaust the owner's reserve).
 */
export function isDirectOwnerInteractive(
  input: RequestActorClassificationInput,
): boolean {
  if (!isLocalAdminUser(input.user)) {
    return false;
  }
  if (input.rootFolderId === DefaultFolderId.BACKGROUND) {
    return false;
  }
  const ctx = input.toolExecutionContext;
  if (!ctx) {
    return false;
  }
  if (
    ctx.cronTaskId ||
    ctx.callerToolCallId ||
    ctx.parentThreadId ||
    (ctx.subAgentDepth ?? 0) > 0 ||
    ctx.isRevival ||
    ctx.headless ||
    ctx.relayReceiver ||
    ctx.remoteOriginInstanceId ||
    ctx.remoteHttpDispatch
  ) {
    return false;
  }
  return true;
}

export function classifyRequestActor(
  input: RequestActorClassificationInput,
): RequestActorClassification {
  const isAdmin = isLocalAdminUser(input.user);
  const userId =
    input.user && !input.user.isPublic && input.user.id ? input.user.id : null;
  return {
    isAdmin,
    ownerInteractive: isDirectOwnerInteractive(input),
    userId,
  };
}

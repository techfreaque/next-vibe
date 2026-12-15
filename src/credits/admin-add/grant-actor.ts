/**
 * Admin credit grant actor: the identity and surface every admin grant must
 * carry (credit_grant_audit). Pure types + helpers, no DB or mail imports, so
 * the credit repository can depend on it.
 */

import type { UserPermissionRoleValue } from "next-vibe/identity/roles/enum";
import { Platform } from "next-vibe/platforms/platforms";

import {
  type CreditGrantReasonValue,
  CreditGrantSurface,
  type CreditGrantSurfaceValue,
} from "../enum";

export interface CreditGrantActor {
  actorUserId: string | null;
  actorLeadId: string | null;
  actorRoles: (typeof UserPermissionRoleValue)[];
  surface: CreditGrantSurfaceValue;
  platform: string;
  remoteInstanceId: string | null;
  remoteUserId: string | null;
  threadId: string | null;
  toolCallId: string | null;
  aiMessageId: string | null;
  cronTaskId: string | null;
  requestId: string | null;
  ip: string | null;
}

/** An admin grant: why, and who issued it. Both are required. */
export interface AdminCreditGrant {
  reason: CreditGrantReasonValue;
  actor: CreditGrantActor;
  /** Ticket reference for the automatic grant and its durable ledger key. */
  supportTicket?: { id: string; grantKey: string };
}

/** A grant may only commit when it names a real actor and surface. */
export function isCompleteGrantActor(actor: CreditGrantActor): boolean {
  return (
    (actor.actorUserId !== null || actor.actorLeadId !== null) &&
    actor.platform.trim() !== ""
  );
}

/**
 * Map the call's platform and context to the grant surface. A remote origin
 * wins (the call came in from another instance); a Bearer-authenticated web
 * request is a remote instance or API client, not a browser session.
 */
export function resolveGrantSurface(params: {
  platform: Platform;
  remoteOriginInstanceId: string | undefined;
  bearerAuth: boolean;
  cronTaskId: string | undefined;
}): CreditGrantSurfaceValue {
  if (params.remoteOriginInstanceId !== undefined || params.bearerAuth) {
    return CreditGrantSurface.REMOTE;
  }
  if (params.cronTaskId !== undefined) {
    return CreditGrantSurface.CRON;
  }
  switch (params.platform) {
    case Platform.NEXT_API:
    case Platform.NEXT_PAGE:
    case Platform.TRPC:
    case Platform.ELECTRON:
    case Platform.FRAME:
      return CreditGrantSurface.WEB;
    case Platform.CLI:
    case Platform.CLI_PACKAGE:
      return CreditGrantSurface.CLI;
    case Platform.MCP:
      return CreditGrantSurface.MCP;
    case Platform.AI:
      return CreditGrantSurface.AI_TOOL;
    case Platform.REMOTE_SKILL:
      return CreditGrantSurface.REMOTE;
    case Platform.CRON:
      return CreditGrantSurface.CRON;
    default:
      return CreditGrantSurface.OTHER;
  }
}

/** "jane.doe@gmail.com" -> "ja***@gmail.com" */
export function maskGrantEmail(email: string): string {
  const at = email.lastIndexOf("@");
  if (at <= 0) {
    return "***";
  }
  const local = email.slice(0, at);
  return `${local.slice(0, Math.min(2, local.length))}***${email.slice(at)}`;
}

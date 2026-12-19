/**
 * Server-side revoke of a native logout that did not reach us.
 *
 * The native app logs out locally right away (its token lives only on the
 * device), but the server session stays valid until the logout POST lands.
 * When that POST fails, the session token is kept here and the revoke is
 * sent again with it (on the next online signal and on the next start),
 * until the server confirms the session is gone.
 */

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { type JsonValue, parseJsonData } from "next-vibe/core/utils/json";
import { privateJwtPayloadSchema } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";
import { callApi } from "next-vibe/unified-ui/hooks/call-api";
import { z } from "zod";

import logoutEndpoints from "./definition";
import { isLogoutSessionGone } from "./session-gone";

const PENDING_REVOKE_STORAGE_KEY = "pending_logout_revoke";

const pendingRevokeSchema = z.object({
  token: z.string().min(1),
  user: privateJwtPayloadSchema,
});

export type PendingLogoutRevoke = z.infer<typeof pendingRevokeSchema>;

export async function savePendingLogoutRevoke(
  pending: PendingLogoutRevoke,
  logger: EndpointLogger,
): Promise<void> {
  await storage.setItem(
    PENDING_REVOKE_STORAGE_KEY,
    JSON.stringify(pending),
    logger,
  );
}

async function readPendingLogoutRevoke(
  logger: EndpointLogger,
): Promise<PendingLogoutRevoke | null> {
  const raw = await storage.getItem(PENDING_REVOKE_STORAGE_KEY, logger);
  if (raw === null) {
    return null;
  }
  let json: JsonValue = null;
  try {
    json = parseJsonData(raw);
  } catch {
    json = null;
  }
  const parsed = pendingRevokeSchema.safeParse(json);
  if (!parsed.success) {
    // Unreadable record: nothing left that could revoke anything.
    await storage.removeItem(PENDING_REVOKE_STORAGE_KEY, logger);
    return null;
  }
  return parsed.data;
}

let flushing: Promise<"revoked" | "pending" | "none"> | null = null;

/**
 * Sends the kept revoke once. "revoked" when the server ended the session
 * (or it was already gone), "pending" when it still has to be retried.
 */
export function flushPendingLogoutRevoke(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<"revoked" | "pending" | "none"> {
  flushing ??= (async (): Promise<"revoked" | "pending" | "none"> => {
    const pending = await readPendingLogoutRevoke(logger);
    if (!pending) {
      return "none";
    }
    const result = await callApi<CreateApiEndpointAny>(
      logoutEndpoints.POST,
      logger,
      pending.user,
      locale,
      {},
      undefined,
      undefined,
      {
        nativeAuthToken: pending.token,
        retryPreRequestTransport: { idempotent: true },
      },
    );
    if (result.success || isLogoutSessionGone(result)) {
      await storage.removeItem(PENDING_REVOKE_STORAGE_KEY, logger);
      return "revoked";
    }
    logger.debug("Queued logout revoke still pending", {
      errorKey: result.errorType.errorKey,
    });
    return "pending";
  })().finally(() => {
    flushing = null;
  });
  return flushing;
}

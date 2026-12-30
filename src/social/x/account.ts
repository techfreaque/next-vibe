/**
 * The connected X account: sign-in, and a valid access token when needed.
 */

import "server-only";

import { createHash, randomBytes } from "node:crypto";

import { eq, sql } from "drizzle-orm";
import { coreClientEnv } from "next-vibe/core/env-client";
import { db } from "next-vibe/database";
import {
  decryptEnvValue,
  encryptEnvValue,
  loadOrCreateKey,
} from "next-vibe/env/env-crypto";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import {
  authorizeUrl,
  readOwnUser,
  requestTokens,
  type XClientKeys,
  type XFailure,
  type XTokens,
} from "./client";
import { X_CALLBACK_PATH, type XSignInResult } from "./constants";
import { xAccount } from "./db";
import { xEnv } from "./env";

const SIGN_IN_MINUTES = 15;
const REFRESH_BEFORE_MS = 5 * 60_000;

const storedTokensSchema = z.object({
  access: z.string(),
  refresh: z.string(),
});

export type XSession = { token: string; userId: string; handle: string };

function clientKeys(): XClientKeys | null {
  const { X_CLIENT_ID: id, X_CLIENT_SECRET: secret } = xEnv;
  return id && secret ? { id, secret } : null;
}

/** The one account that may be connected, without the @. */
export function allowedHandle(): string | null {
  return xEnv.X_ACCOUNT?.replace(/^@/u, "") ?? null;
}

export function isXConfigured(): boolean {
  return clientKeys() !== null && allowedHandle() !== null;
}

function callbackUrl(): string {
  return `${coreClientEnv.NEXT_PUBLIC_APP_URL}${X_CALLBACK_PATH}`;
}

function sha256(value: string): Buffer {
  return createHash("sha256").update(value).digest();
}

function sealed(tokens: XTokens): {
  tokensEncrypted: string;
  tokensExpireAt: Date;
} {
  return {
    tokensEncrypted: encryptEnvValue(
      JSON.stringify({
        access: tokens.access_token,
        refresh: tokens.refresh_token,
      }),
      loadOrCreateKey(),
    ),
    tokensExpireAt: new Date(Date.now() + tokens.expires_in * 1000),
  };
}

export async function readAccount(): Promise<
  typeof xAccount.$inferSelect | null
> {
  const [row] = await db.select().from(xAccount).where(eq(xAccount.id, 1));
  return row ?? null;
}

/** Starts a sign-in and returns the page of X where the owner agrees. */
export async function startSignIn(): Promise<string | null> {
  const keys = clientKeys();
  if (!keys || !allowedHandle()) {
    return null;
  }
  const state = randomBytes(32).toString("base64url");
  const verifier = randomBytes(48).toString("base64url");
  const pending = {
    pendingState: sha256(state).toString("hex"),
    pendingVerifier: encryptEnvValue(verifier, loadOrCreateKey()),
    pendingUntil: new Date(Date.now() + SIGN_IN_MINUTES * 60_000),
  };
  await db
    .insert(xAccount)
    .values({ id: 1, ...pending })
    .onConflictDoUpdate({ target: xAccount.id, set: pending });
  return authorizeUrl({
    clientId: keys.id,
    redirectUri: callbackUrl(),
    state,
    challenge: sha256(verifier).toString("base64url"),
  });
}

/**
 * X sent the owner back. Takes the pending sign-in once, and keeps the tokens
 * only when they belong to the allowed account.
 */
export async function finishSignIn(
  code: string,
  state: string,
  logger: EndpointLogger,
): Promise<XSignInResult> {
  const keys = clientKeys();
  const digest = sha256(state).toString("hex");
  const account = await readAccount();
  if (
    !keys ||
    !account?.pendingVerifier ||
    account.pendingState !== digest ||
    (account.pendingUntil?.getTime() ?? 0) < Date.now()
  ) {
    return "expired";
  }
  const [taken] = await db
    .update(xAccount)
    .set({ pendingState: null, pendingVerifier: null, pendingUntil: null })
    .where(eq(xAccount.pendingState, digest))
    .returning({ id: xAccount.id });
  const verifier = decryptEnvValue(account.pendingVerifier, loadOrCreateKey());
  if (!taken || !verifier) {
    return "expired";
  }
  const tokens = await requestTokens(keys, {
    code,
    redirectUri: callbackUrl(),
    verifier,
  });
  if (!tokens.ok) {
    logger.error("X sign-in failed", { ...tokens.failure });
    return "failed";
  }
  const owner = await readOwnUser(tokens.data.access_token);
  if (!owner.ok) {
    logger.error("X sign-in: account not readable", { ...owner.failure });
    return "failed";
  }
  if (owner.data.username.toLowerCase() !== allowedHandle()?.toLowerCase()) {
    logger.warn("X sign-in refused: not the allowed account");
    return "wrongAccount";
  }
  await db
    .update(xAccount)
    .set({
      ...sealed(tokens.data),
      userId: owner.data.id,
      handle: owner.data.username,
      connectedAt: new Date(),
    })
    .where(eq(xAccount.id, 1));
  return "connected";
}

/**
 * A valid access token. The row stays locked while X replaces the tokens:
 * a refresh token works once, so two requests must not use the same one.
 */
export async function openSession(): Promise<XSession | XFailure> {
  const keys = clientKeys();
  const allowed = allowedHandle()?.toLowerCase();
  const signedOut: XFailure = { kind: "signedOut", detail: "" };
  if (!keys || !allowed) {
    return signedOut;
  }
  return db.transaction(async (tx) => {
    const [row] = await tx
      .select()
      .from(xAccount)
      .where(eq(xAccount.id, 1))
      .for("update");
    if (
      !row?.tokensEncrypted ||
      !row.userId ||
      row.handle?.toLowerCase() !== allowed
    ) {
      return signedOut;
    }
    const session = { userId: row.userId, handle: row.handle };
    const plain = decryptEnvValue(row.tokensEncrypted, loadOrCreateKey());
    const stored = plain
      ? storedTokensSchema.safeParse(JSON.parse(plain)).data
      : undefined;
    if (!stored) {
      return signedOut;
    }
    if ((row.tokensExpireAt?.getTime() ?? 0) > Date.now() + REFRESH_BEFORE_MS) {
      return { ...session, token: stored.access };
    }
    const fresh = await requestTokens(keys, { refreshToken: stored.refresh });
    if (!fresh.ok) {
      // X answers a used or revoked refresh token with 400.
      if (fresh.failure.kind === "refused") {
        await tx
          .update(xAccount)
          .set({ tokensEncrypted: null, tokensExpireAt: null })
          .where(eq(xAccount.id, 1));
        return { kind: "signedOut", detail: fresh.failure.detail };
      }
      return fresh.failure;
    }
    await tx.update(xAccount).set(sealed(fresh.data)).where(eq(xAccount.id, 1));
    return { ...session, token: fresh.data.access_token };
  });
}

/** Notes when a list was last read from X. */
export async function markRead(
  list: "postsReadAt" | "repliesReadAt",
): Promise<void> {
  await db
    .update(xAccount)
    .set({ [list]: sql`now()` })
    .where(eq(xAccount.id, 1));
}

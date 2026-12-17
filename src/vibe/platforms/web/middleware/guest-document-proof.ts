import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "../../../identity/env";
import { isPublicDocumentPath } from "./public-document";

// Use the browser CSRF cookie's lifetime for the cookieless recovery proof.
const DOCUMENT_PROOF_MAX_AGE_MS = 24 * 60 * 60 * 1000;

/** Incognito chat also provisions a guest before it attempts a socket. */
export function permitsGuestDocumentProof(pathname: string): boolean {
  return (
    isPublicDocumentPath(pathname) ||
    /^\/[a-z]{2}-[A-Z]+\/threads\/incognito(?:\/new)?\/?$/.test(pathname)
  );
}

function sign(pathname: string, issuedAt: string): Buffer {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(`web-vitals-guest-document:${issuedAt}:${pathname}`)
    .digest();
}

export function issueGuestDocumentProof(pathname: string): string {
  const issuedAt = Date.now().toString();
  return `${issuedAt}.${sign(pathname, issuedAt).toString("base64url")}`;
}

export function verifyGuestDocumentProof(
  proof: string | null,
  pathname: string,
): boolean {
  const [, issuedAt, signature] =
    /^(\d{13})\.([\w-]{43})$/.exec(proof ?? "") ?? [];
  if (!issuedAt || !signature) {
    return false;
  }
  const age = Date.now() - Number(issuedAt);
  return (
    age >= 0 &&
    age <= DOCUMENT_PROOF_MAX_AGE_MS &&
    timingSafeEqual(
      Buffer.from(signature, "base64url"),
      sign(pathname, issuedAt),
    )
  );
}

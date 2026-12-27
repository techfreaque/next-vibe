/**
 * Visitor pass: `leadId.version.signature`. The lead id alone is a label that
 * appears in links and logs; the pass is what proves a browser is that
 * visitor. Raising the lead's version ends every pass issued before.
 */

import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "../env";

/** HMAC purpose; never reuse it for another kind of token. */
const PASS_PURPOSE = "visitor-pass:v1";

const PASS_PATTERN =
  /^([0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12})\.(0|[1-9]\d{0,8})\.([\w-]{43})$/;

/** Version of a new lead: the default of `leads.pass_version`. */
export const FIRST_PASS_VERSION = 1;

export interface VisitorPass {
  leadId: string;
  /** Must equal the lead's current version, which the caller looks up. */
  version: number;
}

/** A key of its own, so no other signature of this server is ever a pass. */
function passKey(): Buffer {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update(PASS_PURPOSE)
    .digest();
}

function signature(leadId: string, version: number): string {
  return createHmac("sha256", passKey())
    .update(`${leadId}.${String(version)}`)
    .digest("base64url");
}

export function signVisitorPass({ leadId, version }: VisitorPass): string {
  const id = leadId.toLowerCase();
  return `${id}.${String(version)}.${signature(id, version)}`;
}

/** The signed visitor, or null for anything this server did not sign. */
export function readVisitorPass(pass: string | undefined): VisitorPass | null {
  const match = pass ? PASS_PATTERN.exec(pass) : null;
  if (!match) {
    return null;
  }
  const [, leadId, versionText, given] = match;
  const version = Number(versionText);
  return timingSafeEqual(
    Buffer.from(signature(leadId, version), "utf8"),
    Buffer.from(given, "utf8"),
  )
    ? { leadId, version }
    : null;
}

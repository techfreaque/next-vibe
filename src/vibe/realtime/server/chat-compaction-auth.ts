import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";

import { identityEnv } from "next-vibe/identity/env";

export const COMPACTION_PROOF_HEADER = "x-vibe-chat-compaction-proof";

export function signCompactionRequest(body: string): string {
  return createHmac("sha256", identityEnv.JWT_SECRET_KEY)
    .update("vibe:chat-compaction:")
    .update(body)
    .digest("hex");
}

export function acceptsCompactionRequest(body: string, proof: string): boolean {
  const expected = signCompactionRequest(body);
  return (
    /^[a-f0-9]{64}$/.test(proof) &&
    timingSafeEqual(Buffer.from(proof, "hex"), Buffer.from(expected, "hex"))
  );
}

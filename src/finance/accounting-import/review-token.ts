import { createHash, createHmac, timingSafeEqual } from "node:crypto";

import { z } from "zod";

import { MAX_REVIEW_TOKEN } from "./limits";
import {
  documentSchema,
  type ImportDocument,
  recordProvenanceSchema,
} from "./model";

const lifetimeMs = 30 * 60 * 1000;
const reviewTokenSchema = z.object({
  userId: z.uuid(),
  companyId: z.uuid(),
  vendorId: z.uuid(),
  vendorName: z.string(),
  expiresAt: z.number().int(),
  document: documentSchema,
  provenance: recordProvenanceSchema,
});

export type ReviewedBill = z.infer<typeof reviewTokenSchema>;

function signature(payload: string, secret: string): Buffer {
  return createHmac("sha256", secret)
    .update("accounting-import/review/v1\0")
    .update(payload)
    .digest();
}

export function signReview(
  review: Omit<ReviewedBill, "expiresAt">,
  secret: string,
  now = Date.now(),
): string {
  const payload = Buffer.from(
    JSON.stringify({ ...review, expiresAt: now + lifetimeMs }),
  ).toString("base64url");
  return `${payload}.${signature(payload, secret).toString("base64url")}`;
}

export function readReview(
  token: string,
  secret: string,
  now = Date.now(),
): ReviewedBill | null {
  if (token.length > MAX_REVIEW_TOKEN || !/^[\w-]+\.[\w-]{43}$/u.test(token)) {
    return null;
  }
  const [payload, tag] = token.split(".");
  if (!payload || !tag) {
    return null;
  }
  const supplied = Buffer.from(tag, "base64url");
  const expected = signature(payload, secret);
  if (
    supplied.toString("base64url") !== tag ||
    !timingSafeEqual(supplied, expected)
  ) {
    return null;
  }
  try {
    const parsed = reviewTokenSchema.safeParse(
      JSON.parse(Buffer.from(payload, "base64url").toString("utf8")),
    );
    return parsed.success && parsed.data.expiresAt >= now ? parsed.data : null;
  } catch {
    return null;
  }
}

export function documentFingerprint(invoice: ImportDocument): string {
  return createHash("sha256").update(JSON.stringify(invoice)).digest("hex");
}

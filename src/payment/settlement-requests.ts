/**
 * Idempotent settlement requests (bill payments, advance applications): a
 * client that retries after a timeout sends the same `requestKey` and gets
 * the first response back instead of a second booking.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, eq } from "drizzle-orm";
import type { z } from "zod";

import type { LedgerTransaction } from "@/chart-of-accounts/shared/ledger-write";

import { paymentSettlementRequests } from "./db";

export interface SettlementRequestIdentity {
  companyId: string;
  documentId: string;
  requestKey: string;
  requestDigest: string;
}

/** Identity of a keyed request; the digest covers operation and inputs. */
export function settlementRequestIdentity(input: {
  companyId: string;
  documentId: string;
  requestKey: string;
  operation: string;
  parts: ReadonlyArray<string | number | boolean | null>;
}): SettlementRequestIdentity {
  return {
    companyId: input.companyId,
    documentId: input.documentId,
    requestKey: input.requestKey,
    requestDigest: createHash("sha256")
      .update(
        JSON.stringify([input.operation, input.documentId, ...input.parts]),
      )
      .digest("hex"),
  };
}

export type PriorSettlementRequest<T> =
  | { kind: "none" }
  | { kind: "conflict" }
  | { kind: "replay"; response: T };

/**
 * Look up the key (call under the company ledger lock). "replay" carries
 * the stored response parsed with the endpoint's response schema.
 */
export async function findSettlementRequest<T>(
  tx: LedgerTransaction,
  identity: SettlementRequestIdentity,
  responseSchema: z.ZodType<T>,
): Promise<PriorSettlementRequest<T>> {
  const [prior] = await tx
    .select({
      documentId: paymentSettlementRequests.documentId,
      requestDigest: paymentSettlementRequests.requestDigest,
      response: paymentSettlementRequests.response,
    })
    .from(paymentSettlementRequests)
    .where(
      and(
        eq(paymentSettlementRequests.companyId, identity.companyId),
        eq(paymentSettlementRequests.requestKey, identity.requestKey),
      ),
    )
    .limit(1);
  if (!prior) {
    return { kind: "none" };
  }
  if (
    prior.documentId !== identity.documentId ||
    prior.requestDigest !== identity.requestDigest
  ) {
    return { kind: "conflict" };
  }
  const parsed = responseSchema.safeParse(prior.response);
  return parsed.success
    ? { kind: "replay", response: parsed.data }
    : { kind: "conflict" };
}

/** Store the first response of a keyed request (same transaction). */
export async function saveSettlementRequest(
  tx: LedgerTransaction,
  identity: SettlementRequestIdentity,
  journalEntryId: string | null,
  response: z.infer<ReturnType<typeof z.json>>,
): Promise<void> {
  await tx.insert(paymentSettlementRequests).values({
    ...identity,
    journalEntryId,
    response,
  });
}

/** JSON copy of a response (dates become ISO strings). */
export function toStoredResponse(
  response: Record<string, string | number | boolean | Date | null>,
): z.infer<ReturnType<typeof z.json>> {
  return Object.fromEntries(
    Object.entries(response).map(([key, value]) => [
      key,
      value instanceof Date ? value.toISOString() : value,
    ]),
  );
}

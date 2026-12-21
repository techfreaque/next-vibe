import "server-only";

import { createHash } from "node:crypto";
import { setImmediate as yieldToEventLoop } from "node:timers/promises";

import { inArray, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { systemMailboxSuppressionRules } from "./db";

const SUPPRESSION_LOOKUP_BATCH_SIZE = 100;

function hashSuppressionCandidate(
  value: string,
  digestCache?: Map<string, string>,
): string {
  const cached = digestCache?.get(value);
  if (cached !== undefined) {
    return cached;
  }
  const digest = createHash("sha256").update(value, "utf8").digest("hex");
  digestCache?.set(value, digest);
  return digest;
}

function suppressionRuleDigests(
  address: string,
  digestCache?: Map<string, string>,
): string[] {
  const recipient = address.trim().toLowerCase();
  const domainLabels = recipient
    .slice(recipient.lastIndexOf("@") + 1)
    .split(".");
  // The legacy list matches an exact address, a domain, and every parent domain.
  const digests: string[] = [hashSuppressionCandidate(recipient, digestCache)];
  for (let index = 0; index < domainLabels.length; index++) {
    digests.push(
      hashSuppressionCandidate(
        domainLabels.slice(index).join("."),
        digestCache,
      ),
    );
  }
  return digests;
}

/** An empty table is uninitialized. Read readiness and matches in one snapshot. */
export async function lookupSystemMailboxSuppression(
  email: string,
): Promise<boolean | null> {
  const matches = db
    .select({ digest: systemMailboxSuppressionRules.digest })
    .from(systemMailboxSuppressionRules)
    .where(
      inArray(
        systemMailboxSuppressionRules.digest,
        suppressionRuleDigests(email),
      ),
    );
  const [policy] = await db
    .select({ blocked: sql<boolean>`exists (${matches})` })
    .from(systemMailboxSuppressionRules)
    .limit(1);
  return policy?.blocked ?? null;
}

/** Batch lookup for callers processing a cohort. */
export async function listSystemMailboxSuppressedEmails(
  emails: readonly string[],
): Promise<Set<string>> {
  const suppressed = new Set<string>();
  if (emails.length === 0) {
    return suppressed;
  }
  const digestCache = new Map<string, string>();
  for (
    let offset = 0;
    offset < emails.length;
    offset += SUPPRESSION_LOOKUP_BATCH_SIZE
  ) {
    if (offset > 0) {
      await yieldToEventLoop();
    }
    const batch = emails.slice(offset, offset + SUPPRESSION_LOOKUP_BATCH_SIZE);
    const digestsByEmail = new Map<string, string[]>();
    const uniqueDigests = new Set<string>();
    for (const email of batch) {
      const digests = suppressionRuleDigests(email, digestCache);
      digestsByEmail.set(email, digests);
      for (const digest of digests) {
        uniqueDigests.add(digest);
      }
    }
    const rows = await db
      .select({ digest: systemMailboxSuppressionRules.digest })
      .from(systemMailboxSuppressionRules)
      .where(inArray(systemMailboxSuppressionRules.digest, [...uniqueDigests]));
    const hits = new Set(rows.map((row) => row.digest));
    for (const email of batch) {
      if (digestsByEmail.get(email)?.some((digest) => hits.has(digest))) {
        suppressed.add(email);
      }
    }
  }
  return suppressed;
}

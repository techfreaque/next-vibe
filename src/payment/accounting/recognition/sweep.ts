import "server-only";

import { and, asc, eq, exists, gt, lte, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";

import {
  paymentAccountingEvidence,
  paymentAccountingOffers,
  paymentAccountingPostings,
  paymentAccountingRecognitionPolicies,
} from "../db";
import { runRecognition } from "./repository";

const maxBatchesPerSale = 10;

export async function sweepConfiguredRecognition(
  day: Date,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  const evidence = paymentAccountingEvidence;
  const posting = paymentAccountingPostings;
  const offer = paymentAccountingOffers;
  const policy = paymentAccountingRecognitionPolicies;
  const counts = new Map<string, number>();
  let after: string | undefined;
  for (;;) {
    const candidates = await db
      .select({
        postingId: posting.id,
        evidenceId: evidence.id,
        companyId: companies.id,
        owner: companies.ownerUserId,
      })
      .from(posting)
      .innerJoin(
        companies,
        and(eq(companies.id, posting.companyId), eq(companies.isActive, true)),
      )
      .innerJoin(
        offer,
        and(
          eq(offer.id, posting.mappingId),
          eq(offer.recognition, "deferred"),
          eq(offer.active, true),
        ),
      )
      .innerJoin(
        evidence,
        and(
          eq(evidence.provider, posting.provider),
          eq(evidence.merchantId, posting.merchantId),
          eq(evidence.sourceKind, posting.sourceKind),
          eq(evidence.externalId, posting.externalId),
        ),
      )
      .where(
        and(
          eq(posting.sourceKind, "sale"),
          after ? gt(posting.id, after) : undefined,
          exists(
            db
              .select({ effectiveFrom: policy.effectiveFrom })
              .from(policy)
              .where(
                and(
                  eq(policy.mappingId, offer.id),
                  lte(
                    policy.effectiveFrom,
                    sql`${day.toISOString().slice(0, 10)}::date`,
                  ),
                ),
              ),
          ),
        ),
      )
      .orderBy(asc(posting.id))
      .limit(100);
    if (!candidates.length) {
      break;
    }
    for (const candidate of candidates) {
      after = candidate.postingId;
      if (!candidate.owner) {
        continue;
      }
      for (let batch = 0; batch < maxBatchesPerSale; batch++) {
        const { status, pendingStatus } = await runRecognition(
          {
            companyId: candidate.companyId,
            evidenceId: candidate.evidenceId,
            dryRun: false,
            recognizeExpiry: false,
            recognizeServicePeriods: false,
          },
          candidate.owner,
          logger,
          locale,
        );
        counts.set(status, (counts.get(status) ?? 0) + 1);
        if (status !== "recognitionPosted" || pendingStatus) {
          break;
        }
      }
    }
  }
  if (counts.size) {
    logger.info("Configured payment revenue recognition completed", {
      counts: Object.fromEntries(counts),
    });
  }
}

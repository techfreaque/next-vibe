import "server-only";

import { and, eq, gte, isNull, lte, or, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";

import { agentUsageLedger } from "../usage-meter/db";
import { agentPacingReservations } from "./db";
import { scopedTranslation } from "./i18n";
import {
  policyReadFailure,
  type SourcePolicyTransaction,
  withSourcePolicyLock,
} from "./repository";

export interface PacingRunKey {
  runId: string;
  threadId: string;
  actorId: string;
  source: string;
}

const WEEKLY_WINDOW_MS = 168 * 3_600_000;

/** Hold and settlement observations are made under the same advisory lock as admission. */
export async function readWeeklySubscriptionValue(
  params: {
    source: string;
    resetsAt: string | null;
    nowMs: number;
    actorId?: string;
  },
  tx: SourcePolicyTransaction,
  locale: CountryLanguage,
): Promise<ResponseType<number>> {
  const { source, resetsAt, nowMs, actorId } = params;
  const resetMs = resetsAt ? Date.parse(resetsAt) : NaN;
  const from = new Date(
    (resetMs > nowMs && resetMs <= nowMs + WEEKLY_WINDOW_MS ? resetMs : nowMs) -
      WEEKLY_WINDOW_MS,
  );
  const to = new Date(nowMs);
  const reservation = agentPacingReservations;
  const ledger = agentUsageLedger;
  const value = sql<
    number | null
  >`case when ${reservation.settledAt} is null then ${reservation.reservedValueUsd} else ${reservation.settledValueUsd} end`;
  const [booked] = await tx
    .select({
      total: sql<number>`coalesce(sum(${value}), 0)`.mapWith(Number),
      missing: sql<number>`count(*) filter (where (${value}) is null)`.mapWith(
        Number,
      ),
    })
    .from(reservation)
    .where(
      and(
        eq(reservation.source, source),
        actorId ? eq(reservation.actorId, actorId) : undefined,
        isNull(reservation.releasedAt),
        or(
          isNull(reservation.settledAt),
          and(gte(reservation.settledAt, from), lte(reservation.settledAt, to)),
        ),
      ),
    );
  // The main-turn owner ledger row mirrors the reservation settlement. Older
  // turns and other charges still contribute their independently metered value.
  const [metered] = await tx
    .select({
      total: sql<number>`coalesce(sum(${ledger.listValueUsd}), 0)`.mapWith(
        Number,
      ),
      missing:
        sql<number>`count(*) filter (where ${ledger.listValueUsd} is null)`.mapWith(
          Number,
        ),
    })
    .from(ledger)
    .leftJoin(
      reservation,
      and(
        eq(reservation.source, source),
        eq(reservation.runId, ledger.runId),
        eq(reservation.actorId, ledger.actorId),
        eq(ledger.chargeKey, "turn"),
      ),
    )
    .where(
      and(
        eq(ledger.source, `subscription:${source}`),
        actorId ? eq(ledger.actorId, actorId) : undefined,
        gte(ledger.createdAt, from),
        lte(ledger.createdAt, to),
        isNull(reservation.runId),
      ),
    );
  if (!booked || !metered || booked.missing > 0 || metered.missing > 0) {
    return policyReadFailure(locale);
  }
  const total = booked.total + metered.total;
  return Number.isFinite(total) && total >= 0
    ? success(total)
    : policyReadFailure(locale);
}

export async function recordPacingReservation(
  tx: SourcePolicyTransaction,
  key: PacingRunKey,
  reservedValueUsd: number | null,
  nowMs: number,
  locale: CountryLanguage,
): Promise<ResponseType<void>> {
  if (
    reservedValueUsd !== null &&
    (!Number.isFinite(reservedValueUsd) || reservedValueUsd <= 0)
  ) {
    return policyReadFailure(locale);
  }
  const now = new Date(nowMs);
  const [inserted] = await tx
    .insert(agentPacingReservations)
    .values({ ...key, reservedValueUsd, createdAt: now, updatedAt: now })
    .onConflictDoNothing({ target: agentPacingReservations.runId })
    .returning({ runId: agentPacingReservations.runId });
  return inserted
    ? success(undefined)
    : fail({
        message: scopedTranslation.scopedT(locale).t("errors.conflict.title"),
        errorType: ErrorResponseTypes.CONFLICT,
      });
}

export type PacingRunOutcome =
  | { kind: "released" }
  | { kind: "settled"; valueUsd: number | null };

/** Transition an active reservation once. An unknown terminal spend remains unknown. */
export async function finishPacingReservation(
  key: PacingRunKey,
  outcome: PacingRunOutcome,
  locale: CountryLanguage,
  database: typeof db = db,
): Promise<ResponseType<boolean>> {
  try {
    return await withSourcePolicyLock(
      key.source,
      async (tx) => {
        const now = new Date();
        const valueUsd = outcome.kind === "settled" ? outcome.valueUsd : null;
        const [finished] = await tx
          .update(agentPacingReservations)
          .set({
            ...(outcome.kind === "released"
              ? { releasedAt: now }
              : {
                  settledAt: now,
                  settledValueUsd:
                    valueUsd !== null &&
                    Number.isFinite(valueUsd) &&
                    valueUsd >= 0
                      ? valueUsd
                      : null,
                }),
            updatedAt: now,
          })
          .where(
            and(
              eq(agentPacingReservations.runId, key.runId),
              eq(agentPacingReservations.threadId, key.threadId),
              eq(agentPacingReservations.actorId, key.actorId),
              eq(agentPacingReservations.source, key.source),
              isNull(agentPacingReservations.settledAt),
              isNull(agentPacingReservations.releasedAt),
            ),
          )
          .returning({ runId: agentPacingReservations.runId });
        return success(Boolean(finished));
      },
      database,
    );
  } catch (error) {
    return policyReadFailure(locale, parseError(error));
  }
}

/**
 * Automated signup waves share one monthly free allowance.
 *
 * `automated-signups-sql.ts` decides which accounts belong to a wave, the same
 * definition the acquisition report counts with. Membership is an ordinary
 * related-pool claim (free_pool_claims, kind related) with a `wave:` anchor, so
 * ../person.ts applies it, and puts new members in at sign-up. Bought credits stay with each account.
 *
 * - Only accounts whose pool holds nobody but accounts of the wave move. Hosting,
 *   inbox and mail server pools already share and are never replaced.
 * - An account that paid or was used on two days is never pooled. One that does
 *   so later leaves by itself: here, and on its next credit read.
 * - Every account of a wave is marked (kind wave), whatever pool it draws from:
 *   members.ts keeps mails it did not ask for away from it.
 * - The first run that finds a wave of some size, or sign-ups that had to wait
 *   for their code, reports it as one case (wave-alert.ts).
 * - Undo removes a wave's claims and keeps the rule from finding it again.
 */

import "server-only";

import { and, eq, inArray, like, sql } from "drizzle-orm";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  accountInRealUseSql,
  automatedAccountSql,
  describeSignupWave,
  isUnopenedWave,
  signupWavesSql,
} from "@/leads/analytics/automated-signups-sql";

import { antiFarmingEvents, freePoolClaims } from "../db";
import { protectionEnv } from "../env";
import {
  linkPersonally,
  lockRelatedMembership,
  monthPeriod,
  waveClaims,
  waveClaimsOf,
} from "../personal-links";
import { lockRelatedFreePool } from "../related-pool";
import type { SignupWavesRequest, SignupWavesResponse } from "./definition";
import type { SignupWavesT } from "./i18n";
import { type FoundWave, raiseWaveAlert } from "./wave-alert";

const DAY_MS = 24 * 60 * 60 * 1000;
/** A few accounts a day are no attack and no reason for an alert. */
const MIN_REPORTED = 10;

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type WaveRow = SignupWavesResponse["waves"][number];

interface WaveAccount {
  member: string;
  wave: string;
  inUse: boolean;
  /** The rule already shares this account's credits, this month or before. */
  pooledBefore: boolean;
  /** Only marked in an earlier run: it draws from another shared pool. */
  onlyMarked: boolean;
}

const member = (userId: string): string => `user:${userId}`;

export class SignupWavesRepository {
  static async run(
    data: SignupWavesRequest,
    logger: EndpointLogger,
    t: SignupWavesT,
    now: Date = new Date(),
  ): Promise<ResponseType<SignupWavesResponse>> {
    try {
      if (data.undo) {
        return await this.undo(data.undo, data.dryRun, logger, t);
      }
      if (protectionEnv.FREE_RELATED_POOL_MODE !== "enforce") {
        return success({
          dryRunResult: data.dryRun,
          waves: [],
          pooled: 0,
          released: 0,
          undone: 0,
        });
      }
      const { result, newWaves } = await db.transaction(
        async (tx) => await this.sync(tx, data, now),
      );
      for (const wave of newWaves) {
        if (!(await raiseWaveAlert(wave, logger))) {
          // The next run reports it.
          await db
            .delete(antiFarmingEvents)
            .where(
              and(
                eq(antiFarmingEvents.kind, "signup_wave_alert"),
                eq(antiFarmingEvents.subnet, wave.wave),
              ),
            );
        }
      }
      if (!data.dryRun && result.pooled + result.released > 0) {
        logger.info("Automated signup waves share their free credits", {
          pooled: result.pooled,
          released: result.released,
          waves: result.waves.map(({ wave }) => wave),
        });
      }
      return success(result);
    } catch (error) {
      logger.error("Signup wave pooling failed", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /** Accounts the rule finds in the look-back, and those it pooled earlier. */
  private static async readAccounts(
    tx: Tx,
    lookbackDays: number,
    now: Date,
  ): Promise<{ accounts: Map<string, WaveAccount>; recent: Set<string> }> {
    const from = new Date(now.getTime() - lookbackDays * DAY_MS).toISOString();
    const { rows: found } = await tx.execute<{
      userId: string;
      wave: string;
      inUse: boolean;
    }>(
      sql`SELECT user_id AS "userId", wave, in_use AS "inUse" FROM (${sql.raw(
        signupWavesSql(
          `timestamp '${from}'`,
          `timestamp '${now.toISOString()}'`,
        ),
      )}) waves`,
    );
    const { rows: pooled } = await tx.execute<{
      member: string;
      wave: string;
      inUse: boolean;
      linked: boolean;
    }>(sql`
      SELECT claims.pool_key AS member, claims.subnet AS wave, claims.linked,
        CASE WHEN claims.subnet LIKE '%:unopened'
          THEN NOT ${sql.raw(automatedAccountSql("claims.user_id"))}
          ELSE ${sql.raw(accountInRealUseSql("claims.user_id"))} END AS "inUse"
      FROM (
        SELECT pool_key, substring(pool_key FROM 6)::uuid AS user_id, bool_or(kind <> 'wave') AS linked,
          (array_agg(subnet ORDER BY period DESC))[1] AS subnet
        FROM ${freePoolClaims}
        WHERE ${waveClaims} AND pool_key LIKE 'user:%'
        GROUP BY pool_key
      ) claims`);
    const accounts = new Map<string, WaveAccount>();
    for (const row of found) {
      accounts.set(member(row.userId), {
        member: member(row.userId),
        wave: row.wave,
        inUse: row.inUse,
        pooledBefore: false,
        onlyMarked: false,
      });
    }
    for (const { linked, ...row } of pooled) {
      accounts.set(row.member, {
        ...row,
        pooledBefore: linked,
        onlyMarked: !linked,
      });
    }
    return { accounts, recent: new Set(found.map(({ wave }) => wave)) };
  }

  /** Whether sign-ups had to wait for their code on the day of this wave. */
  private static async heldCodes(tx: Tx, wave: string): Promise<boolean> {
    const day = /^wave:(\d{4}-\d{2}-\d{2}):/.exec(wave)?.[1];
    if (!day || !isUnopenedWave(wave)) {
      return false;
    }
    const [held] = await tx
      .select({ id: antiFarmingEvents.id })
      .from(antiFarmingEvents)
      .where(
        and(
          eq(antiFarmingEvents.kind, "signup_code_held"),
          sql`${antiFarmingEvents.createdAt} >= ${day}::timestamp`,
          sql`${antiFarmingEvents.createdAt} < ${day}::timestamp + interval '1 day'`,
        ),
      )
      .limit(1);
    return held !== undefined;
  }

  /** Waves of the look-back that no alert has reported yet, now marked as reported. */
  private static async claimNewWaves(
    tx: Tx,
    waves: WaveRow[],
  ): Promise<FoundWave[]> {
    const candidates: WaveRow[] = [];
    for (const wave of waves) {
      const members = wave.accounts - wave.inUse;
      if (
        members >= MIN_REPORTED ||
        (members > 0 && (await this.heldCodes(tx, wave.wave)))
      ) {
        candidates.push(wave);
      }
    }
    if (candidates.length === 0) {
      return [];
    }
    const reported = await tx
      .select({ wave: antiFarmingEvents.subnet })
      .from(antiFarmingEvents)
      .where(
        and(
          eq(antiFarmingEvents.kind, "signup_wave_alert"),
          inArray(
            antiFarmingEvents.subnet,
            candidates.map(({ wave }) => wave),
          ),
        ),
      );
    const known = new Set(reported.map(({ wave }) => wave));
    const fresh = candidates.filter(({ wave }) => !known.has(wave));
    if (fresh.length > 0) {
      await tx.insert(antiFarmingEvents).values(
        fresh.map<typeof antiFarmingEvents.$inferInsert>(({ wave }) => ({
          kind: "signup_wave_alert",
          subnet: wave,
        })),
      );
    }
    return fresh.map(({ wave, label, accounts, inUse }) => ({
      wave,
      label,
      accounts: accounts - inUse,
    }));
  }

  private static async sync(
    tx: Tx,
    { dryRun, lookbackDays }: SignupWavesRequest,
    now: Date,
  ): Promise<{ result: SignupWavesResponse; newWaves: FoundWave[] }> {
    const period = monthPeriod(now);
    if (!dryRun) {
      await lockRelatedMembership(tx, period);
    }
    const { accounts, recent } = await this.readAccounts(tx, lookbackDays, now);
    const members = [...accounts.keys()];
    const current = new Map(
      members.length === 0
        ? []
        : (
            await tx
              .select({
                member: freePoolClaims.poolKey,
                anchor: freePoolClaims.subnet,
              })
              .from(freePoolClaims)
              .where(
                and(
                  eq(freePoolClaims.kind, "related"),
                  eq(freePoolClaims.period, period),
                  inArray(freePoolClaims.poolKey, members),
                ),
              )
          ).map((claim): [string, string] => [claim.member, claim.anchor]),
    );
    const ownAnchors = [
      ...new Set(
        [...current.values()].filter((anchor) => anchor.startsWith("user:")),
      ),
    ];
    const poolMates =
      ownAnchors.length === 0
        ? []
        : await tx
            .select({
              member: freePoolClaims.poolKey,
              anchor: freePoolClaims.subnet,
            })
            .from(freePoolClaims)
            .where(
              and(
                eq(freePoolClaims.kind, "related"),
                eq(freePoolClaims.period, period),
                inArray(freePoolClaims.subnet, ownAnchors),
              ),
            );
    // A pool that also holds someone else stays as it is.
    const sharedWithOthers = new Set(
      poolMates
        .filter((mate) => accounts.get(mate.member)?.inUse !== false)
        .map((mate) => mate.anchor),
    );

    const waves = new Map<string, WaveRow>();
    const joining: WaveAccount[] = [];
    const leaving: string[] = [];
    for (const account of accounts.values()) {
      const row = waves.get(account.wave) ?? {
        wave: account.wave,
        label: describeSignupWave(account.wave),
        accounts: 0,
        inUse: 0,
        alreadyShared: 0,
        toPool: 0,
      };
      waves.set(account.wave, row);
      row.accounts++;
      const anchor = current.get(account.member);
      if (account.inUse) {
        row.inUse++;
        if (account.pooledBefore || account.onlyMarked) {
          leaving.push(account.member);
        }
      } else if (
        // Its other pool forms again by itself next month.
        (anchor === undefined && !account.onlyMarked) ||
        (anchor?.startsWith("user:") && !sharedWithOthers.has(anchor))
      ) {
        row.toPool++;
        joining.push(account);
      } else {
        row.alreadyShared++;
      }
    }

    let newWaves: FoundWave[] = [];
    if (!dryRun) {
      const unmarked = [...accounts.values()].filter(
        (account) =>
          !account.inUse && !account.pooledBefore && !account.onlyMarked,
      );
      if (unmarked.length > 0) {
        await tx
          .insert(freePoolClaims)
          .values(
            unmarked.map<typeof freePoolClaims.$inferInsert>((account) => ({
              kind: "wave",
              subnet: account.wave,
              period,
              poolKey: account.member,
              granted: true,
            })),
          )
          .onConflictDoNothing();
      }
      newWaves = await this.claimNewWaves(
        tx,
        [...waves.values()].filter(({ wave }) => recent.has(wave)),
      );
      const anchors = new Set(joining.map(({ wave }) => wave));
      for (const key of [...joining.map((a) => a.member), ...leaving]) {
        const anchor = current.get(key);
        if (anchor) {
          anchors.add(anchor);
        }
      }
      // Same order as every other membership change: smaller anchors first.
      for (const anchor of [...anchors].toSorted()) {
        await lockRelatedFreePool(tx, anchor, period);
      }
      if (leaving.length > 0) {
        await tx.delete(freePoolClaims).where(waveClaimsOf(leaving, now));
      }
      if (joining.length > 0) {
        await tx
          .insert(freePoolClaims)
          .values(
            joining.map<typeof freePoolClaims.$inferInsert>((account) => ({
              kind: "related",
              subnet: account.wave,
              period,
              poolKey: account.member,
              granted: true,
            })),
          )
          .onConflictDoUpdate({
            target: [
              freePoolClaims.kind,
              freePoolClaims.period,
              freePoolClaims.poolKey,
            ],
            set: { subnet: sql`excluded.subnet` },
            setWhere: like(freePoolClaims.subnet, "user:%"),
          });
        for (const [wave, accountsOfWave] of Map.groupBy(
          joining,
          (account) => account.wave,
        )) {
          await linkPersonally(
            tx,
            period,
            wave,
            accountsOfWave.map((account) => account.member),
          );
        }
        // One row per account: the daily report counts them per wave. A new
        // month carries a wave over without reporting it again.
        const fresh = joining.filter((account) => !account.pooledBefore);
        if (fresh.length > 0) {
          await tx.insert(antiFarmingEvents).values(
            fresh.map<typeof antiFarmingEvents.$inferInsert>((account) => ({
              kind: "signup_wave_pool",
              subnet: account.wave,
            })),
          );
        }
      }
    }
    return {
      result: {
        dryRunResult: dryRun,
        waves: [...waves.values()].toSorted((a, b) =>
          a.wave.localeCompare(b.wave),
        ),
        pooled: joining.length,
        released: leaving.length,
        undone: 0,
      },
      newWaves,
    };
  }

  /** Every account of the wave gets its own free pool back on its next read. */
  private static async undo(
    wave: string,
    dryRun: boolean,
    logger: EndpointLogger,
    t: SignupWavesT,
  ): Promise<ResponseType<SignupWavesResponse>> {
    const claims = and(waveClaims, eq(freePoolClaims.subnet, wave));
    const undone = await db.transaction(async (tx) => {
      const period = monthPeriod(new Date());
      if (!dryRun) {
        await lockRelatedMembership(tx, period);
        await lockRelatedFreePool(tx, wave, period);
      }
      const accounts = await tx
        .selectDistinct({ member: freePoolClaims.poolKey })
        .from(freePoolClaims)
        .where(claims);
      if (!dryRun && accounts.length > 0) {
        await tx.delete(freePoolClaims).where(claims);
        await tx
          .insert(antiFarmingEvents)
          .values({ kind: "signup_wave_undone", subnet: wave });
      }
      return accounts.length;
    });
    if (undone === 0) {
      return fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    if (!dryRun) {
      logger.info("Signup wave undone, its accounts have their own pools", {
        wave,
        accounts: undone,
      });
    }
    return success({
      dryRunResult: dryRun,
      waves: [],
      pooled: 0,
      released: 0,
      undone,
    });
  }
}

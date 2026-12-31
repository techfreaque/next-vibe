import "server-only";

import { and, eq, gte, lt, or } from "drizzle-orm";

import { hasPurchased } from "../../anti-farming/quota";
import { publicCapEvents } from "../db";
import {
  type FreeTierLimitTier,
  hourlySlot,
  newcomersFirstLimit,
  nextTierLimit,
  poolExhausted,
  slotOpensForCallerAt,
  slotStartOf,
  stageRank,
  tierCreditsLeft,
} from "../pacing";
import { taperRequestCeiling } from "../taper";
import {
  freeCreditsUsed,
  type GateDecision,
  type GateSituation,
  type GateTx,
  resolveTier,
  roundCredits,
  walletRefusal,
} from "./situation";

/**
 * The hour rule: 24 hourly slots released in steps, with stages, a taper and
 * newcomers first. Goes away with pacing.ts and taper.ts once the plan rule
 * has proved itself.
 */
export async function decideByHours(s: GateSituation): Promise<GateDecision> {
  const {
    tx,
    now,
    row,
    leadId,
    ipHash,
    expectedCost,
    actor,
    running,
    spendToday,
    reserved,
    leadUsed,
    ipUsed,
    slotSettled,
    walletLeft,
  } = s;
  let tier: FreeTierLimitTier = actor?.isSignedIn ? "account" : "guest";
  const poolLeft = row.capAmount - spendToday;
  // The person's own daily ceilings, then what the pool has left as well.
  const ownLeft = Math.min(
    leadId ? row.perLeadCap - leadUsed : Infinity,
    ipHash ? row.perIpCap - ipUsed : Infinity,
  );
  const callerLeft = Math.max(
    0,
    running ? ownLeft : Math.min(poolLeft, ownLeft),
  );
  const taperCeiling = running
    ? null
    : taperRequestCeiling(row.capAmount, spendToday, row.pacing);
  // Live reservations belong to requests running now: they count in
  // this slot as well as in today's pool.
  const slot = hourlySlot({
    capAmount: row.capAmount,
    spendToday,
    slotSpend: slotSettled + reserved.all,
    now,
    settings: row.pacing,
  });
  // Limit stage of the hourly slot: every free visitor (including
  // linked IP and related-account pools) may use at most their tier's
  // daily limit that UTC day. Credits already used today and live
  // reservations both count toward it.
  const newcomerLimit =
    running || slot.releaseFull
      ? null
      : newcomersFirstLimit(slot, row.pacing, now);
  // A running reply passes a full slot, but not the person's daily limit.
  const limitStage =
    slot.stage === "limited" ||
    (running && stageRank(slot.stage) > stageRank("limited"));
  const usedToday =
    limitStage || newcomerLimit !== null
      ? await freeCreditsUsed(s, s.startOfToday)
      : undefined;
  const highDemandUsed = limitStage ? usedToday : undefined;
  // The tier only matters in the limit stage (read on this transaction's
  // own connection: never a second one while the lock is held).
  if (highDemandUsed !== undefined) {
    tier = await resolveTier(s);
  }
  const highDemandLeft =
    highDemandUsed === undefined
      ? undefined
      : tierCreditsLeft(tier, highDemandUsed, slot.tierDailyLimits);
  // A suggested replacement must fit every limit checked here, even
  // when a different limit was the first to refuse the request.
  const retryBudget = Math.max(
    0,
    Math.min(
      callerLeft,
      taperCeiling ?? Infinity,
      highDemandLeft ?? Infinity,
      walletLeft ?? Infinity,
    ),
  );
  const base = {
    ...s.event,
    slot,
    evidence: {
      ...s.event.evidence,
      effectiveDailyRemaining: roundCredits(callerLeft),
      tier: highDemandUsed === undefined ? undefined : tier,
      settledOnlyDailyRemaining: roundCredits(
        Math.max(
          0,
          Math.min(
            row.capAmount - row.spendToday,
            leadId ? row.perLeadCap - (leadUsed - reserved.lead) : Infinity,
            ipHash ? row.perIpCap - (ipUsed - reserved.ip) : Infinity,
          ),
        ),
      ),
    },
  };

  if (
    !running &&
    (spendToday >= row.capAmount ||
      poolExhausted(row.capAmount, spendToday, row.pacing.exhaustedPercent))
  ) {
    return {
      refused: {
        scope: "pool",
        left: 0,
        event: { kind: "global-cap", ...base },
      },
    };
  }
  // Single-request clamp: one generation must not blow the remaining pool.
  if (!running && expectedCost > poolLeft) {
    return {
      refused: {
        scope: "pool",
        left: retryBudget,
        event: { kind: "single-request", ...base },
      },
    };
  }
  // This hour's slot (budget + carry-over) is used up: free use pauses
  // until the next slot opens, for this caller at its own minute of
  // the next slot's first SLOT_REOPEN_SPREAD_MS.
  const callerKey = leadId ?? ipHash ?? actor?.userId;
  const callerSlotOpensAt = slotOpensForCallerAt(slot.nextSlotAt, callerKey);
  if (!running && slot.stage === "slotFull") {
    return {
      refused: {
        scope: "slot",
        left: 0,
        resetsAt: callerSlotOpensAt,
        event: {
          kind: "slot-full",
          ...base,
          slotFullPercent: row.pacing.slotFullPercent,
          resetsAt: callerSlotOpensAt,
        },
      },
    };
  }
  // Callers the previous (full) slot refused come back spread over
  // the first minutes of this one, not all at :00.
  const slotStart = slotStartOf(now);
  const opensForCaller = slotOpensForCallerAt(slotStart, callerKey);
  if (
    !running &&
    now < opensForCaller &&
    (await refusedInPreviousSlot(tx, slotStart, leadId, ipHash))
  ) {
    return {
      refused: {
        scope: "slot",
        left: 0,
        resetsAt: opensForCaller,
        event: {
          // Its own kind: the slot is not full, this caller waits for its
          // minute (the hourly digest once counted these as refusals).
          kind: "slot-reopen-wait",
          ...base,
          resetsAt: opensForCaller,
          evidence: {
            ...base.evidence,
            slotOpensForCallerAt: opensForCaller.toISOString(),
          },
        },
      },
    };
  }
  // The slot is released in steps (constants.ts SLOT_RELEASE_STEPS):
  // what is released so far is used up, the next step opens soon.
  if (!running && slot.releaseFull) {
    return {
      refused: {
        scope: "slot",
        paced: true,
        left: 0,
        resetsAt: slot.nextReleaseAt,
        event: {
          kind: "slot-step-full",
          ...base,
          slotFullPercent: row.pacing.slotFullPercent,
          resetsAt: slot.nextReleaseAt,
        },
      },
    };
  }
  // Limit stage: each free visitor (incl. linked IP/account pools) may
  // use at most their tier's daily limit in total that UTC day.
  if (highDemandLeft !== undefined && expectedCost > highDemandLeft) {
    return {
      refused: {
        tierLimit: {
          limit: slot.tierDailyLimits[tier],
          next: nextTierLimit(tier, slot.tierDailyLimits)?.limit ?? null,
          tier,
        },
        scope: "highDemand",
        left: retryBudget,
        event: {
          kind: "tier-limit",
          ...base,
          subCapSpend: highDemandUsed,
          subCap: slot.tierDailyLimits[tier],
        },
      },
    };
  }
  // End-of-day taper: expensive single requests step out first, so
  // the last credits keep cheap models answering until the reset.
  if (taperCeiling !== null && expectedCost > taperCeiling) {
    return {
      refused: {
        scope: "pool",
        left: retryBudget,
        event: {
          kind: "taper",
          ...base,
          // Per-request ceiling: limitLeft = ceiling, overLimitBy > 0.
          subCapSpend: 0,
          subCap: taperCeiling,
        },
      },
    };
  }
  if (leadId && leadUsed + expectedCost > row.perLeadCap) {
    // spendToday/capAmount are the shared pool; name the lead's own
    // spend and sub-cap, or the refusal looks like a bug.
    return {
      refused: {
        scope: "caller",
        left: retryBudget,
        event: {
          kind: "lead-cap",
          ...base,
          subCapSpend: leadUsed,
          subCap: row.perLeadCap,
        },
      },
    };
  }
  if (ipHash && ipUsed + expectedCost > row.perIpCap) {
    return {
      refused: {
        scope: "caller",
        left: retryBudget,
        event: {
          kind: "ip-cap",
          ...base,
          subCapSpend: ipUsed,
          subCap: row.perIpCap,
        },
      },
    };
  }
  const held = walletRefusal(s, base, retryBudget);
  if (held) {
    return { refused: held };
  }

  // Last, so only a request that would be served now is asked to wait.
  if (
    newcomerLimit !== null &&
    usedToday !== undefined &&
    usedToday >= newcomerLimit &&
    !(actor?.userId && (await hasPurchased(actor.userId, tx)))
  ) {
    return {
      refused: {
        scope: "slot",
        paced: true,
        left: 0,
        resetsAt: slot.nextReleaseAt,
        event: {
          kind: "newcomers-first",
          ...base,
          subCapSpend: usedToday,
          subCap: newcomerLimit,
          resetsAt: slot.nextReleaseAt,
        },
      },
    };
  }

  return {
    ownLeft: Math.min(ownLeft, highDemandLeft ?? Infinity),
    limitedBy:
      highDemandLeft !== undefined && highDemandLeft <= ownLeft
        ? "highDemand"
        : "caller",
    dailyLimit: slot.tierDailyLimits[tier],
  };
}

/** True when the full slot before `slotStart` refused this lead or IP. */
async function refusedInPreviousSlot(
  tx: GateTx,
  slotStart: Date,
  leadId: string | undefined,
  ipHash: string | undefined,
): Promise<boolean> {
  const caller = or(
    leadId ? eq(publicCapEvents.leadId, leadId) : undefined,
    ipHash ? eq(publicCapEvents.ipHash, ipHash) : undefined,
  );
  if (!caller) {
    return false;
  }
  const previousSlot = and(
    gte(
      publicCapEvents.createdAt,
      new Date(slotStart.getTime() - 60 * 60 * 1000),
    ),
    lt(publicCapEvents.createdAt, slotStart),
  );
  // The slot itself reached the full stage (a reopen wait in its first
  // minutes alone must not carry over into the next slot) and refused
  // this caller.
  const [fullStage] = await tx
    .select({ id: publicCapEvents.id })
    .from(publicCapEvents)
    .where(and(previousSlot, eq(publicCapEvents.kind, "stage-slot-full")))
    .limit(1);
  if (!fullStage) {
    return false;
  }
  const [refusal] = await tx
    .select({ id: publicCapEvents.id })
    .from(publicCapEvents)
    .where(and(previousSlot, eq(publicCapEvents.kind, "slot-full"), caller))
    .limit(1);
  return refusal !== undefined;
}

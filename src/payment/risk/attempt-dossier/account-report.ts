import "server-only";

import { and, desc, eq, inArray, like, ne } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { ownedByAccount } from "@/credits/deleted-account-reference";
import { ipNetworkLookup } from "@/leads/geo/asn/lookup";
import { geoCountryForIp } from "@/leads/geo/lookup";

import { HIGH_RISK_PRE_PAYMENT_FAILURE_CODE } from "../../checkout/risk-hold";
import { paymentTransactions } from "../../db";
import { isFraudDecline } from "../attempt-rules";
import { paymentCardIdentities } from "../card-identity/db";
import {
  CHECKOUT_NAME_PREFILL_ENDED_AT,
  isAccountOwnName,
} from "../card-identity/names";
import { resolveRelatedCardPaymentAnchors } from "../card-identity/resolver";
import { knownCountry } from "../geography";
import { loadWhopEvidence } from "../provider-evidence";
import {
  loadAccountWhopMethodAttempts,
  type WhopMethodAttempt,
} from "../whop-attempts";
import type { AccountAttempt, AccountLink, AttemptReport } from "./evidence";
import { ATTEMPT_REPORT_WINDOW_HOURS } from "./report";

const MAX_ATTEMPTS = 100;

type Submission = Omit<
  WhopMethodAttempt,
  "observedAt" | "setup" | "displayKey" | "instrument"
>;

const outcomeRank = { paid: 3, canceled: 2, pending: 1, failed: 0 };

function agree(one?: string | null, two?: string | null): boolean {
  return !one || !two || one === two;
}

/** Whether two events of a payment can describe the same card entry. */
function sameEntry(left: WhopMethodAttempt, right: WhopMethodAttempt): boolean {
  return (
    agree(left.card?.last4, right.card?.last4) &&
    agree(left.billing?.name, right.billing?.name)
  );
}

/**
 * One row per submission. A payment reports several events: opened, held, paid
 * or declined. The opening event has the name and address a decline lacks.
 */
export function mergeAttemptEvents(
  events: readonly WhopMethodAttempt[],
): Submission[] {
  const rows: Submission[] = [];
  for (const paymentId of new Set(events.map((event) => event.paymentId))) {
    const own = events.filter((event) => event.paymentId === paymentId);
    const failures = Map.groupBy(
      own.filter(({ status }) => status === "failed"),
      ({ attemptedAt }) => attemptedAt.getTime(),
    );
    const others = own
      .filter(({ status }) => status !== "failed")
      .toSorted(
        (left, right) => outcomeRank[right.status] - outcomeRank[left.status],
      );
    const opened = others.filter(({ status }) => status === "pending");
    const groups = [...failures.values()].map((group) => [...group, ...opened]);
    const [outcome] = others;
    // An opened payment that was declined afterwards is that decline.
    if (
      outcome &&
      (outcome.status !== "pending" ||
        [...failures.keys()].every((at) => at < outcome.attemptedAt.getTime()))
    ) {
      groups.push(others);
    }
    for (const [main, ...rest] of groups) {
      if (!main) {
        continue;
      }
      const row: Submission = { ...main };
      for (const extra of rest.filter((event) => sameEntry(main, event))) {
        row.ip ??= extra.ip;
        row.method ??= extra.method;
        row.threeDs ??= extra.threeDs;
        row.streetAvs ??= extra.streetAvs;
        row.zipAvs ??= extra.zipAvs;
        row.accountId ??= extra.accountId;
        row.card = extra.card
          ? {
              brand: row.card?.brand ?? extra.card.brand,
              bin: row.card?.bin ?? extra.card.bin,
              last4: row.card?.last4 ?? extra.card.last4,
              country: row.card?.country ?? extra.card.country,
            }
          : row.card;
        row.billing = extra.billing
          ? {
              name: row.billing?.name ?? extra.billing.name,
              line1: row.billing?.line1 ?? extra.billing.line1,
              postalCode: row.billing?.postalCode ?? extra.billing.postalCode,
              city: row.billing?.city ?? extra.billing.city,
              country: row.billing?.country ?? extra.billing.country,
            }
          : row.billing;
      }
      rows.push(row);
    }
  }
  return rows;
}

/** Accounts tied to this one, and the card, device or network that ties them. */
async function loadLinks(
  userId: string,
  logger: EndpointLogger,
): Promise<AccountLink[]> {
  const mine = alias(paymentTransactions, "own_payment");
  const peer = alias(paymentTransactions, "peer_payment");
  const key = alias(paymentCardIdentities, "own_key");
  const shared = alias(paymentCardIdentities, "shared_key");
  const [related, matches] = await Promise.all([
    resolveRelatedCardPaymentAnchors(userId, logger),
    db
      .selectDistinct({
        userId: peer.userId,
        identity: key.identityKey,
        intent: mine.providerPaymentIntentId,
      })
      .from(mine)
      .innerJoin(key, eq(key.paymentId, mine.id))
      .innerJoin(shared, eq(shared.identityKey, key.identityKey))
      .innerJoin(peer, eq(peer.id, shared.paymentId))
      .where(
        and(
          ownedByAccount(mine, userId),
          ne(peer.userId, userId),
          like(key.identityKey, "v2:%"),
        ),
      ),
  ]);
  const evidence = await loadWhopEvidence(
    [...new Set(matches.flatMap(({ intent }) => (intent ? [intent] : [])))],
    { includeAllEvents: true },
  );
  const links = new Map<string, AccountLink>();
  for (const match of matches) {
    const source = match.intent ? evidence.get(match.intent) : undefined;
    // A payment stores its card and its provider profile as two keys.
    const card = source?.cardIdentity === match.identity ? source : undefined;
    const by = card || !source ? "card" : "profile";
    if (match.userId && (by === "card" || !links.has(match.userId))) {
      links.set(match.userId, {
        userId: match.userId,
        by,
        card: card?.whopCard
          ? {
              brand: card.whopCard.brand ?? null,
              bin: card.whopCard.issuer_identification_number ?? null,
              last4: card.whopCard.last4 ?? null,
              country: card.cardCountry ?? null,
            }
          : null,
      });
    }
  }
  for (const [ids, by] of [
    [[...related.userIds, ...related.sameVisitorUserIds], "device"],
    [related.networkUserIds, "network"],
  ] as const) {
    for (const id of ids) {
      if (!links.has(id)) {
        links.set(id, { userId: id, by, card: null });
      }
    }
  }
  if (!links.size) {
    return [];
  }
  const existing = await db
    .select({ id: users.id })
    .from(users)
    .where(inArray(users.id, [...links.keys()]))
    .orderBy(users.id);
  return existing.flatMap(({ id }) => links.get(id) ?? []);
}

function summarize(
  attempts: readonly AccountAttempt[],
  links: readonly AccountLink[],
): AttemptReport["summary"] {
  const latest = Date.parse(attempts[0]?.attemptedAt ?? "");
  const recent = attempts.filter(
    ({ attemptedAt }) =>
      latest - Date.parse(attemptedAt) <=
      ATTEMPT_REPORT_WINDOW_HOURS * 3_600_000,
  );
  const distinct = (
    read: (attempt: AccountAttempt) => string | null | undefined,
  ): number =>
    new Set(
      recent.flatMap((attempt) => {
        const value = read(attempt)?.trim().toLowerCase();
        return value ? [value] : [];
      }),
    ).size;
  return {
    cards: distinct(({ card }) => card?.last4),
    names: distinct(({ name, nameFilledIn }) => (nameFilledIn ? null : name)),
    addresses: distinct(({ address }) =>
      [address?.line1, address?.postalCode].filter(Boolean).join(" "),
    ),
    countries: distinct(({ address }) => address?.country),
    buyerCountries: distinct(({ buyerCountry }) => buyerCountry),
    foreignAttempts: recent.filter(({ buyerCountry, card, address }) => {
      const home = card?.country ?? address?.country;
      return buyerCountry && home && buyerCountry !== home;
    }).length,
    fraudDeclines: recent.filter(({ declineCode }) =>
      isFraudDecline(declineCode),
    ).length,
    sharedCardAccounts: links.filter(({ by }) => by === "card").length,
  };
}

/** Every card attempt of an account, also those only the provider knows. */
export async function loadAttemptReport(
  userId: string,
  logger: EndpointLogger,
  /** The delivery being handled, which may not be stored yet. */
  current?: WhopMethodAttempt,
): Promise<AttemptReport> {
  const payment = paymentTransactions;
  const [stored, [account], ledger, links, lookup] = await Promise.all([
    loadAccountWhopMethodAttempts(userId, new Date(0), new Date()),
    db
      .select({ name: users.privateName })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1),
    db
      .select({
        id: payment.id,
        intent: payment.providerPaymentIntentId,
        session: payment.providerSessionId,
        amount: payment.amount,
        currency: payment.currency,
        failureCode: payment.failureCode,
        createdAt: payment.createdAt,
      })
      .from(payment)
      .where(ownedByAccount(payment, userId))
      .orderBy(desc(payment.createdAt)),
    loadLinks(userId, logger),
    ipNetworkLookup(logger),
  ]);
  const submissions = mergeAttemptEvents(
    (current ? [...stored, current] : stored).filter(
      ({ accountId }) => accountId === null || accountId === userId,
    ),
  )
    .toSorted(
      (left, right) => right.attemptedAt.getTime() - left.attemptedAt.getTime(),
    )
    .slice(0, MAX_ATTEMPTS);
  const countries = new Map(
    await Promise.all(
      [...new Set(submissions.flatMap(({ ip }) => (ip ? [ip] : [])))].map(
        async (ip) =>
          [
            ip,
            knownCountry(
              await geoCountryForIp(ip, logger, { allowStale: true }),
            ),
          ] as const,
      ),
    ),
  );
  const paid = submissions.map((event): AccountAttempt => {
    const row =
      ledger.find(({ intent }) => intent === event.paymentId) ??
      ledger.find(
        ({ session }) => session !== null && session === event.checkoutId,
      );
    const name = event.billing?.name ?? null;
    return {
      id: event.id || event.paymentId,
      paymentId: event.paymentId,
      attemptedAt: event.attemptedAt.toISOString(),
      amount: row ? Number(row.amount) : null,
      currency: row?.currency ?? null,
      status: event.status,
      refusedByUs: false,
      declineCode: event.failureCode,
      method: event.method,
      name,
      nameFilledIn:
        event.attemptedAt < CHECKOUT_NAME_PREFILL_ENDED_AT &&
        isAccountOwnName({ rawName: name }, account?.name),
      card: event.card,
      address: event.billing && {
        line1: event.billing.line1,
        postalCode: event.billing.postalCode,
        city: event.billing.city,
        country: event.billing.country,
      },
      streetAvs: event.streetAvs,
      zipAvs: event.zipAvs,
      threeDs: event.threeDs,
      buyerCountry: event.ip ? (countries.get(event.ip) ?? null) : null,
      network: event.ip ? lookup(event.ip) : null,
    };
  });
  const refused = ledger
    .filter(
      ({ failureCode }) => failureCode === HIGH_RISK_PRE_PAYMENT_FAILURE_CODE,
    )
    .map((row): AccountAttempt => ({
      id: row.id,
      paymentId: null,
      attemptedAt: row.createdAt.toISOString(),
      amount: Number(row.amount),
      currency: row.currency,
      status: "failed",
      refusedByUs: true,
      declineCode: null,
      method: null,
      name: null,
      nameFilledIn: false,
      card: null,
      address: null,
      streetAvs: null,
      zipAvs: null,
      threeDs: null,
      buyerCountry: null,
      network: null,
    }));
  const attempts = [...paid, ...refused]
    .toSorted((left, right) =>
      right.attemptedAt.localeCompare(left.attemptedAt),
    )
    .slice(0, MAX_ATTEMPTS);
  return {
    // Deleting an account removes its name and address, so only the counts stay.
    attempts: account
      ? attempts
      : attempts.map((attempt) => ({
          ...attempt,
          name: null,
          address: attempt.address && {
            line1: null,
            postalCode: null,
            city: null,
            country: attempt.address.country,
          },
        })),
    links,
    summary: summarize(attempts, links),
  };
}

/** An alert goes out without the attempts rather than not at all. */
export async function loadAttemptReportForAlert(
  userId: string,
  logger: EndpointLogger,
): Promise<AttemptReport | null> {
  try {
    return await loadAttemptReport(userId, logger);
  } catch (error) {
    // Driver errors can include query parameters. Keep only the error class.
    logger.error("Attempt report for an alert could not load", {
      userId,
      errorName: parseError(error).name,
    });
    return null;
  }
}

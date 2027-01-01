import "server-only";

import { createHmac } from "node:crypto";

import { and, eq, inArray } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companyBookingDay } from "@/chart-of-accounts/shared/ledger-write";
import { getDocumentAccess } from "@/finance/document-company-scope";

import type { BankFeedResult } from "../adapter";
import { configuredWallet } from "../env";
import { scopedTranslation } from "../i18n";
import { bankPrivacyReview } from "../privacy/db";
import { privacyKey, sealReview } from "../privacy/evidence";
import { findMapping, getPolicy } from "../privacy/repository";
import {
  createRevolutXClient,
  type RevolutXClient,
  type RevolutXTransaction,
} from "../revolut-x/client";
import type { WalletReadInput, WalletReadOutput } from "./definition";
import {
  walletDay,
  walletMoment,
  type WalletMovement,
  walletMovement,
} from "./movement";

const DAY_MS = 86_400_000;
/** The provider answers at most 30 days per request. */
const WINDOW_MS = 30 * DAY_MS;

export interface WalletRow {
  id: string;
  /** Settlement moment; the books take its day in the company's time zone. */
  at: Date;
  /** UTC day of the closing price. */
  day: string;
  movement: WalletMovement;
}

function configuredClient(connectionId: string): RevolutXClient | null {
  const wallet = configuredWallet(connectionId);
  return wallet
    ? createRevolutXClient(wallet.apiKey, wallet.signingKey, (url, init) =>
        // oxlint-disable-next-line restricted/no-raw-fetch -- external wallet API; private transactions must bypass replay caches
        fetch(url, init),
      )
    : null;
}

/** Everything settled since `from`, with chain evidence for transfers and an EUR value where one exists. */
export async function collectWalletRows(
  client: RevolutXClient,
  from: number,
  now: number,
): Promise<BankFeedResult<WalletRow[]>> {
  const found = new Map<string, RevolutXTransaction>();
  for (let start = from; start <= now; start += WINDOW_MS) {
    const page = await client.readTransactions(
      start,
      Math.min(start + WINDOW_MS - 1, now),
    );
    if (!page.success) {
      return page;
    }
    for (const row of page.data) {
      found.set(row.id, row);
    }
  }
  const closes = new Map<string, string | undefined>();
  const rows: WalletRow[] = [];
  for (const listed of found.values()) {
    const detail = await client.readTransaction(listed.id);
    if (!detail.success) {
      return detail;
    }
    const movement = walletMovement(detail.data);
    if (!movement) {
      return { success: false, reason: "invalidResponse" };
    }
    const day = walletDay(detail.data);
    if (!movement.euroValue) {
      const key = `${movement.currency} ${day}`;
      if (!closes.has(key)) {
        const close = await client.readDailyEurClose(movement.currency, day);
        closes.set(key, close.success ? close.data : undefined);
      }
      const close = closes.get(key);
      if (close) {
        movement.euroValue = Math.abs(
          Number(movement.amount) * Number(close),
        ).toFixed(2);
        movement.euroSource = "close";
      }
    }
    rows.push({ id: listed.id, at: walletMoment(detail.data), day, movement });
  }
  return { success: true, data: rows };
}

/**
 * Reads the owner's private wallet into the review inbox of their bank connection. Every movement
 * waits for a decision whatever the saved rules say, and nothing reaches the books from here.
 */
export async function readWalletIntoReview(
  actorId: string,
  input: WalletReadInput,
  logger: EndpointLogger,
  locale: CountryLanguage,
  clientFor: (connectionId: string) => RevolutXClient | null = configuredClient,
  now: Date = new Date(),
): Promise<ResponseType<WalletReadOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  const mapping = await findMapping(input.connectionId, actorId);
  if (!mapping || !(await getDocumentAccess(actorId, mapping))?.canManage) {
    return fail({
      message: t("errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  const client = clientFor(input.connectionId);
  if (!client) {
    return fail({
      message: t("wallet.notConfigured"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const policy = await getPolicy(mapping.id);
  const from = Date.parse(input.from);
  if (!policy || from > now.valueOf()) {
    return fail({
      message: t("wallet.checkInput"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  const rows = await collectWalletRows(client, from, now.valueOf());
  if (!rows.success) {
    logger.error("Wallet read did not complete", {
      provider: "revolut-x",
      reason: rows.reason,
    });
    return fail({
      message: t(
        rows.reason === "consent" ? "wallet.refused" : "wallet.unavailable",
      ),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }
  const entries = rows.data.map((row) => ({
    ...row,
    identity: createHmac("sha256", privacyKey("identity"))
      .update(JSON.stringify(["wallet", mapping.id, "revolut-x", row.id]))
      .digest("hex"),
  }));
  const known = entries.length
    ? await db
        .select({ identity: bankPrivacyReview.sourceIdentity })
        .from(bankPrivacyReview)
        .where(
          and(
            eq(bankPrivacyReview.mappingId, mapping.id),
            inArray(
              bankPrivacyReview.sourceIdentity,
              entries.map(({ identity }) => identity),
            ),
          ),
        )
    : [];
  const knownIds = new Set(known.map(({ identity }) => identity));
  const fresh = entries.filter(({ identity }) => !knownIds.has(identity));
  if (!input.dryRun && fresh.length) {
    await db
      .insert(bankPrivacyReview)
      .values(
        await Promise.all(
          fresh.map(async ({ identity, at, movement }) => ({
            mappingId: mapping.id,
            sourceIdentity: identity,
            state: "review" as const,
            bookedDate: (await companyBookingDay(db, mapping.companyId, at))
              .toISOString()
              .slice(0, 10),
            // The amount columns feed the bank's day totals, so a coin amount stays in the evidence.
            evidenceEncrypted: sealReview(mapping.id, identity, movement),
            expiresAt: new Date(now.valueOf() + policy.retentionDays * DAY_MS),
          })),
        ),
      )
      .onConflictDoNothing();
  }
  return success({
    result: {
      preview: input.dryRun,
      read: entries.length,
      held: fresh.length,
      known: knownIds.size,
      unpriced: fresh.filter(({ movement }) => !movement.euroValue).length,
    },
  });
}

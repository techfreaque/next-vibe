import "server-only";

import {
  and,
  desc,
  eq,
  gte,
  inArray,
  lt,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import { chatModelOptionsIndex } from "next-vibe/agent/ai-stream/models";
import { findModelName } from "next-vibe/agent/models/all-models";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  nextDay,
  normalizeTimeZone,
  startOfDayInTimeZone,
} from "next-vibe/core/utils/time-zone";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";

import { paymentTransactions } from "@/payment/db";
import { V1_EMBEDDING_MODELS } from "@/v1/embeddings/models";

import { isAutomatedPool } from "../anti-farming/related-pool";
import {
  creditGrantAudit,
  creditPacks,
  creditPaymentGrants,
  type CreditTransactionMetadata,
  creditTransactions,
  creditWallets,
  type UsageAttribution,
} from "../db";
import {
  type CreditGrantSurfaceValue,
  type CreditHistoryDirectionValue,
  type CreditHistorySourceValue,
  type CreditHistoryUsageKindValue,
  CreditTransactionType,
  type CreditTransactionTypeValue,
} from "../enum";
import { creditFeatureLabels } from "../feature-label";
import { computeFreeAvailable } from "../free-allowance";
import type { CreditsT } from "../i18n";
import { type PaidFor, readPaidFor } from "../paid-for";
import { toLedgerCredits } from "../precision";
import type { CreditPool } from "../repository";
import {
  type CreditUsageAttribution,
  type CreditUsageChannelValue,
  readCreditUsageAttribution,
} from "../usage-channel";
import {
  directionCondition,
  sourceCondition,
  usageKindCondition,
} from "./filters";

export interface CreditTransactionOutput {
  id: string;
  channel?: typeof CreditUsageChannelValue;
  usageAttribution?: CreditUsageAttribution;
  amount: number;
  balanceAfter: number;
  type: string;
  /** Type label without the model/feature suffix (admin ledger column) */
  label?: string;
  /** Model or feature the credits were spent on (admin ledger column) */
  detail?: string | null;
  /** Raw transaction type (admin ledger colour/filter) */
  typeKey?: string;
  /** Processor payment behind a pack-backed entry (admin ledger link) */
  paymentId?: string | null;
  /** Which plan or pack a payment entry was, and what was paid for it */
  paidFor?: PaidFor | null;
  modelId?: string | null;
  messageId: string | null;
  createdAt: Date;
  /** Grouped ledger: this row stands for several entries */
  group?: { count: number; oldestId: string } | null;
  /** Admin ledger only: who issued an admin grant (credit_grant_audit) */
  grantedBy?: {
    actorUserId: string | null;
    actorEmail: string | null;
    surface: CreditGrantSurfaceValue;
    remoteInstanceId: string | null;
  } | null;
}

/** What an account can spend now, as its balance shows it. */
export interface OwnBalance {
  total: number;
  free: number;
}

/** History filters for every viewer. Transaction type and pack are admin-only. */
export interface LedgerFilter {
  type?: typeof CreditTransactionTypeValue;
  from?: string;
  to?: string;
  /** Zone of the from and to days, UTC when not set. */
  timeZone?: string;
  packId?: string;
  direction?: typeof CreditHistoryDirectionValue;
  usageKind?: typeof CreditHistoryUsageKindValue;
  source?: typeof CreditHistorySourceValue;
  /** Bursts of the same small charge count and page as one row. */
  grouped?: boolean;
  /** Only the entries that stand in one row with this entry. */
  groupOf?: string;
}

/** Longest pause between two neighbours of one ledger row. */
const LEDGER_ROW_GAP = "5 minutes";

/** One row of a grouped ledger page: a run of entries, or a summary row. */
interface LedgerRowGroup {
  entryId: string | null;
  summaryId: string | null;
  oldestId: string | null;
  entries: number;
  amount: number;
}

/** Read and present the transaction ledger for accounts, guest devices and administrators. */
export class CreditLedgerHistory {
  /**
   * History label for a free grant, from what it was granted for.
   */
  private static freeGrantLabel(
    metadata: CreditTransactionMetadata,
    t: CreditsT,
    /** Someone with an account reads it: "no account" would confuse them. */
    hasAccount: boolean,
  ): string | null {
    const guest = hasAccount
      ? t("historyLabels.freeBeforeSignup")
      : t("historyLabels.freeGuest");
    if (!("reason" in metadata)) {
      return null;
    }
    const tier = "tier" in metadata ? metadata.tier : undefined;
    switch (metadata.reason) {
      case "initial_grant":
        return guest;
      case "monthly_reset":
        return tier === "guest"
          ? hasAccount
            ? guest
            : t("historyLabels.monthlyGuest")
          : tier === "account"
            ? t("historyLabels.monthlyAccount")
            : tier === "accountNewsletter"
              ? t("historyLabels.monthlyAccountNewsletter")
              : t("historyLabels.monthly");
      case "allowance_topup":
        return tier === "accountNewsletter"
          ? t("historyLabels.newsletterBonus")
          : tier === "account"
            ? t("historyLabels.accountUpgrade")
            : guest;
      default:
        return null;
    }
  }

  /**
   * Balance after each listed row, counted back from the balance of today.
   * Free credits don't carry over, so in earlier months their share is what
   * that month had granted minus what it had used up to the row.
   */
  private static async runningBalances({
    ids,
    listed,
    userWalletId,
    ownBalance,
    periodId,
    summaries,
  }: {
    ids: string[];
    listed: SQL | undefined;
    userWalletId: string | null;
    ownBalance: OwnBalance;
    periodId: string;
    summaries: { amount: number; createdAt: Date }[];
  }): Promise<Map<string, number>> {
    if (ids.length === 0) {
      return new Map();
    }
    const paid = userWalletId
      ? sql`${creditTransactions.walletId} = ${userWalletId}`
      : sql`false`;
    const month = sql`to_char(${creditTransactions.createdAt}, 'YYYY-MM')`;
    const newestFirst = sql`order by ${creditTransactions.createdAt} desc, ${creditTransactions.id} desc rows between unbounded preceding and 1 preceding`;
    const ledger = db
      .select({
        id: creditTransactions.id,
        createdAt: creditTransactions.createdAt,
        month: sql<string>`${month}`.as("ledger_month"),
        newer:
          sql<number>`coalesce(sum(${creditTransactions.amount}) over (${newestFirst}), 0)::float8`.as(
            "newer",
          ),
        newerPaid:
          sql<number>`coalesce(sum(${creditTransactions.amount}) filter (where ${paid}) over (${newestFirst}), 0)::float8`.as(
            "newer_paid",
          ),
        monthFree:
          sql<number>`coalesce(sum(${creditTransactions.amount}) filter (where not ${paid}) over (partition by ${month} order by ${creditTransactions.createdAt}, ${creditTransactions.id} rows unbounded preceding), 0)::float8`.as(
            "month_free",
          ),
      })
      .from(creditTransactions)
      .where(listed)
      .as("ledger");
    const rows = await db.select().from(ledger).where(inArray(ledger.id, ids));
    return new Map(
      rows.map((row) => {
        const after =
          row.month === periodId
            ? ownBalance.total -
              row.newer -
              summaries
                .filter(({ createdAt }) => createdAt >= row.createdAt)
                .reduce((sum, { amount }) => sum + amount, 0)
            : ownBalance.total -
              ownBalance.free -
              row.newerPaid +
              Math.max(0, row.monthFree);
        return [row.id, toLedgerCredits(Math.max(0, after))];
      }),
    );
  }

  /**
   * The rows a reader sees: neighbouring charges for the same thing (model,
   * feature, surface, charged or not) at most five minutes apart stand as one.
   * Built before paging, so a run is never cut by a page and the count is the
   * number of rows. A summary row stands on its own and ends a run.
   */
  private static async ledgerRows({
    visible,
    summaries,
    groupOf,
    limit,
    offset,
  }: {
    visible: SQL | undefined;
    summaries: { id: string; createdAt: Date; amount: number }[];
    groupOf: string | undefined;
    limit: number;
    offset: number;
  }): Promise<{ rows: LedgerRowGroup[]; count: number }> {
    const summaryRows = summaries.map(
      (summary, index) => sql`
        union all select
          null::uuid,
          ${summary.id}::text,
          -- Newer than the entries of its own millisecond, as it is placed
          (${summary.createdAt.toISOString()}::timestamptz at time zone 'UTC') + interval '999 microseconds',
          ${summary.amount}::numeric,
          ${summaries.length - index}::int,
          false,
          null::text`,
    );
    const numbered = sql`
      with entries as (
        select
          ${creditTransactions.id} as id,
          null::text as summary_id,
          ${creditTransactions.createdAt} as at,
          ${creditTransactions.amount} as amount,
          0 as rank,
          ${creditTransactions.type} = ${CreditTransactionType.USAGE}
            and coalesce(${creditTransactions.modelId}, ${creditTransactions.feature}) is not null as usage,
          (
            ${creditTransactions.modelId},
            ${creditTransactions.feature},
            ${creditTransactions.metadata}->>'channel',
            coalesce(${creditTransactions.metadata}->>'waived', 'false') <> 'false',
            ${creditTransactions.amount} = 0
          )::text as same
        from ${creditTransactions}
        where ${visible}
        ${sql.join(summaryRows, sql` `)}
      ),
      marked as (
        select *,
          case when usage and lag(usage) over newest
            and same = lag(same) over newest
            and lag(at) over newest - at <= ${LEDGER_ROW_GAP}::interval
          then 0 else 1 end as starts,
          row_number() over newest as place
        from entries
        window newest as (order by at desc, rank desc, id desc)
      ),
      numbered as (
        select *, sum(starts) over (order by place) as run from marked
      )`;
    const result = await db.execute<{
      entry_id: string | null;
      summary_id: string | null;
      oldest_id: string | null;
      entries: number;
      amount: number;
      total: number;
    }>(
      groupOf
        ? sql`${numbered}
          select id as entry_id, null::text as summary_id, null::uuid as oldest_id,
            1 as entries, amount::float8 as amount, (count(*) over ())::int as total
          from numbered
          where run = (select run from numbered where id = ${groupOf}::uuid)
          order by place limit ${limit} offset ${offset}`
        : sql`${numbered}
          select (array_agg(id order by place))[1] as entry_id,
            max(summary_id) as summary_id,
            (array_agg(id order by place desc))[1] as oldest_id,
            count(*)::int as entries, sum(amount)::float8 as amount,
            (select coalesce(max(run), 0)::int from numbered) as total
          from numbered group by run order by run limit ${limit} offset ${offset}`,
    );
    return {
      rows: result.rows.map((row) => ({
        entryId: row.entry_id,
        summaryId: row.summary_id,
        oldestId: row.oldest_id,
        entries: row.entries,
        amount: toLedgerCredits(row.amount),
      })),
      count: result.rows[0]?.total ?? 0,
    };
  }

  /**
   * One page of pool history: own wallets itemized, every pool grant, and this
   * month's spending on the pool's other wallets as one summary row.
   */
  static async buildPoolHistory({
    pool,
    ownWalletIds,
    ownLeadIds,
    othersLabel,
    summaryBalance,
    cap,
    limit,
    offset,
    t,
    locale,
    filter,
    adminView,
    ownBalance = null,
    archived = false,
  }: {
    pool: CreditPool;
    archived?: boolean;
    /** Wallets whose rows are this viewer's own (paid wallet, this device) */
    ownWalletIds: string[];
    /** Devices whose spending is this viewer's own (usage metadata.actorLeadId) */
    ownLeadIds: string[];
    othersLabel: string;
    /** Paid credits this viewer can spend (0 for a logged-out device) */
    summaryBalance: number;
    /** The pool's cap this month; null skips the shared-limit row (admin reads) */
    cap: number | null;
    limit: number;
    offset: number;
    t: CreditsT;
    /** Viewer locale: feature ids are translated into it. */
    locale: CountryLanguage;
    /** History filters: when any is set, synthetic summary rows are left out */
    filter?: LedgerFilter;
    /** Admin ledger read: rows carry who issued an admin grant */
    adminView: boolean;
    /**
     * The viewer's own spendable balance. "Balance after" then counts back
     * from it, so the newest row ends at the balance the account shows.
     */
    ownBalance?: OwnBalance | null;
  }): Promise<{
    transactions: CreditTransactionOutput[];
    totalCount: number;
    totals: { spent: number; granted: number; gone?: number };
  }> {
    const now = new Date();
    const periodId = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
    const poolLeadWalletIds = pool.leadWallets.map((w) => w.id);
    const poolWalletIds = [
      ...(pool.userWallet ? [pool.userWallet.id] : []),
      ...poolLeadWalletIds,
    ];
    const isFiltered = Boolean(
      filter?.type ||
      filter?.from ||
      filter?.to ||
      filter?.packId ||
      filter?.direction ||
      filter?.usageKind ||
      filter?.source,
    );

    // Free credits are drawn from whichever pool wallet holds them, so a usage
    // row belongs to the device that spent it (actorLeadId), not its wallet.
    const actor = sql`(${creditTransactions.metadata}->>'actorLeadId')`;
    const byOwnDevice =
      ownLeadIds.length > 0
        ? sql`COALESCE(${actor} IN (${sql.join(
            ownLeadIds.map((id) => sql`${id}`),
            sql`, `,
          )}), false)`
        : sql`false`;
    const ownRow = or(
      and(
        inArray(creditTransactions.walletId, ownWalletIds),
        or(sql`${actor} IS NULL`, byOwnDevice),
      ),
      and(inArray(creditTransactions.walletId, poolWalletIds), byOwnDevice),
      // Guest spend before signup belongs to the account itself
      and(
        inArray(creditTransactions.walletId, poolWalletIds),
        sql`(${creditTransactions.metadata}->>'signupCarryover') = 'true'`,
      ),
    );

    // The running balance needs the summary rows even where a filter hides them.
    const withSummaries = !isFiltered || ownBalance !== null;

    // This month's free-credit usage across the pool, split own / other devices
    const periodUsage =
      withSummaries && poolLeadWalletIds.length > 0
        ? await db
            .select({
              amount: creditTransactions.amount,
              createdAt: creditTransactions.createdAt,
              metadata: creditTransactions.metadata,
              isOwn: sql<boolean>`COALESCE(${ownRow ?? sql`false`}, false)`,
            })
            .from(creditTransactions)
            .where(
              and(
                inArray(creditTransactions.walletId, poolLeadWalletIds),
                eq(creditTransactions.freePeriodId, periodId),
                eq(creditTransactions.type, CreditTransactionType.USAGE),
              ),
            )
        : [];
    const otherUsage = periodUsage.filter((r) => !r.isOwn);
    const freeSpentThisPeriod = periodUsage.reduce(
      (sum, r) =>
        sum +
        ("freeCreditsUsed" in r.metadata
          ? (r.metadata.freeCreditsUsed ?? 0)
          : 0),
      0,
    );

    // Every device's first-visit grant is logged, but linked devices share ONE
    // monthly cap: what was granted above it this month is not spendable.
    let overCap = 0;
    let lastGrantAt: Date | null = null;
    if (withSummaries && cap !== null && poolLeadWalletIds.length > 0) {
      const grants = await db
        .select({
          amount: creditTransactions.amount,
          metadata: creditTransactions.metadata,
          createdAt: creditTransactions.createdAt,
        })
        .from(creditTransactions)
        .where(
          and(
            inArray(creditTransactions.walletId, poolLeadWalletIds),
            eq(creditTransactions.freePeriodId, periodId),
            eq(creditTransactions.type, CreditTransactionType.FREE_GRANT),
          ),
        );
      let granted = 0;
      for (const g of grants) {
        if ("reason" in g.metadata && g.metadata.reason !== "admin_grant") {
          granted += g.amount;
          if (lastGrantAt === null || g.createdAt > lastGrantAt) {
            lastGrantAt = g.createdAt;
          }
        }
      }
      // Automated accounts are pooled quietly, without a row about shared limits.
      overCap = isAutomatedPool(pool.relatedFreePool?.anchor)
        ? 0
        : Math.max(0, granted - cap);
    }
    const otherSpending =
      Math.round(
        otherUsage.reduce((sum, r) => sum + Math.abs(r.amount), 0) * 1_000_000,
      ) / 1_000_000;
    const lastOtherUse = otherUsage.reduce<Date | null>(
      (latest, r) =>
        latest === null || r.createdAt > latest ? r.createdAt : latest,
      null,
    );

    const listed = or(
      archived ? inArray(creditTransactions.walletId, ownWalletIds) : ownRow,
      poolLeadWalletIds.length > 0
        ? and(
            inArray(creditTransactions.walletId, poolLeadWalletIds),
            eq(creditTransactions.type, CreditTransactionType.FREE_GRANT),
          )
        : undefined,
    );
    const filterZone = normalizeTimeZone(filter?.timeZone);
    const visible = and(
      listed,
      filter?.type ? eq(creditTransactions.type, filter.type) : undefined,
      filter?.packId ? eq(creditTransactions.packId, filter.packId) : undefined,
      filter?.from
        ? gte(
            creditTransactions.createdAt,
            startOfDayInTimeZone(filter.from, filterZone),
          )
        : undefined,
      filter?.to
        ? lt(
            creditTransactions.createdAt,
            startOfDayInTimeZone(nextDay(filter.to), filterZone),
          )
        : undefined,
      directionCondition(filter?.direction),
      usageKindCondition(filter?.usageKind),
      sourceCondition(filter?.source),
    );

    // Summary rows stand among the others at their own date.
    const balanceNow =
      ownBalance?.total ??
      summaryBalance +
        (cap === null
          ? 0
          : computeFreeAvailable({
              allowance: cap,
              spentThisPeriod: freeSpentThisPeriod,
              remainingInWallets: pool.leadWallets.reduce(
                (sum, w) => sum + w.freeCreditsRemaining,
                0,
              ),
            }));
    const summaries = [
      ...(otherSpending > 0
        ? [
            {
              id: "other-devices-summary",
              amount: -otherSpending,
              type: othersLabel,
              createdAt: lastOtherUse ?? now,
            },
          ]
        : []),
      ...(overCap > 0
        ? [
            {
              id: "shared-limit-adjustment",
              amount: -overCap,
              type: t("historyLabels.sharedLimit"),
              createdAt: lastGrantAt ?? now,
            },
          ]
        : []),
    ].toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    let summaryTotal = 0;
    const summariesById = new Map<string, CreditTransactionOutput>();
    const placedSummaries: (CreditTransactionOutput & { position: number })[] =
      [];
    for (const [index, summary] of summaries.entries()) {
      const [newer] = await db
        .select({
          count: sql<number>`count(*)::int`,
          amount: sql<number>`coalesce(sum(${creditTransactions.amount}), 0)::float8`,
        })
        .from(creditTransactions)
        .where(
          and(
            listed,
            sql`date_trunc('milliseconds', ${creditTransactions.createdAt}) > ${summary.createdAt.toISOString()}::timestamptz at time zone 'UTC'`,
          ),
        );
      const shown: CreditTransactionOutput = {
        ...summary,
        messageId: null,
        balanceAfter: ownBalance
          ? toLedgerCredits(balanceNow - (newer?.amount ?? 0) - summaryTotal)
          : balanceNow,
      };
      summariesById.set(shown.id, shown);
      placedSummaries.push({
        ...shown,
        position: (newer?.count ?? 0) + index,
      });
      summaryTotal += summary.amount;
    }
    const shownSummaries = isFiltered ? [] : placedSummaries;
    const pageSummaries = shownSummaries.filter(
      ({ position }) => position >= offset && position < offset + limit,
    );
    const adjustedOffset =
      offset -
      shownSummaries.filter(({ position }) => position < offset).length;
    const adjustedLimit = limit - pageSummaries.length;

    const rows =
      filter?.grouped || filter?.groupOf
        ? await CreditLedgerHistory.ledgerRows({
            visible,
            summaries: shownSummaries,
            groupOf: filter.groupOf,
            limit,
            offset,
          })
        : null;
    const rowEntryIds = rows?.rows.flatMap(({ entryId }) => entryId ?? []);

    const transactions = await db
      .select({
        transaction: creditTransactions,
        packSource: creditPacks.source,
        packKey: sql<string | null>`${creditPacks.metadata}->>'sessionId'`,
        grantActorUserId: creditGrantAudit.actorUserId,
        grantSurface: creditGrantAudit.surface,
        grantRemoteInstanceId: creditGrantAudit.remoteInstanceId,
        grantActorEmail: sql<string | null>`(
          select ${users.email} from ${users}
          where ${users.id} = ${creditGrantAudit.actorUserId}
          limit 1
        )`,
        // Processor payment behind an entry: its claim, or the pack's key
        paymentId: sql<string | null>`coalesce((
          select ${creditPaymentGrants.paymentTransactionId} from ${creditPaymentGrants}
          where ${creditPaymentGrants.transactionId} = ${creditTransactions.id}
          limit 1
        ), (
          select ${paymentTransactions.id} from ${paymentTransactions}
          where ${creditPacks.metadata}->>'sessionId' is not null
            and (${paymentTransactions.providerSessionId} = ${creditPacks.metadata}->>'sessionId'
              or ${paymentTransactions.providerInvoiceId} = ${creditPacks.metadata}->>'sessionId')
          limit 1
        ))`,
      })
      .from(creditTransactions)
      .leftJoin(creditPacks, eq(creditPacks.id, creditTransactions.packId))
      .leftJoin(
        creditGrantAudit,
        eq(creditGrantAudit.transactionId, creditTransactions.id),
      )
      .where(
        rowEntryIds ? inArray(creditTransactions.id, rowEntryIds) : visible,
      )
      .orderBy(desc(creditTransactions.createdAt), desc(creditTransactions.id))
      .limit(rowEntryIds ? rowEntryIds.length : adjustedLimit)
      .offset(rowEntryIds ? 0 : adjustedOffset);

    const [{ count, spent, granted, gone }] = await db
      .select({
        gone: sql<
          string | number
        >`coalesce(sum(-${creditTransactions.amount}) filter (where ${creditTransactions.amount} < 0 and ${creditTransactions.type} <> ${CreditTransactionType.USAGE}), 0)`,
        count: sql<string | number>`count(*)`,
        spent: sql<
          string | number
        >`coalesce(sum(-${creditTransactions.amount}) filter (where ${creditTransactions.amount} < 0), 0)`,
        granted: sql<
          string | number
        >`coalesce(sum(${creditTransactions.amount}) filter (where ${creditTransactions.amount} > 0), 0)`,
      })
      .from(creditTransactions)
      .where(visible);

    const runningBalances = ownBalance
      ? await CreditLedgerHistory.runningBalances({
          ids: transactions.map(({ transaction }) => transaction.id),
          listed,
          userWalletId: pool.userWallet?.id ?? null,
          ownBalance,
          periodId,
          summaries: placedSummaries,
        })
      : null;

    const paidFor = pool.userWallet?.userId
      ? await readPaidFor(
          pool.userWallet.userId,
          transactions.map(({ transaction, packKey }) => ({
            id: transaction.id,
            type: transaction.type,
            createdAt: transaction.createdAt,
            metadata: transaction.metadata,
            packKey,
          })),
        )
      : null;

    const featureLabels = await creditFeatureLabels(
      transactions.flatMap(({ transaction }) =>
        transaction.feature ? [transaction.feature] : [],
      ),
      locale,
    );
    const result: CreditTransactionOutput[] = transactions.map(
      ({
        transaction,
        packSource,
        paymentId,
        grantActorUserId,
        grantSurface,
        grantRemoteInstanceId,
        grantActorEmail,
      }) => {
        const isBonusGrant =
          transaction.type === CreditTransactionType.PURCHASE &&
          (packSource === "bonus" ||
            packSource === "admin_grant" ||
            "bonusGrant" in transaction.metadata);
        const grantLabel = isBonusGrant
          ? t("history.get.bonusGrant")
          : transaction.type === CreditTransactionType.FREE_GRANT
            ? CreditLedgerHistory.freeGrantLabel(
                transaction.metadata,
                t,
                pool.userWallet !== null,
              )
            : "signupCarryover" in transaction.metadata &&
                transaction.metadata.signupCarryover
              ? t("historyLabels.signupCarryover")
              : null;
        const feature = transaction.feature
          ? (featureLabels[transaction.feature] ?? transaction.feature)
          : null;
        const featureLabel = CreditLedgerHistory.transactionTypeSuffix(
          transaction.modelId,
          feature,
        );
        const attribution =
          transaction.type === CreditTransactionType.USAGE
            ? readCreditUsageAttribution(transaction.metadata)
            : undefined;
        const notCharged =
          "waived" in transaction.metadata && transaction.metadata.waived
            ? t("historyLabels.notCharged")
            : null;
        const withNote = (text: string | null): string | null =>
          notCharged ? [text, notCharged].filter(Boolean).join(" · ") : text;
        const type =
          grantLabel ??
          (featureLabel
            ? `${t(transaction.type)} (${featureLabel})`
            : t(transaction.type));
        return {
          id: transaction.id,
          amount: transaction.amount,
          balanceAfter:
            runningBalances?.get(transaction.id) ?? transaction.balanceAfter,
          type: withNote(type) ?? type,
          label: grantLabel ?? t(transaction.type),
          detail: withNote(
            CreditLedgerHistory.detailLabel(
              transaction.modelId,
              feature,
              adminView && ownBalance === null,
            ),
          ),
          typeKey: transaction.type,
          channel: attribution?.channel,
          usageAttribution: adminView ? attribution : undefined,
          paymentId,
          paidFor: isBonusGrant ? null : (paidFor?.get(transaction.id) ?? null),
          modelId: transaction.modelId,
          messageId: transaction.messageId,
          createdAt: transaction.createdAt,
          // Admin reads only
          grantedBy:
            adminView && grantSurface !== null
              ? {
                  actorUserId: grantActorUserId,
                  actorEmail: grantActorEmail,
                  surface: grantSurface,
                  remoteInstanceId: grantRemoteInstanceId,
                }
              : null,
        };
      },
    );

    const totals = {
      spent: Number(spent),
      granted: Number(granted),
      ...(Number(gone) > 0 ? { gone: Number(gone) } : {}),
    };
    if (rows) {
      const entries = new Map(result.map((entry) => [entry.id, entry]));
      return {
        transactions: rows.rows.flatMap((row) => {
          const summary = row.summaryId
            ? summariesById.get(row.summaryId)
            : undefined;
          if (summary) {
            return summary;
          }
          const newest = row.entryId ? entries.get(row.entryId) : undefined;
          if (!newest) {
            return [];
          }
          return row.entries > 1 && row.oldestId
            ? {
                ...newest,
                amount: row.amount,
                group: { count: row.entries, oldestId: row.oldestId },
              }
            : newest;
        }),
        totalCount: rows.count,
        totals,
      };
    }

    for (const { position, ...summary } of pageSummaries) {
      result.splice(position - offset, 0, summary);
    }

    return {
      transactions: result,
      totalCount: Number(count) + shownSummaries.length,
      totals,
    };
  }

  /**
   * Ledger detail: feature and model when both are recorded. A model without a
   * name (an embedding or search route) shows its id to admins only.
   */
  private static detailLabel(
    modelId: UsageAttribution["modelId"] | null,
    featureName: string | null,
    adminView: boolean,
  ): string | null {
    const knownName = modelId
      ? (findModelName(modelId) ??
        // Beside a feature name the text index behind it says nothing more.
        (featureName
          ? undefined
          : V1_EMBEDDING_MODELS.find(({ id }) => id === modelId)?.name))
      : undefined;
    const modelName = knownName ?? (featureName && !adminView ? null : modelId);
    if (featureName && modelName) {
      return `${featureName} · ${modelName}`;
    }
    return modelName ?? featureName;
  }

  private static transactionTypeSuffix(
    modelId: UsageAttribution["modelId"] | null,
    featureName: string | null,
  ): string | null {
    return modelId
      ? (chatModelOptionsIndex[modelId]?.name ?? featureName)
      : featureName;
  }

  /** Last 10 ledger entries platform-wide, with who they belong to. */
  static async recentLedgerActivity(
    t: CreditsT,
    locale: CountryLanguage,
  ): Promise<
    Array<{
      id: string;
      createdAt: Date;
      amount: number;
      label: string;
      detail: string | null;
      email: string | null;
      userId: string | null;
      leadId: string | null;
      deletedUserRef: string | null;
      channel?: typeof CreditUsageChannelValue;
    }>
  > {
    const linkedUser = sql<string | null>`(
      select ${userLeadLinks.userId} from ${userLeadLinks}
      where ${userLeadLinks.leadId} = ${creditWallets.leadId} limit 1
    )`;
    const rows = await db
      .select({
        id: creditTransactions.id,
        createdAt: creditTransactions.createdAt,
        amount: creditTransactions.amount,
        type: creditTransactions.type,
        modelId: creditTransactions.modelId,
        feature: creditTransactions.feature,
        metadata: creditTransactions.metadata,
        deletedUserRef: creditWallets.deletedUserRef,
        userId: sql<
          string | null
        >`coalesce(${creditWallets.userId}, ${linkedUser})`,
        leadId: creditWallets.leadId,
        email: sql<string | null>`(
          select ${users.email} from ${users}
          where ${users.id} = coalesce(${creditWallets.userId}, ${linkedUser})
        )`,
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditWallets.id, creditTransactions.walletId),
      )
      // Guest first-visit grants are noise here: hidden
      .where(
        sql`not (${creditTransactions.type} = ${CreditTransactionType.FREE_GRANT} and coalesce(${creditWallets.userId}, ${linkedUser}) is null)`,
      )
      .orderBy(desc(creditTransactions.createdAt), desc(creditTransactions.id))
      .limit(10);
    const featureLabels = await creditFeatureLabels(
      rows.flatMap((row) => (row.feature ? [row.feature] : [])),
      locale,
    );
    return rows.map((row) => ({
      id: row.id,
      createdAt: row.createdAt,
      amount: row.amount,
      label: t(row.type),
      detail: CreditLedgerHistory.detailLabel(
        row.modelId,
        row.feature ? (featureLabels[row.feature] ?? row.feature) : null,
        true,
      ),
      email: row.email,
      userId: row.userId,
      leadId: row.leadId,
      deletedUserRef: row.deletedUserRef,
      channel:
        row.type === CreditTransactionType.USAGE
          ? readCreditUsageAttribution(row.metadata).channel
          : undefined,
    }));
  }
}

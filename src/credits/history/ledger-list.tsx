"use client";

/**
 * Ledger entries for the account holder. A burst of the same small charges
 * (memory notes, for example) stands as one row that opens to its entries; the
 * server builds those rows, so pages and counts are of rows.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Skeleton } from "next-vibe/ui/components/skeleton";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { apiClient } from "next-vibe/unified-ui/hooks/store";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import type { JSX } from "react";
import { useState } from "react";

import {
  formatCreditColumn,
  formatCreditSigned,
} from "@/products/credit-money";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import { formatPriceLabel } from "@/products/repository-client";
import { planNameOf } from "@/subscription/keep-plan-offer";

import { scopedTranslation } from "../account/i18n";
import { CreditTransactionTypeDB } from "../enum";
import { scopedTranslation as creditsTranslation } from "../i18n";
import { CREDIT_DECIMAL_PLACES } from "../precision";
import { GROUP_PAGE_SIZE } from "./constants";
import historyDefinition, {
  type CreditsHistoryGetRequestOutput,
  type CreditsHistoryGetResponseOutput,
} from "./definition";
import { EntryMeta } from "./entry-meta";

type Entry = CreditsHistoryGetResponseOutput["transactions"][number];

/** Whose history the list shows, and through which filters. */
type LedgerRequest = Omit<
  CreditsHistoryGetRequestOutput,
  "paginationInfo" | "grouped" | "groupOf"
>;

const SMALLEST_SHOWN = 0.01;

interface LedgerListProps {
  entries: readonly Entry[];
  locale: CountryLanguage;
  user: JwtPayloadType;
  /** What `entries` answers: an opened row reads its entries the same way. */
  request?: LedgerRequest;
  /** Say what was left after each entry. */
  showLeft?: boolean;
  /** Where nothing can be tapped: every digit. */
  full?: boolean;
  rowClassName: string;
}

export function LedgerList({
  entries,
  locale,
  user,
  request,
  showLeft = false,
  full = false,
  rowClassName,
}: LedgerListProps): JSX.Element {
  const [open, setOpen] = useState<ReadonlySet<string>>(() => new Set());
  const toggle = (id: string): void =>
    setOpen((current) => {
      const next = new Set(current);
      if (!next.delete(id)) {
        next.add(id);
      }
      return next;
    });
  return (
    <>
      {entries.map((entry) => {
        // The oldest entry keeps its place when newer ones join on top.
        const id = entry.group?.oldestId ?? entry.id;
        const isOpen = Boolean(entry.group) && open.has(id);
        return (
          <Div key={id}>
            <LedgerRow
              entry={entry}
              amount={entry.amount}
              count={entry.group?.count ?? 1}
              isOpen={isOpen}
              onToggle={() => toggle(id)}
              locale={locale}
              showLeft={showLeft}
              full={full}
              className={rowClassName}
            />
            {isOpen && entry.group && (
              <GroupEntries
                // A row that grew reads its entries again
                key={entry.group.count}
                groupOf={id}
                count={entry.group.count}
                request={request}
                locale={locale}
                user={user}
                showLeft={showLeft}
                rowClassName={cn(rowClassName, "pl-8 @2xl:pl-10")}
              />
            )}
          </Div>
        );
      })}
    </>
  );
}

interface GroupEntriesProps {
  groupOf: string;
  count: number;
  request?: LedgerRequest;
  locale: CountryLanguage;
  user: JwtPayloadType;
  showLeft: boolean;
  rowClassName: string;
}

/** The single entries behind a row, read when it is opened. */
function GroupEntries({
  groupOf,
  count,
  request,
  locale,
  user,
  showLeft,
  rowClassName,
}: GroupEntriesProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const pageOf = (page: number): CreditsHistoryGetRequestOutput => ({
    ...request,
    groupOf,
    paginationInfo: { page, limit: GROUP_PAGE_SIZE },
  });
  const { read } = useEndpoint(
    historyDefinition,
    {
      read: { initialState: pageOf(1), queryOptions: { staleTime: 10_000 } },
    },
    logger,
    user,
  );
  // The page number is no part of the cache key: a second query would get the
  // first page's answer. Later pages are read on tap and kept here.
  const [more, setMore] = useState<readonly Entry[]>([]);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const first = read?.data?.transactions;
  const shown = first ? [...first, ...more] : [];
  const rest = first ? count - shown.length : 0;

  const loadMore = async (): Promise<void> => {
    setLoading(true);
    const result = await apiClient.fetch(
      historyDefinition.GET,
      logger,
      user,
      pageOf(2 + more.length / GROUP_PAGE_SIZE),
      undefined,
      locale,
    );
    setLoading(false);
    setFailed(!result.success);
    if (result.success) {
      setMore((current) => [...current, ...result.data.transactions]);
    }
  };

  return (
    <Div className="divide-y border-t" data-testid="ledger-group-entries">
      {shown.map((entry) => (
        <LedgerRow
          key={entry.id}
          entry={entry}
          amount={entry.amount}
          count={1}
          locale={locale}
          showLeft={showLeft}
          className={rowClassName}
        />
      ))}
      {!first &&
        read?.response?.success !== false &&
        [0, 1, 2].slice(0, count).map((row) => (
          <Div key={row} className={rowClassName}>
            <Skeleton className="h-12 w-full rounded-md" />
          </Div>
        ))}
      {(failed || read?.response?.success === false) && (
        <P
          role="alert"
          className="m-0 px-4 py-3 text-base text-muted-foreground"
        >
          {t("notShown")}
        </P>
      )}
      {rest > 0 && (
        <Div className="px-4 py-2">
          <Button
            type="button"
            variant="ghost"
            disabled={loading}
            onClick={() => void loadMore()}
            className="h-11 text-base"
          >
            {t("showMore", { count: Math.min(rest, GROUP_PAGE_SIZE) })}
          </Button>
        </Div>
      )}
    </Div>
  );
}

/** "Plus, $20.00 paid": the plan or pack behind a payment entry. */
function paidName(
  paidFor: Entry["paidFor"],
  locale: CountryLanguage,
): string | null {
  if (!paidFor) {
    return null;
  }
  const { t } = scopedTranslation.scopedT(locale);
  const { t: productT } = productsTranslation.scopedT(locale);
  const name = paidFor.plan
    ? planNameOf({ plan: paidFor.plan }, locale)
    : productT("creditPack.name");
  if (!name || paidFor.amount === null || paidFor.currency === null) {
    return name ?? null;
  }
  return t(paidFor.refunded ? "refundedEntry" : "paidEntry", {
    name,
    price: formatPriceLabel(paidFor.amount, paidFor.currency, locale),
  });
}

function LedgerRow({
  entry,
  amount,
  count,
  isOpen = false,
  onToggle,
  locale,
  showLeft,
  full = false,
  className,
}: {
  entry: Entry;
  amount: number;
  count: number;
  isOpen?: boolean;
  onToggle?: () => void;
  locale: CountryLanguage;
  showLeft: boolean;
  full?: boolean;
  className: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const { t: creditT } = creditsTranslation.scopedT(locale);
  const typeKey = CreditTransactionTypeDB.find((key) => key === entry.type);
  const name =
    paidName(entry.paidFor, locale) ??
    entry.detail ??
    (entry.type === "history.get.bonusGrant"
      ? creditT("history.get.bonusGrant")
      : typeKey
        ? creditT(typeKey)
        : (entry.label ?? entry.type));
  const left = new Intl.NumberFormat(toIntlLocale(locale), {
    minimumFractionDigits: full ? 0 : 2,
    maximumFractionDigits: full ? CREDIT_DECIMAL_PLACES : 2,
  });
  return (
    <Div className={cn("flex min-w-0 flex-col gap-0.5", className)}>
      <Div className="flex min-w-0 items-start justify-between gap-4">
        {count > 1 ? (
          <Button
            type="button"
            variant="ghost"
            size="unset"
            aria-expanded={isOpen}
            aria-label={t("entries", { name: name ?? "", count })}
            data-testid="ledger-group"
            data-count={count}
            onClick={onToggle}
            className="h-auto min-h-6 justify-start gap-1.5 whitespace-normal rounded-sm text-left text-base font-medium hover:bg-transparent hover:underline"
          >
            <Span className="[overflow-wrap:anywhere]">
              {`${name ?? ""} ×\u00a0${new Intl.NumberFormat(toIntlLocale(locale)).format(count)}`}
            </Span>
            <ChevronDown
              className={cn(
                "h-4 w-4 shrink-0 transition-transform",
                isOpen && "rotate-180",
              )}
            />
          </Button>
        ) : (
          <Span className="text-base font-medium [overflow-wrap:anywhere]">
            {name}
          </Span>
        )}
        <Div className="flex shrink-0">
          <Amount amount={amount} locale={locale} full={full} />
        </Div>
      </Div>
      <Div className="flex min-w-0 flex-wrap items-start gap-x-1 gap-y-0.5">
        <EntryMeta entry={entry} locale={locale} />
        {showLeft && (
          <Span className="ml-auto pl-3 text-right text-[15px] leading-snug tabular-nums text-muted-foreground">
            {t("left", { count: left.format(entry.balanceAfter) })}
          </Span>
        )}
      </Div>
    </Div>
  );
}

/** Below a hundredth the digits are noise; a tap shows the exact figure. */
function Amount({
  amount,
  locale,
  full,
}: {
  amount: number;
  locale: CountryLanguage;
  full: boolean;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const [exact, setExact] = useState(false);
  const all = new Intl.NumberFormat(toIntlLocale(locale), {
    maximumFractionDigits: CREDIT_DECIMAL_PLACES,
    signDisplay: "exceptZero",
  }).format(amount);
  const className = cn(
    "text-base font-semibold tabular-nums",
    amount === 0 && "font-normal text-muted-foreground",
  );
  if (full) {
    return <Span className={className}>{all}</Span>;
  }
  if (amount === 0 || Math.abs(amount) >= SMALLEST_SHOWN) {
    return (
      <Span className={className}>{formatCreditSigned(amount, locale)}</Span>
    );
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="unset"
      title={all}
      onClick={() => setExact((shown) => !shown)}
      className={cn(className, "h-auto rounded-sm hover:bg-transparent")}
    >
      {exact
        ? all
        : t("lessThan", { amount: formatCreditColumn(SMALLEST_SHOWN, locale) })}
    </Button>
  );
}

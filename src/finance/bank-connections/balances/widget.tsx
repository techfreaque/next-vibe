"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { nextAccountingDay } from "@/chart-of-accounts/shared/journal-validation";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { scopedTranslation as bankTranslation } from "../../bank/i18n";
import { BankPageHeader } from "../../bank/shared/page-header";
import type definition from "./definition";

type Output = typeof definition.GET.types.ResponseOutput;
type Feed = Output["feeds"][number];
type Period = NonNullable<Feed["total"]>;

const isZero = (amount: string): boolean => Number(amount) === 0;

function FeedBalances({
  feed,
  companyId,
}: {
  feed: Feed;
  companyId?: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const money = (amount: string): string =>
    formatMoney(amount, feed.currency, locale);
  const day = (value: string): string => formatDocDate(value, locale);
  const navigation = useWidgetNavigation();
  const { t: bankT } = bankTranslation.scopedT(locale);
  const unbooked = (period: Period): string =>
    money(String(Number(period.openLines) + Number(period.pendingReview)));
  const review = (period: Period): JSX.Element | undefined => {
    const { accountId } = feed;
    if (!companyId || !accountId || isZero(period.difference)) {
      return undefined;
    }
    return (
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={() => {
          void import("../../bank/list/definition").then(
            ({ default: routes }) =>
              navigation.push(routes.GET, {
                data: {
                  companyId,
                  accountId,
                  bookedFrom: nextAccountingDay(new Date(period.after))
                    .toISOString()
                    .slice(0, 10),
                  bookedThrough: period.through,
                  status: "all",
                  statementId: "all",
                },
              }),
          );
        }}
      >
        {bankT("list.title")}
      </Button>
    );
  };
  const mismatches = feed.periods.filter(
    ({ difference }) => !isZero(difference),
  );
  const status = (period: Period): JSX.Element =>
    isZero(period.difference) ? (
      <StatusPill status="ok" variant="success" label={t("balances.matches")} />
    ) : (
      <StatusPill
        status="off"
        variant="danger"
        label={t("balances.off", { amount: money(period.difference) })}
      />
    );
  const result = (period: Period): JSX.Element => (
    <Div className="flex flex-wrap items-center gap-2">
      {status(period)}
      {review(period)}
    </Div>
  );
  const cells = (period: Period): Record<string, string | JSX.Element> => ({
    through: day(period.through),
    balance: money(period.closingBalance),
    bankChange: money(period.bankChange),
    ledgerChange: money(period.ledgerChange),
    privateSum: money(period.privateSum),
    notBooked: unbooked(period),
    difference: result(period),
  });
  const compactRow = (
    period: Period,
    title: string,
    key = period.through,
  ): JSX.Element => (
    <ListItem
      key={key}
      title={title}
      meta={
        <Div className="flex min-w-0 flex-col gap-1">
          <Span>
            {t("balances.compact", {
              bank: money(period.bankChange),
              booked: money(period.ledgerChange),
              private: money(period.privateSum),
            })}
          </Span>
          <Span>
            {t("balances.columns.notBooked")}: {unbooked(period)}
          </Span>
        </Div>
      }
      actions={review(period)}
      badges={status(period)}
    />
  );
  const newestFirst = feed.periods.toReversed();
  return (
    <SectionGroup
      title={feed.name}
      subtitle={t("balances.booksInto", { account: feed.ledgerLabel })}
    >
      <Div className="flex flex-col gap-3">
        {feed.latest ? (
          <Div className="flex flex-wrap items-center gap-2">
            <P className="font-semibold">
              {t("balances.latest", {
                amount: formatMoney(
                  feed.latest.amount,
                  feed.latest.currency,
                  locale,
                ),
                date: day(feed.latest.day),
              })}
            </P>
            <P className="text-sm text-muted-foreground">
              {t(`balances.types.${feed.latest.type}`)}
            </P>
          </Div>
        ) : (
          <P className="text-sm text-muted-foreground">
            {t("balances.noBalance")}
          </P>
        )}
        {feed.latest && !feed.periods.length && (
          <P className="text-sm text-muted-foreground">
            {t("balances.needTwo")}
          </P>
        )}
        {feed.periods.length > 0 && (
          <>
            <P className="text-sm">
              {mismatches.length
                ? t("balances.mismatchSummary", { count: mismatches.length })
                : t("balances.allMatch")}
            </P>
            <RecordTable
              label={t("balances.table", { name: feed.name })}
              columns={[
                { id: "through", label: t("balances.columns.day") },
                {
                  id: "balance",
                  label: t("balances.columns.balance"),
                  numeric: true,
                },
                {
                  id: "bankChange",
                  label: t("balances.columns.bankChange"),
                  numeric: true,
                },
                {
                  id: "ledgerChange",
                  label: t("balances.columns.ledgerChange"),
                  numeric: true,
                },
                {
                  id: "privateSum",
                  label: t("balances.columns.privateSum"),
                  numeric: true,
                },
                {
                  id: "notBooked",
                  label: t("balances.columns.notBooked"),
                  numeric: true,
                },
                {
                  id: "difference",
                  label: t("balances.columns.difference"),
                },
              ]}
              rows={newestFirst.map((period) => ({
                id: period.through,
                cells: cells(period),
              }))}
              footerRows={
                feed.total
                  ? [
                      {
                        id: "total",
                        cells: {
                          ...cells(feed.total),
                          through: t("balances.total", {
                            from: day(feed.total.after),
                            to: day(feed.total.through),
                          }),
                        },
                      },
                    ]
                  : undefined
              }
              compact={
                <Div className="flex flex-col gap-2">
                  {newestFirst.map((period) =>
                    compactRow(
                      period,
                      `${day(period.through)} · ${money(period.closingBalance)}`,
                    ),
                  )}
                  {feed.total &&
                    compactRow(
                      feed.total,
                      t("balances.total", {
                        from: day(feed.total.after),
                        to: day(feed.total.through),
                      }),
                      "total",
                    )}
                </Div>
              }
            />
          </>
        )}
      </Div>
    </SectionGroup>
  );
}

export function BankBalanceCheckWidget({
  field: { children },
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const companyId = form.watch("companyId");
  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("balances.title")}
        subtitle={t("balances.description")}
      />
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-wrap items-end gap-3">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(id) => {
              form.setValue("companyId", id);
              submit?.();
            }}
          />
          <DateFieldWidget fieldName="dateFrom" field={children.dateFrom} />
          <DateFieldWidget fieldName="dateTo" field={children.dateTo} />
        </Div>
      )}
      {data && (
        <P className="text-sm text-muted-foreground">{t("balances.formula")}</P>
      )}
      {data?.feeds.length === 0 && (
        <EmptyBlock
          size="page"
          title={t("balances.noFeeds")}
          message={t("balances.noFeedsHint")}
        />
      )}
      {data?.feeds.map((feed) => (
        <FeedBalances
          key={feed.feedId}
          feed={feed}
          companyId={interactive ? data.companyIdOut : undefined}
        />
      ))}
    </WidgetShell>
  );
}

"use client";

import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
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
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { DocumentScopePicker } from "@/finance/document-list-ui";

import { BankPageHeader } from "../../bank/page-header";
import type definition from "./definition";

type Output = typeof definition.GET.types.ResponseOutput;
type Feed = Output["feeds"][number];
type Period = NonNullable<Feed["total"]>;

const isZero = (amount: string): boolean => Number(amount) === 0;

function FeedBalances({ feed }: { feed: Feed }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const money = (amount: string): string =>
    formatMoney(amount, feed.currency, locale);
  const day = (value: string): string => formatDocDate(value, locale);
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
  const cells = (period: Period): Record<string, string | JSX.Element> => ({
    through: day(period.through),
    balance: money(period.closingBalance),
    bankChange: money(period.bankChange),
    ledgerChange: money(period.ledgerChange),
    privateSum: money(period.privateSum),
    notBooked: money(
      String(Number(period.openLines) + Number(period.pendingReview)),
    ),
    difference: status(period),
  });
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
                  {newestFirst.map((period) => (
                    <ListItem
                      key={period.through}
                      title={`${day(period.through)} · ${money(period.closingBalance)}`}
                      subtitle={t("balances.compact", {
                        bank: money(period.bankChange),
                        booked: money(period.ledgerChange),
                        private: money(period.privateSum),
                      })}
                      badges={status(period)}
                    />
                  ))}
                  {feed.total && (
                    <ListItem
                      title={t("balances.total", {
                        from: day(feed.total.after),
                        to: day(feed.total.through),
                      })}
                      subtitle={t("balances.compact", {
                        bank: money(feed.total.bankChange),
                        booked: money(feed.total.ledgerChange),
                        private: money(feed.total.privateSum),
                      })}
                      badges={status(feed.total)}
                    />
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
        <FeedBalances key={feed.feedId} feed={feed} />
      ))}
    </WidgetShell>
  );
}

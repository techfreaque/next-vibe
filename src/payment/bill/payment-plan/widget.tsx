"use client";

import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import batchGet from "../payment-batch/[batchId]/get/definition";
import type definition from "./definition";
import { PlanDateSource, PlanStatus, type PlanStatusValue } from "./enum";
import { PLAN_BLOCKER_KEYS, planBlockers } from "./shared/blockers";
import type { PlanRowOut } from "./shared/endpoint-basics";

const STATUS_VARIANTS = {
  [PlanStatus.PLANNED]: "info",
  [PlanStatus.OVERDUE]: "danger",
  [PlanStatus.HELD]: "warning",
  [PlanStatus.IN_BATCH]: "success",
} as const satisfies Record<PlanStatusValue, string>;

/** The words of one plan row: why this day, what is in the way, its state. */
function usePlanWords(): {
  money: (amount: string, currency: string) => string;
  day: (date: string) => string;
  why: (row: PlanRowOut) => string;
  obstacles: (row: PlanRowOut) => string;
  status: (row: PlanRowOut) => string;
} {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const money = (amount: string, currency: string): string =>
    formatMoney(amount, currency, locale);
  return {
    money,
    day: (date) => formatDocDate(date, locale),
    why: (row) =>
      row.dateSource === PlanDateSource.DISCOUNT && row.discountAmount
        ? `${t(row.dateSource)} (-${money(row.discountAmount, row.currency)})`
        : t(row.dateSource),
    // The pill already says "on hold": the reason someone gave says more.
    obstacles: (row) =>
      planBlockers(row)
        .map((blocker) =>
          blocker === "held" ? row.holdReason : t(PLAN_BLOCKER_KEYS[blocker]),
        )
        .filter(Boolean)
        .join(" · "),
    status: (row) => [t(row.status), row.batchNumber].filter(Boolean).join(" "),
  };
}

/** What leaves the account up to the last planned day, one line per currency. */
function PlanTotals(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const { money, day } = usePlanWords();
  if (!data?.totals?.length) {
    return null;
  }
  return (
    <Div className="mt-3 flex flex-col gap-3 rounded-lg border bg-card px-4 py-3">
      {data.totals.map((total) => (
        <DetailGrid key={total.currency} columns={3}>
          <DetailField
            label={t("plan.dueBy", { date: day(data.untilOut) })}
            value={money(total.due, total.currency)}
          />
          <DetailField
            label={t("fields.overdue")}
            value={money(total.overdue, total.currency)}
          />
          <DetailField
            label={t("fields.discounts")}
            value={money(total.discounts, total.currency)}
          />
        </DetailGrid>
      ))}
      {data.totals.some((total) => Number(total.inBatch) > 0) ? (
        <P className="text-xs text-muted-foreground">
          {t("plan.batchAmountHint")}
        </P>
      ) : null}
    </Div>
  );
}

/** How much goes out on which day. */
function PlanDays(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const days = useWidgetValue<typeof definition.GET>()?.days ?? [];
  const { money, day } = usePlanWords();
  if (days.length === 0) {
    return null;
  }
  return (
    <SectionGroup title={t("fields.days")}>
      <RecordTable
        label={t("fields.days")}
        compact={
          <DetailGrid columns={1}>
            {days.map((entry) => (
              <DetailField
                key={`${entry.date}-${entry.currency}`}
                label={day(entry.date)}
                value={`${money(entry.amount, entry.currency)} · ${t("fields.billCount")}: ${entry.bills}`}
              />
            ))}
          </DetailGrid>
        }
        columns={[
          { id: "date", label: t("fields.plannedDate") },
          { id: "bills", label: t("fields.billCount"), numeric: true },
          { id: "amount", label: t("fields.amount"), numeric: true },
        ]}
        rows={days.map((entry) => ({
          id: `${entry.date}-${entry.currency}`,
          cells: {
            date: day(entry.date),
            bills: String(entry.bills),
            amount: money(entry.amount, entry.currency),
          },
        }))}
      />
    </SectionGroup>
  );
}

export function PaymentPlanControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const words = usePlanWords();
  const rows = new Map((data?.rows ?? []).map((row) => [row.billId, row]));

  const createRun = (billIds?: string[]): void => {
    void import("./release/definition").then(({ default: release }) =>
      push(release.POST, {
        data: {
          companyId: form.getValues("companyId"),
          payDate: data?.today,
          currency: rows.get(billIds?.[0] ?? "")?.currency,
          billIds,
        },
        replaceOnSuccess: {
          endpoint: batchGet.GET,
          getUrlPathParams: ({ batchId }) => ({ batchId }),
        },
      }),
    );
  };
  return (
    <CollectionButtons
      wrapPresetTabs
      allowed={data?.canManage}
      main={{ label: t("plan.release"), onClick: () => createRun() }}
      more={[
        {
          label: t("plan.batches"),
          everybody: true,
          onClick: () => {
            void import("../payment-batch/list/definition").then(
              ({ default: runs }) =>
                push(runs.GET, {
                  data: { companyId: form.getValues("companyId") },
                }),
            );
          },
        },
      ]}
      header={<PlanTotals />}
      footer={<PlanDays />}
      selectionActions={(keys) => {
        const chosen = keys.flatMap((key) => rows.get(key) ?? []);
        const oneCurrency =
          new Set(chosen.map(({ currency }) => currency)).size === 1;
        return data?.canManage && oneCurrency
          ? [
              {
                id: "pay-selected",
                label: t("plan.release"),
                disabled: !chosen.some(
                  (row) =>
                    row.status !== PlanStatus.IN_BATCH &&
                    planBlockers(row).length === 0,
                ),
                run: () => createRun([...keys]),
              },
            ]
          : [];
      }}
      renderCell={(...[column, , { billId }]) => {
        const row = typeof billId === "string" ? rows.get(billId) : undefined;
        if (!row) {
          return undefined;
        }
        if (column === "dateSource") {
          return <Span>{words.why(row)}</Span>;
        }
        if (column === "dueDate" && row.dueDate === null) {
          return <Span>{t("plan.noDueDate")}</Span>;
        }
        if (column !== "status") {
          return undefined;
        }
        const obstacles = words.obstacles(row);
        return (
          <Div className="min-w-0">
            <StatusPill
              status={row.status}
              label={words.status(row)}
              variant={STATUS_VARIANTS[row.status]}
            />
            {obstacles ? (
              <Span className="block text-xs whitespace-normal text-muted-foreground">
                {obstacles}
              </Span>
            ) : null}
          </Div>
        );
      }}
    >
      {children}
    </CollectionButtons>
  );
}

/** The plan as a result in a chat; the app shows the shared list. */
export function PaymentPlanWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const rows = useWidgetValue<typeof definition.GET>()?.rows ?? [];
  const words = usePlanWords();
  return (
    <>
      <PlanTotals />
      <CollectionResult
        title={t("plan.title")}
        description={t("plan.description")}
        empty={t("plan.empty")}
        emptyHint={t("plan.emptyMessage")}
        rows={rows.map((row) => ({
          id: row.billId,
          title: row.supplierName,
          facts: [
            row.billNumber,
            words.day(row.plannedDate),
            words.why(row),
            words.status(row),
            words.obstacles(row),
          ],
          meta: words.money(row.plannedAmount, row.currency),
        }))}
      />
      <PlanDays />
    </>
  );
}

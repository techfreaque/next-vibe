"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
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
  [PlanStatus.AWAITING_BANK]: "success",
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
          blocker === "held"
            ? row.holdReason
            : // The pill says it already.
              blocker === "alreadyPaid"
              ? null
              : t(PLAN_BLOCKER_KEYS[blocker]),
        )
        .filter(Boolean)
        .join(" · "),
    status: (row) =>
      [
        row.overdue ? t("fields.isOverdue") : null,
        row.overdue && row.status === PlanStatus.PLANNED ? null : t(row.status),
        row.batchNumber,
      ]
        .filter(Boolean)
        .join(" "),
  };
}

/** What leaves the account and when, as blocks people can arrange. */
function PlanNumbers(): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  if (!data?.view) {
    return null;
  }
  return (
    <Div className="flex min-w-0 flex-col gap-3">
      <SenseDashboardWidget inline filters={<></>} />
      {data.totals.some((total) => Number(total.inBatch) > 0) ? (
        <P className="text-xs text-muted-foreground">
          {t("plan.batchAmountHint")}
        </P>
      ) : null}
    </Div>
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
    // The first day a bill of this run is planned for, so none is late.
    const [firstDay] = (billIds ?? [])
      .flatMap((billId) => {
        const row = rows.get(billId);
        return row && planBlockers(row).length === 0 ? row.plannedDate : [];
      })
      .toSorted();
    void import("./release/definition").then(({ default: release }) =>
      push(release.POST, {
        data: {
          companyId: form.getValues("companyId"),
          payDate:
            data && firstDay && firstDay > data.today ? firstDay : data?.today,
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
      main={{ label: t("plan.payDue"), onClick: () => createRun() }}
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
      summary={<PlanNumbers />}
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
        const { batchId } = row;
        return (
          <Div className="min-w-0">
            <Div className="flex flex-wrap gap-1">
              {row.overdue ? (
                <StatusPill
                  status="overdue"
                  label={t("fields.isOverdue")}
                  variant="danger"
                />
              ) : null}
              {row.overdue && row.status === PlanStatus.PLANNED ? null : (
                <StatusPill
                  status={row.status}
                  label={t(row.status)}
                  variant={STATUS_VARIANTS[row.status]}
                />
              )}
            </Div>
            {batchId ? (
              <Button
                type="button"
                variant="link"
                size="sm"
                className="block h-auto p-0 text-xs"
                onClick={(event): void => {
                  event.stopPropagation();
                  push(batchGet.GET, { urlPathParams: { batchId } });
                }}
              >
                {row.batchNumber}
              </Button>
            ) : null}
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
      <PlanNumbers />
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
    </>
  );
}

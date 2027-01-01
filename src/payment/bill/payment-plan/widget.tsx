"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { cn } from "next-vibe/unified-ui/_shared/cn";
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
import { type JSX, type ReactNode, useState } from "react";

import batchGet from "../payment-batch/[batchId]/get/definition";
import { canGoIntoRun } from "../payment-batch/create/run-bills";
import { PaymentProblems } from "../payment-batch/problem-list";
import { paymentProblemText } from "../payment-batch/problems";
import type definition from "./definition";
import { PlanDateSource, PlanStatus, type PlanStatusValue } from "./enum";
import type { PlanRowOut } from "./shared/endpoint-basics";

const STATUS_VARIANTS = {
  [PlanStatus.PLANNED]: "info",
  [PlanStatus.AWAITING_BANK]: "success",
  [PlanStatus.HELD]: "warning",
  [PlanStatus.IN_BATCH]: "success",
} as const satisfies Record<PlanStatusValue, string>;

/** The pill already says "on hold" and "paid by receipt". */
const shownProblems = (row: PlanRowOut): PlanRowOut["problems"] =>
  row.problems.filter(({ kind }) => kind !== "held" && kind !== "alreadyPaid");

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
    obstacles: (row) =>
      [
        row.holdReason,
        ...shownProblems(row).map((problem) =>
          paymentProblemText(problem, row.currency, locale),
        ),
      ]
        .filter(Boolean)
        .join(" "),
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
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const [open, setOpen] = useState(false);
  if (!data?.view) {
    return null;
  }
  return (
    <Div className="@container flex min-w-0 flex-col gap-3">
      {/* On a phone the bills come first: one line stands for the figures. */}
      <Button
        type="button"
        variant="outline"
        className="h-auto min-h-11 w-full justify-between whitespace-normal text-left @2xl:hidden"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <Span>
          {t("sums.openShort", {
            amount:
              data.totals
                .map((total) => formatMoney(total.open, total.currency, locale))
                .join(" + ") || formatMoney(0, data.companyCurrency, locale),
          })}
        </Span>
        <ChevronDown
          className={cn("size-4 shrink-0", open && "rotate-180")}
          aria-hidden="true"
        />
      </Button>
      <Div
        className={cn(
          "min-w-0 flex-col gap-3 @2xl:flex",
          open ? "flex" : "hidden",
        )}
      >
        <SenseDashboardWidget inline filters={<></>} />
        {data.totals.some((total) => Number(total.inBatch) > 0) ? (
          <P className="text-xs text-muted-foreground">
            {t("plan.batchAmountHint")}
          </P>
        ) : null}
      </Div>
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
    void import("../payment-batch/create/definition").then(
      ({ default: create }) =>
        push(create.POST, {
          data: {
            companyId: form.getValues("companyId"),
            selectedBillIds: billIds,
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
                disabled: !chosen.some(canGoIntoRun),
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
            {row.holdReason ? (
              <Span className="block text-xs whitespace-normal text-muted-foreground">
                {row.holdReason}
              </Span>
            ) : null}
            {data ? (
              <PaymentProblems
                bill={{ ...row, problems: shownProblems(row) }}
                companyId={data.scopeCompanyId}
              />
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

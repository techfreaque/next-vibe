"use client";

import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import type { JSX, ReactNode } from "react";

import variance from "../variance/definition";
import type { BudgetsListResponse } from "./definition";
import definitions from "./definition";

type Budget = BudgetsListResponse["budgets"][number];

function BudgetBadge({ status }: { status: Budget["status"] }): JSX.Element {
  const t = useWidgetTranslation<typeof definitions.GET>();
  return (
    <StatusPill
      status={status}
      variant={
        status === "ACTIVE"
          ? "success"
          : status === "DRAFT"
            ? "warning"
            : "muted"
      }
      label={t(`status.${status}`)}
    />
  );
}

function budgetBadge(status: Budget["status"]): JSX.Element {
  return <BudgetBadge status={status} />;
}

export function BudgetsManageControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const form = useWidgetForm<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const { push } = useWidgetNavigation();
  const companyId = form.watch("companyId") ?? data?.reportCompanyId;
  const rows = new Map((data?.budgets ?? []).map((row) => [row.id, row]));
  const create = (): void =>
    push(definitions.POST, { data: { companyId }, popNavigationOnSuccess: 1 });
  const dimensions = (): void => {
    void import("@/chart-of-accounts/dimensions/manage/definition").then(
      ({ default: endpoint }) => push(endpoint.GET, { data: { companyId } }),
    );
  };
  const header =
    data && !data.canWrite ? (
      <Span className="text-sm text-muted-foreground">
        {t("widget.readOnlyHint")}
      </Span>
    ) : undefined;
  return (
    <CollectionButtons
      allowed={data?.canWrite}
      main={{ label: t("manageActions.CREATE_BUDGET"), onClick: create }}
      more={[
        {
          label: t("widget.openDimensions"),
          onClick: dimensions,
          everybody: true,
        },
        {
          label: t("widget.openVariance"),
          onClick: () => push(variance.GET, { data: { companyId } }),
          everybody: true,
        },
      ]}
      header={header}
      renderCell={(...[column, , record]) => {
        const row =
          typeof record.id === "string" ? rows.get(record.id) : undefined;
        if (!row) {
          return undefined;
        }
        if (column === "fiscalYear") {
          return String(row.fiscalYear);
        }
        if (column === "status") {
          return budgetBadge(row.status);
        }
        if (column === "dimensionName") {
          return row.dimensionId
            ? `${row.dimensionCode ?? ""} ${row.dimensionName ?? ""}`.trim()
            : t("widget.companyWide");
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function BudgetsManageWidget(): JSX.Element {
  const data = useWidgetValue<typeof definitions.GET>();
  const t = useWidgetTranslation<typeof definitions.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const { push } = useWidgetNavigation();
  const lines = data?.selectedBudgetLines ?? [];
  const selected = data?.budgets.find(({ id }) => id === lines[0]?.budgetId);
  return (
    <>
      <CollectionResult
        title={t("manage.title")}
        description={t("manage.description")}
        empty={t("widget.noBudgets")}
        emptyHint={t("plan.emptyHint")}
        rows={(data?.budgets ?? []).map((row) => ({
          id: row.id,
          title: row.name,
          facts: [
            String(row.fiscalYear),
            row.dimensionName ?? t("widget.companyWide"),
          ],
          meta: formatMoney(row.revenueAmount, row.currency, locale),
          badges: budgetBadge(row.status),
          onClick: interactive
            ? () =>
                push(variance.GET, {
                  data: { companyId: row.companyId, budgetId: row.id },
                })
            : undefined,
        }))}
      />
      {selected && lines.length > 0 && (
        <CollectionResult
          title={t("widget.linesSection", { count: lines.length })}
          empty={t("widget.noBudgets")}
          description=""
          emptyHint=""
          rows={lines.map((line) => ({
            id: line.id,
            title: `${line.accountCode} ${line.accountName}`,
            facts: [t("widget.monthLabel", { month: line.month })],
            meta: formatMoney(line.budgetAmount, selected.currency, locale),
          }))}
        />
      )}
    </>
  );
}

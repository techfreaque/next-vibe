"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { type JSX, type ReactNode, useMemo } from "react";

import { PaymentProvider } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";

import { RecurringStatus } from "../enum";
import type { RecurringBillingT } from "../i18n";
import { CompanyOffNotice } from "../shared/company-off-notice";
import type definition from "./definition";
import type { RecurringListResponse } from "./definition";

type Row = RecurringListResponse["schedules"][number];

function useSourceLabel(): (source: Row["source"]) => string {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const payment = paymentTranslation.scopedT(locale);
  return (source) => {
    switch (source) {
      case "own":
        return t("list.ownInvoice");
      case PaymentProvider.NOWPAYMENTS:
        return t("list.crypto");
      default:
        return payment.t(source);
    }
  };
}

const statusVariant = {
  [RecurringStatus.ACTIVE]: "success",
  [RecurringStatus.OVERDUE]: "danger",
  [RecurringStatus.ENDING]: "warning",
  [RecurringStatus.PAUSED]: "muted",
  [RecurringStatus.ENDED]: "muted",
} as const;

function statusLabel(
  row: Row,
  t: RecurringBillingT,
  date: string | null,
): string {
  return row.status === RecurringStatus.ENDING && date
    ? t("list.endsOn", { date })
    : t(row.status);
}

/** Buttons and notices around the shared list. */
export function RecurringListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const { push } = useWidgetNavigation();
  const sourceLabel = useSourceLabel();
  const companyId = data?.selectedCompanyId;
  const canManage = Boolean(companyId && data?.canManage);
  const running = data?.hasRunningSchedules;
  const rows = useMemo(
    () => new Map(data?.schedules.map((row) => [row.id, row])),
    [data?.schedules],
  );

  const create = canManage && companyId && (
    <Button
      type="button"
      size="sm"
      onClick={() => {
        void import("../create/definition").then((module) =>
          push(module.default.POST, { data: { companyId } }),
        );
      }}
    >
      {t("recurring.createTitle")}
    </Button>
  );
  return (
    <CollectionSlots
      wrapPresetTabs
      compactRowDetail
      compactLabels={["nextRunDate"]}
      rowDetail={({ id }) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        return [row.title, sourceLabel(row.source)].join(" · ");
      }}
      renderCell={(column, value, { id }) => {
        const row = typeof id === "string" ? rows.get(id) : undefined;
        if (!row) {
          return undefined;
        }
        switch (column) {
          case "source":
            return sourceLabel(row.source);
          case "nextRunDate":
            return typeof value === "string"
              ? formatDocDate(value, locale)
              : undefined;
          case "status":
            return (
              <StatusPill
                status={row.status}
                variant={statusVariant[row.status]}
                label={statusLabel(
                  row,
                  t,
                  row.endDate ? formatDocDate(row.endDate, locale) : null,
                )}
              />
            );
          default:
            return undefined;
        }
      }}
      buttons={
        <Div className="flex flex-wrap gap-2">
          {create}
          {canManage && companyId && data?.companyEnabled && running && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                void import("../run/definition").then((module) =>
                  push(module.default.POST, {
                    data: { companyId, dryRun: true },
                  }),
                );
              }}
            >
              {t("recurring.runDue")}
            </Button>
          )}
        </Div>
      }
      emptyAction={create || null}
      header={
        companyId && data ? (
          <Div className="flex min-w-0 flex-col gap-3">
            {data.view && <SenseDashboardWidget inline filters={<></>} />}
            {running && !data.companyEnabled && (
              <CompanyOffNotice companyId={companyId} />
            )}
          </Div>
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

/** The list as a result in a chat; the app shows the shared list. */
export function RecurringListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const sourceLabel = useSourceLabel();
  const data = useWidgetValue<typeof definition.GET>();
  const schedules = data?.schedules ?? [];
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("recurring.listTitle")}
        subtitle={t("recurring.listDescription")}
      />
      {data?.view && <SenseDashboardWidget inline filters={<></>} />}
      {schedules.length === 0 ? (
        <EmptyBlock
          title={t("recurring.empty")}
          message={t("recurring.emptyHint")}
        />
      ) : (
        <Div className="flex flex-col gap-2">
          {schedules.map((schedule) => (
            <ListItem
              key={schedule.id}
              title={schedule.customerName}
              subtitle={[
                schedule.title,
                sourceLabel(schedule.source),
                t(`recurring.frequency.${schedule.frequency}`),
                statusLabel(
                  schedule,
                  t,
                  schedule.endDate
                    ? formatDocDate(schedule.endDate, locale)
                    : null,
                ),
                schedule.nextRunDate &&
                  formatDocDate(schedule.nextRunDate, locale),
              ]
                .filter(Boolean)
                .join(" · ")}
              meta={
                schedule.total === null
                  ? undefined
                  : formatMoney(schedule.total, schedule.currency, locale)
              }
            />
          ))}
        </Div>
      )}
    </WidgetShell>
  );
}

"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { ReportCompanyPicker } from "@/chart-of-accounts/reports/balance-sheet/report-controls";

import type endpoint from "./definition";

export function CreditLiabilityWidget(): JSX.Element {
  const data = useWidgetValue<typeof endpoint.GET>();
  const response = useWidgetResponse();
  const form = useWidgetForm<typeof endpoint.GET>();
  const t = useWidgetTranslation<typeof endpoint.GET>();
  const locale = useWidgetLocale();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const companyId = form.watch("companyId");
  const current =
    data && (!interactive || data.reportCompanyId === companyId)
      ? data
      : undefined;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("title")}
        subtitle={t("description")}
      />
      {interactive && (
        <ReportCompanyPicker
          label={t("company")}
          selectedId={companyId}
          reportId={current?.reportCompanyId ?? undefined}
          reportName={current?.companyName ?? undefined}
          onChange={(id) =>
            form.setValue("companyId", id, { shouldDirty: true })
          }
        />
      )}
      {interactive && !companyId ? (
        <EmptyBlock title={t("choose")} />
      ) : response?.success === false ? (
        <EmptyBlock title={response.message} />
      ) : current ? (
        <>
          <Div className="flex min-w-0 flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            {current.companyName && (
              <P className="min-w-0 text-sm font-medium [overflow-wrap:anywhere]">
                {current.companyName}
              </P>
            )}
            <P className="text-sm text-muted-foreground">
              {t("reportDay", {
                date: formatDocDate(current.asOfDate, locale),
              })}
            </P>
          </Div>
          {current.view && <SenseDashboardWidget inline />}
          <P className="text-sm text-muted-foreground">{t("scope")}</P>
          {interactive && current.balances.length > 0 && (
            <P className="text-sm text-muted-foreground">{t("ledgerScope")}</P>
          )}
        </>
      ) : null}
    </WidgetShell>
  );
}

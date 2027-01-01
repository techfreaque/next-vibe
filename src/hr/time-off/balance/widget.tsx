"use client";

import { Choice } from "next-vibe/dataflow/dashboard/widget/block-editor";
import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanelPager } from "next-vibe/unified-ui/templates/control-panel";
import { ControlPanelSearch } from "next-vibe/unified-ui/templates/control-panel/search";
import type { JSX } from "react";

import { currentLeaveYear } from "../../shared/leave-year";
import { useOpenTeam } from "../../shared/widget-parts";
import type definition from "./definition";
import { leaveBalanceLineCount, leaveBalancePage } from "./figures";
import { BALANCES_PAGE_SIZE } from "./layout";

/** Next year down to three years back, and the year on screen. */
function yearOptions(year: number): { value: string; label: string }[] {
  const now = currentLeaveYear();
  const years = new Set([now + 1, now, now - 1, now - 2, now - 3, year]);
  return [...years]
    .toSorted((left, right) => right - left)
    .map((value) => ({ value: String(value), label: String(value) }));
}

export function TimeOffBalanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const openTeam = useOpenTeam();
  const t = useWidgetTranslation<typeof definition.GET>();
  const year = form.watch("year") ?? data?.yearApplied;
  const companyId = data?.selectedCompanyId;
  const total = leaveBalanceLineCount(data?.balances ?? []);
  const page = leaveBalancePage(total, form.watch("page") ?? 1);
  return (
    <SenseDashboardWidget
      filters={
        <Div className="flex flex-col gap-2 @2xl:flex-row @2xl:items-end">
          <Div className="min-w-0 flex-1">
            <ControlPanelSearch
              locale={locale}
              searchable
              value={form.watch("search") ?? ""}
              placeholder={t("balance.search")}
              facets={[]}
              maxLength={160}
              onSearch={(search) => {
                form.setValue("page", 1, { shouldDirty: true });
                form.setValue("search", search || undefined, {
                  shouldDirty: true,
                });
              }}
            />
          </Div>
          {year !== undefined && (
            <Div className="w-full @2xl:w-32">
              <Choice
                label={t("fields.year.label")}
                value={String(year)}
                options={yearOptions(year)}
                onSelect={(value) => {
                  form.setValue("page", 1, { shouldDirty: true });
                  form.setValue("year", Number(value), { shouldDirty: true });
                }}
              />
            </Div>
          )}
          {companyId && (
            <Button
              type="button"
              variant="outline"
              onClick={() => openTeam({ companyId })}
            >
              {t("team.title")}
            </Button>
          )}
        </Div>
      }
      footer={
        <>
          {interactive && total > BALANCES_PAGE_SIZE && (
            <ControlPanelPager
              locale={locale}
              rowCount={Math.min(
                BALANCES_PAGE_SIZE,
                total - (page - 1) * BALANCES_PAGE_SIZE,
              )}
              paging={{
                currentPage: page,
                pageSizeApplied: BALANCES_PAGE_SIZE,
                total,
              }}
              onPage={(next) =>
                form.setValue("page", next, { shouldDirty: true })
              }
            />
          )}
          {total > 0 && (
            <P className="text-sm text-muted-foreground">
              {t("widget.holidaysHint")}
            </P>
          )}
        </>
      }
    />
  );
}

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
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanelPager } from "next-vibe/unified-ui/templates/control-panel";
import { ControlPanelSearch } from "next-vibe/unified-ui/templates/control-panel/search";
import type { JSX } from "react";

import type definition from "./definition";
import { leaveBalancePage } from "./figures";
import {
  BALANCES_PAGE_SIZE,
  FIRST_BALANCE_YEAR,
  LAST_BALANCE_YEAR,
} from "./layout";

const yearOptions = [
  ...Array(LAST_BALANCE_YEAR - FIRST_BALANCE_YEAR + 1).keys(),
].map((index) => {
  const value = String(LAST_BALANCE_YEAR - index);
  return { value, label: value };
});

export function TimeOffBalanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const year = form.watch("year") ?? data?.yearApplied;
  const companyId = data?.selectedCompanyId;
  const total = data?.balances.length ?? 0;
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
                options={yearOptions}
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
              onClick={() => {
                void import("../request/list/definition").then(
                  ({ default: requests }) =>
                    navigation.push(requests.GET, { data: { companyId } }),
                );
              }}
            >
              {t("workflow.cover")}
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

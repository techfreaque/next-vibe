"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { ControlPanelPager } from "next-vibe/unified-ui/templates/control-panel";
import type { JSX } from "react";

import type definition from "./definition";
import { leaveBalancePage } from "./figures";
import { BALANCES_PAGE_SIZE } from "./layout";

export function TimeOffBalanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const total = data?.balances.length ?? 0;
  const page = leaveBalancePage(total, form.watch("page") ?? 1);
  return (
    <SenseDashboardWidget
      footer={
        interactive && total > BALANCES_PAGE_SIZE ? (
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
        ) : undefined
      }
    />
  );
}

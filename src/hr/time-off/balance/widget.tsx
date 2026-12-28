"use client";

import {
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { HrListShell } from "../../shared/list-shell";
import { useAmountLabel } from "../../shared/widget-parts";
import type definition from "./definition";

export function TimeOffBalanceWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const amount = useAmountLabel();

  const openEmployee = (employeeId: string): void => {
    void import("../../employee/[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { employeeId } }),
    );
  };

  const rows = (data?.balances ?? []).map((balance) => {
    const remaining =
      balance.remaining === null
        ? t("widget.unlimited")
        : amount(balance.remaining, balance.unit);
    return {
      id: `${balance.employeeId}-${balance.typeId}`,
      title: `${balance.employeeName} · ${balance.typeName}`,
      subtitle: t("widget.balanceLine", {
        remaining,
        taken: amount(balance.taken, balance.unit),
        pending: amount(balance.pending, balance.unit),
      }),
      onOpen: (): void => openEmployee(balance.employeeId),
      cells: {
        employee: balance.employeeName,
        type: balance.typeName,
        allocated:
          balance.remaining === null
            ? ""
            : amount(balance.allocated, balance.unit),
        taken: amount(balance.taken, balance.unit),
        pending: amount(balance.pending, balance.unit),
        remaining:
          balance.remaining === null
            ? t("widget.unlimited")
            : amount(balance.remaining, balance.unit),
      },
    };
  });

  return (
    <HrListShell
      title={t("balance.title")}
      subtitle={
        data
          ? t("widget.balanceSubtitle", { year: String(data.yearApplied) })
          : undefined
      }
      hint={t("widget.holidaysHint")}
      loaded={data !== undefined}
      columns={[
        { id: "employee", label: t("fields.employeeId.label") },
        { id: "type", label: t("fields.typeId.label") },
        { id: "allocated", label: t("response.allocated"), numeric: true },
        { id: "taken", label: t("response.taken"), numeric: true },
        { id: "pending", label: t("response.pending"), numeric: true },
        { id: "remaining", label: t("response.remaining"), numeric: true },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyBalances")}
      // Balances only exist once leave is allocated for the year.
      emptyHint={t("widget.emptyAllocationsHint")}
    />
  );
}

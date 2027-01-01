"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX, ReactNode } from "react";

import { currentLeaveYear } from "../../../shared/leave-year";
import { HrListShell } from "../../../shared/list-shell";
import { TimeOffColumns, useAmountLabel } from "../../../shared/widget-parts";
import type definition from "./definition";

export function AllocationListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const employeeId = form.watch("employeeId");
  const year = form.watch("year");
  const companyId = data?.selectedCompanyId;

  return (
    <TimeOffColumns
      header={
        employeeId && year && companyId ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              void import("../../balance/definition").then(
                ({ default: balance }) =>
                  navigation.push(balance.GET, {
                    data: { companyId, employeeId, year },
                  }),
              );
            }}
          >
            {t("balance.titleShort")}
          </Button>
        ) : undefined
      }
    >
      {children}
    </TimeOffColumns>
  );
}

export function AllocationListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const amount = useAmountLabel();

  const openEmployee = (employeeId: string): void => {
    void import("../../../employee/[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { employeeId } }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: {
          employeeId: form?.getValues("employeeId"),
          year: form?.getValues("year") ?? currentLeaveYear(),
        },
      }),
    );
  };

  const rows = (data?.allocations ?? []).map((allocation) => ({
    id: allocation.id,
    title: allocation.employeeName,
    subtitle: `${allocation.typeName} ${allocation.year}: ${amount(allocation.amount, allocation.unit)}`,
    onOpen: (): void => openEmployee(allocation.employeeId),
    cells: {
      employee: allocation.employeeName,
      type: allocation.typeName,
      year: String(allocation.year),
      amount: amount(allocation.amount, allocation.unit),
      note: allocation.note ?? "",
    },
  }));

  return (
    <HrListShell
      title={t("allocationList.title")}
      subtitle={t("allocationList.description")}
      createLabel={data?.canWrite ? t("widget.newAllocation") : undefined}
      onCreate={data?.canWrite ? create : undefined}
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "employee", label: t("fields.employeeId.label") },
        { id: "type", label: t("fields.typeId.label") },
        { id: "year", label: t("fields.year.label") },
        { id: "amount", label: t("fields.amount.label"), numeric: true },
        { id: "note", label: t("fields.note.label") },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyAllocations")}
      emptyHint={t("widget.emptyAllocationsHint")}
    />
  );
}

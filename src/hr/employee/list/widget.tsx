"use client";

import { Button } from "next-vibe/ui/components/button";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useCreateInPicker } from "next-vibe/unified-ui/hooks/use-create-in-picker";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import { useCompanyAccess } from "@/companies/[companyId]/members/list/hooks";

import { HrStatusFilter, HrStatusFilterDB } from "../../enum";
import { HrFilterChips, HrListShell } from "../../shared/list-shell";
import { useOpenTeam } from "../../shared/widget-parts";
import type definition from "./definition";
import type { EmployeeListResponseOutput } from "./definition";

type Employee = EmployeeListResponseOutput["employees"][number];

function TeamButton(): JSX.Element {
  const openTeam = useOpenTeam();
  const data = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={() =>
        openTeam({ companyId: data?.selectedCompanyId ?? undefined })
      }
    >
      {t("team.title")}
    </Button>
  );
}

function CompanyAccessButton(): JSX.Element | null {
  const companyId = useWidgetValue<typeof definition.GET>()?.selectedCompanyId;
  const access = useCompanyAccess();
  return companyId ? (
    <Button
      type="button"
      size="sm"
      variant="outline"
      onClick={() => access.open(companyId)}
    >
      {access.label}
    </Button>
  ) : null;
}

export function EmployeeListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  return (
    <CollectionSlots
      toolbarLeading={
        <>
          <TeamButton />
          <CompanyAccessButton />
        </>
      }
    >
      {children}
    </CollectionSlots>
  );
}

export function EmployeeListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const status = form?.watch("status") ?? HrStatusFilter.ACTIVE;

  const open = (employee: Employee): void => {
    if (onPick) {
      onPick({ id: employee.id, name: employee.name });
      navigation.pop();
      return;
    }
    void import("../[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { employeeId: employee.id },
      }),
    );
  };
  const creatingHere = useCreateInPicker(data?.employees ?? []);
  const create = (): void => {
    if (onPick) {
      creatingHere();
    }
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: data?.selectedCompanyId
          ? { companyId: data.selectedCompanyId }
          : undefined,
        popNavigationOnSuccess: onPick ? 1 : undefined,
        // Over the list, so the list is still there to pick the new one.
        renderInModal: Boolean(onPick),
      }),
    );
  };

  const typePill = (employee: Employee): JSX.Element => (
    <StatusPill
      status={employee.employmentType}
      label={t(employee.employmentType)}
      variant={employee.isActive ? "info" : "muted"}
    />
  );

  const rows = (data?.employees ?? []).map((employee) => ({
    id: employee.id,
    title: employee.name,
    subtitle: [employee.jobTitle, employee.departmentName]
      .filter(Boolean)
      .join(" · "),
    muted: !employee.isActive,
    onOpen: (): void => open(employee),
    cells: {
      name: employee.name,
      job: employee.jobTitle ?? "",
      department: employee.departmentName ?? "",
      manager: employee.managerName ?? "",
      type: typePill(employee),
      start: employee.startDate
        ? formatDocDate(new Date(employee.startDate), locale)
        : "",
    },
  }));

  return (
    <HrListShell
      title={t("employeeList.title")}
      subtitle={
        data
          ? t("widget.count", {
              shown: String(data.employees.length),
              total: String(data.total),
            })
          : undefined
      }
      createLabel={data?.canWrite ? t("widget.newEmployee") : undefined}
      onCreate={data?.canWrite ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <>
          {!onPick && (
            <>
              <TeamButton />
              <CompanyAccessButton />
            </>
          )}
          <HrFilterChips
            values={HrStatusFilterDB}
            current={status}
            label={(value) => t(value)}
            onSelect={(value) => {
              form?.setValue("page", 1, { shouldDirty: true });
              form?.setValue("status", value, { shouldDirty: true });
            }}
          />
        </>
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "name", label: t("fields.name.label") },
        { id: "job", label: t("fields.jobTitle.label") },
        { id: "department", label: t("fields.departmentId.label") },
        { id: "manager", label: t("fields.managerId.label") },
        { id: "type", label: t("fields.employmentType.label") },
        { id: "start", label: t("fields.startDate.label") },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyEmployees")}
      emptyHint={t("widget.emptyEmployeesHint")}
    />
  );
}

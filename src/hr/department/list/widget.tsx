"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useCreateInPicker } from "next-vibe/unified-ui/hooks/use-create-in-picker";
import type { JSX } from "react";

import { HrStatusFilter, HrStatusFilterDB } from "../../enum";
import { HrFilterChips, HrListShell } from "../../shared/list-shell";
import type definition from "./definition";
import type { DepartmentListResponseOutput } from "./definition";

type Department = DepartmentListResponseOutput["departments"][number];

export function DepartmentListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const status = form?.watch("status") ?? HrStatusFilter.ACTIVE;
  const companyId = data?.selectedCompanyId ?? undefined;

  const openEmployees = (department: Department): void => {
    if (onPick) {
      onPick({ id: department.id, name: department.name });
      navigation.pop();
      return;
    }
    void import("../../employee/list/definition").then((def) =>
      navigation.push(def.default.GET, {
        data: { companyId, departmentId: department.id },
      }),
    );
  };
  const edit = (department: Department): void => {
    void import("../[departmentId]/update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { departmentId: department.id },
      }),
    );
  };
  const creatingHere = useCreateInPicker(data?.departments ?? []);
  const create = (): void => {
    if (onPick) {
      creatingHere();
    }
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: companyId ? { companyId } : undefined,
        popNavigationOnSuccess: onPick ? 1 : undefined,
        // Over the list, so the list is still there to pick the new one.
        renderInModal: Boolean(onPick),
      }),
    );
  };

  const rows = (data?.departments ?? []).map((department) => {
    const actions =
      interactive && data?.canWrite && !onPick ? (
        <Div className="flex justify-end">
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={(event) => {
              event?.stopPropagation();
              edit(department);
            }}
          >
            {t("widget.edit")}
          </Button>
        </Div>
      ) : null;
    return {
      actions,
      id: department.id,
      title: department.path,
      subtitle: [
        department.managerName,
        t("widget.headcount", { count: String(department.employeeCount) }),
      ]
        .filter(Boolean)
        .join(" · "),
      muted: !department.isActive,
      onOpen: (): void => openEmployees(department),
      cells: {
        name: department.path,
        code: department.code ?? "",
        manager: department.managerName ?? "",
        headcount: String(department.employeeCount),
        actions,
      },
    };
  });

  return (
    <HrListShell
      title={t("departmentList.title")}
      subtitle={t("departmentList.description")}
      createLabel={data?.canWrite ? t("widget.newDepartment") : undefined}
      onCreate={data?.canWrite ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <HrFilterChips
          values={HrStatusFilterDB}
          current={status}
          label={(value) => t(value)}
          onSelect={(value) => {
            form?.setValue("page", 1, { shouldDirty: true });
            form?.setValue("status", value, { shouldDirty: true });
          }}
        />
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "name", label: t("fields.name.label") },
        { id: "code", label: t("fields.code.label") },
        { id: "manager", label: t("fields.managerEmployeeId.label") },
        { id: "headcount", label: t("response.employeeCount"), numeric: true },
        { id: "actions", label: "" },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyDepartments")}
      emptyHint={t("widget.emptyDepartmentsHint")}
    />
  );
}

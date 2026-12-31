"use client";

import { SenseDashboardWidget } from "next-vibe/dataflow/dashboard/widget/dashboard";
import { Button } from "next-vibe/ui/components/button";
import { Span } from "next-vibe/ui/components/span";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import type { JSX, ReactNode } from "react";

import { ProjectsScope, ProjectsScopeDB, TaskInbox } from "../../enum";
import {
  ProjectsFilterChips,
  ProjectsListShell,
} from "../../shared/list-shell";
import { ProjectStatusPill, useHoursLabel } from "../../shared/widget-parts";
import type definition from "./definition";
import type { ProjectListResponseOutput } from "./definition";

type Project = ProjectListResponseOutput["projects"][number];

function statusPill(status: Project["status"]): JSX.Element {
  return <ProjectStatusPill status={status} />;
}

export function ProjectListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const onPick = usePickerCallback<{ id: string; name: string }>();
  const scope = form?.watch("scope") ?? ProjectsScope.ALL;

  const open = (project: Project): void => {
    if (onPick) {
      onPick({ id: project.id, name: project.name });
      navigation.pop();
      return;
    }
    void import("../[projectId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { projectId: project.id },
      }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: data?.selectedCompanyId
          ? { companyId: data.selectedCompanyId }
          : undefined,
      }),
    );
  };

  const rows = (data?.projects ?? []).map((project) => ({
    id: project.id,
    title: project.name,
    subtitle: [
      project.code,
      project.partnerName,
      project.endDate && formatDocDate(project.endDate, locale),
      project.overdue && t("enums.inbox.overdue"),
    ]
      .filter(Boolean)
      .join(" · "),
    onOpen: (): void => open(project),
    cells: {
      name: project.name,
      customer: project.partnerName ?? "",
      manager: project.managerName ?? "",
      status: statusPill(project.status),
      hours:
        project.budgetHours === null
          ? hours(project.hoursLogged)
          : t("widget.hoursOfBudget", {
              logged: hours(project.hoursLogged),
              budget: hours(project.budgetHours),
            }),
      toInvoice:
        project.toInvoiceAmount > 0
          ? formatMoney(project.toInvoiceAmount, project.currency, locale)
          : "",
    },
  }));

  return (
    <ProjectsListShell
      title={t("projectList.title")}
      subtitle={
        data
          ? t("widget.count", {
              shown: String(data.projects.length),
              total: String(data.total),
            })
          : undefined
      }
      createLabel={
        data?.canWrite && !onPick ? t("widget.newProject") : undefined
      }
      onCreate={data?.canWrite && !onPick ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <ProjectsFilterChips
          values={ProjectsScopeDB}
          current={scope}
          label={(value) => t(value)}
          onSelect={(value) => {
            form?.setValue("page", 1, { shouldDirty: true });
            form?.setValue("scope", value, { shouldDirty: true });
          }}
        />
      }
      summary={
        !onPick && data?.dashboardView ? (
          <SenseDashboardWidget inline filters={<></>} />
        ) : undefined
      }
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "name", label: t("fields.name.label") },
        { id: "customer", label: t("fields.partnerId.label") },
        { id: "manager", label: t("fields.managerEmployeeId.label") },
        { id: "status", label: t("fields.status.label") },
        { id: "hours", label: t("response.hoursLogged"), numeric: true },
        {
          id: "toInvoice",
          label: t("response.toInvoiceAmount"),
          numeric: true,
        },
      ]}
      rows={rows}
      emptyTitle={t("widget.emptyProjects")}
      emptyHint={t("widget.emptyProjectsHint")}
    />
  );
}

export function ProjectCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.GET>();
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.GET>();
  const openOverdueTasks = (): void => {
    void import("../../task/list/definition").then(({ default: tasks }) =>
      navigation.push(tasks.GET, {
        data: {
          companyId: form?.getValues("companyId"),
          inbox: TaskInbox.OVERDUE,
        },
      }),
    );
  };
  return (
    <CollectionSlots
      toolbarLeading={
        interactive && (
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={openOverdueTasks}
          >
            {t("widget.overdueWork")}
          </Button>
        )
      }
      renderCell={(column, value, row) =>
        interactive &&
        column === "endDate" &&
        typeof value === "string" &&
        row.overdue === true ? (
          <Span className="flex flex-wrap gap-x-1.5">
            <Span>{formatDocDate(value, locale)}</Span>
            <Span className="font-medium text-destructive">
              {t("enums.inbox.overdue")}
            </Span>
          </Span>
        ) : undefined
      }
    >
      {children}
    </CollectionSlots>
  );
}

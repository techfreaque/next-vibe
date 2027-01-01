"use client";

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
import type { JSX, ReactNode } from "react";

import { TimeOffRequestScope, TimeOffRequestScopeDB } from "../../../enum";
import { HrFilterChips, HrListShell } from "../../../shared/list-shell";
import {
  formatTimeOffPeriod,
  TimeOffColumns,
  TimeOffStatusPill,
  useAmountLabel,
  useOpenTeam,
} from "../../../shared/widget-parts";
import { nextWeekBounds } from "../../../shared/work-calendar";
import type definition from "./definition";
import type { TimeOffRequestListResponseOutput } from "./definition";

type TimeOffRequest = TimeOffRequestListResponseOutput["requests"][number];
type Action = "submit" | "approve" | "refuse" | "cancel";

function statusPill(request: TimeOffRequest): JSX.Element {
  return <TimeOffStatusPill status={request.status} />;
}

export function TimeOffListControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const openTeam = useOpenTeam();
  const week = form?.watch("nextWeek") ? nextWeekBounds() : undefined;
  return (
    <TimeOffColumns
      calendarRange={week}
      rowDetail={({ startDate, endDate }) =>
        typeof startDate === "string" && typeof endDate === "string"
          ? formatTimeOffPeriod(startDate, endDate, locale)
          : undefined
      }
      header={
        <Div className="flex flex-wrap items-center gap-3 px-1 py-2">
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
          {week && (
            <P className="text-sm text-muted-foreground">
              {formatTimeOffPeriod(week.start, week.end, locale)}
            </P>
          )}
        </Div>
      }
    >
      {children}
    </TimeOffColumns>
  );
}

export function TimeOffRequestListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const amount = useAmountLabel();
  const scope = form?.watch("scope") ?? TimeOffRequestScope.ALL;
  const nextWeek = form?.watch("nextWeek") === true;
  const companyId = data?.selectedCompanyId ?? undefined;

  const run = (request: TimeOffRequest, action: Action): void => {
    const urlPathParams = { requestId: request.id };
    if (action === "submit") {
      void import("../[requestId]/submit/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else if (action === "approve") {
      void import("../[requestId]/approve/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else if (action === "refuse") {
      void import("../[requestId]/refuse/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else {
      void import("../[requestId]/cancel/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    }
  };
  const openEmployee = (request: TimeOffRequest): void => {
    void import("../../../employee/[employeeId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { employeeId: request.employeeId },
      }),
    );
  };
  const create = (): void => {
    void import("../create/definition").then((def) =>
      navigation.push(def.default.POST, {
        data: {
          employeeId: form?.getValues("employeeId"),
          typeId: form?.getValues("typeId"),
        },
      }),
    );
  };

  const actionsFor = (request: TimeOffRequest): JSX.Element | null => {
    const buttons: { action: Action; label: string }[] = [
      ...(request.canSubmit
        ? [{ action: "submit" as const, label: t("widget.submit") }]
        : []),
      ...(request.canDecide
        ? [
            { action: "approve" as const, label: t("widget.approve") },
            { action: "refuse" as const, label: t("widget.refuse") },
          ]
        : []),
      ...(request.canCancel
        ? [{ action: "cancel" as const, label: t("widget.cancelRequest") }]
        : []),
    ];
    if (!interactive || buttons.length === 0) {
      return null;
    }
    return (
      <Div className="flex flex-wrap justify-end gap-1">
        {buttons.map((button) => (
          <Button
            key={button.action}
            type="button"
            size="sm"
            variant={button.action === "approve" ? "default" : "ghost"}
            onClick={(event) => {
              event?.stopPropagation();
              run(request, button.action);
            }}
          >
            {button.label}
          </Button>
        ))}
      </Div>
    );
  };

  const period = (request: TimeOffRequest): string =>
    formatTimeOffPeriod(request.startDate, request.endDate, locale);

  const rows = (data?.requests ?? []).map((request) => ({
    id: request.id,
    title: `${request.employeeName} · ${request.typeName}`,
    subtitle: `${period(request)} · ${amount(request.amount, request.unit)} · ${t(request.status)}`,
    onOpen: (): void => openEmployee(request),
    actions: actionsFor(request),
    cells: {
      employee: request.employeeName,
      type: request.typeName,
      period: period(request),
      amount: amount(request.amount, request.unit),
      status: statusPill(request),
      actions: actionsFor(request),
    },
  }));

  return (
    <HrListShell
      title={t("requestList.title")}
      subtitle={t("requestList.description")}
      createLabel={data?.canWrite ? t("widget.newRequest") : undefined}
      onCreate={data?.canWrite ? create : undefined}
      search={form?.watch("search") ?? ""}
      onSearch={(value) => {
        form?.setValue("page", 1, { shouldDirty: true });
        form?.setValue("search", value, { shouldDirty: true });
      }}
      filters={
        <>
          <Button
            type="button"
            size="sm"
            variant={nextWeek ? "secondary" : "outline"}
            aria-pressed={nextWeek}
            onClick={() => {
              form?.setValue("page", 1, { shouldDirty: true });
              form?.setValue("scope", TimeOffRequestScope.ALL, {
                shouldDirty: true,
              });
              form?.setValue("status", undefined, { shouldDirty: true });
              form?.setValue("nextWeek", nextWeek ? undefined : true, {
                shouldDirty: true,
              });
            }}
          >
            {t("workflow.nextWeek")}
          </Button>
          <HrFilterChips
            values={TimeOffRequestScopeDB}
            current={scope}
            label={(value) => t(value)}
            onSelect={(value) => {
              form?.setValue("page", 1, { shouldDirty: true });
              form?.setValue("nextWeek", undefined, { shouldDirty: true });
              form?.setValue("scope", value, { shouldDirty: true });
            }}
          />
        </>
      }
      hint={companyId ? undefined : t("widget.noCompany")}
      loaded={data !== undefined}
      paging={data}
      onPage={(page) => form?.setValue("page", page, { shouldDirty: true })}
      columns={[
        { id: "employee", label: t("fields.employeeId.label") },
        { id: "type", label: t("fields.typeId.label") },
        { id: "period", label: t("widget.period") },
        { id: "amount", label: t("fields.amount.label"), numeric: true },
        { id: "status", label: t("fields.requestStatus.label") },
        { id: "actions", label: "" },
      ]}
      rows={rows}
      emptyTitle={
        scope === TimeOffRequestScope.TO_APPROVE
          ? t("widget.nothingToApprove")
          : t("widget.emptyRequests")
      }
    />
  );
}

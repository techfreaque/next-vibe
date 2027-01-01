"use client";

import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { P } from "next-vibe/ui/components/typography";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { type JSX, type ReactNode, useId } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import {
  TimeOffRequestScope,
  TimeOffRequestScopeDB,
  TimeOffRequestStatus,
} from "../../../enum";
import { HrFilterChips, HrListShell } from "../../../shared/list-shell";
import {
  formatTimeOffPeriod,
  TimeOffColumns,
  TimeOffStatusPill,
  useAmountLabel,
} from "../../../shared/widget-parts";
import { nextWeekBounds } from "../../../shared/work-calendar";
import type { TimeOffRequestListResponseOutput } from "./definition";
import definition from "./definition";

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
  const submit = useWidgetOnSubmit();
  const data = useWidgetValue<typeof definition.GET>();
  const departmentId = form?.watch("departmentId");
  const selectedDepartment = data?.requests.find(
    (row) => row.departmentId === departmentId,
  )?.departmentName;
  const companyId = data?.selectedCompanyId;
  const nextWeek = form?.watch("nextWeek");
  const date = formatAccountingDateInput(form?.watch("onDate"));
  const dateId = useId();
  const week = nextWeekBounds();
  return (
    <TimeOffColumns
      calendarRange={nextWeek ? week : undefined}
      rowDetail={({ startDate, endDate, departmentName }) =>
        typeof startDate === "string" && typeof endDate === "string"
          ? [
              date && typeof departmentName === "string" ? departmentName : "",
              formatTimeOffPeriod(startDate, endDate, locale),
            ]
              .filter(Boolean)
              .join(" · ")
          : undefined
      }
      header={
        <Div className="flex flex-col gap-2 px-1 py-2 @xl:flex-row @xl:items-end">
          <Div className="w-full @xl:w-64">
            <Label htmlFor={dateId}>{t("workflow.coverDate")}</Label>
            <DatePicker
              id={dateId}
              locale={locale}
              placeholder=""
              value={date ? new Date(`${date}T00:00:00`) : undefined}
              onChange={(picked) => {
                const day = formatAccountingDateInput(picked);
                if (day === date) {
                  return;
                }
                if (day && !date) {
                  form.setValue("scope", TimeOffRequestScope.ALL);
                  form.setValue("status", TimeOffRequestStatus.APPROVED);
                  form.setValue("nextWeek", undefined);
                  form.setValue("fromDate", undefined);
                }
                form.setValue("onDate", day ? new Date(day) : undefined);
                submit?.();
              }}
            />
          </Div>
          {date && companyId && (
            <Div className="w-full @xl:w-64">
              <EntityPickerFieldWidget
                fieldName="departmentId"
                field={definition.GET.fields.children.departmentId}
                listData={{ companyId }}
                selectedLabel={selectedDepartment ?? undefined}
                showPrefilled
                onValueChange={() => submit?.()}
              />
            </Div>
          )}
          {date && departmentId && data?.department && (
            <P className="px-2 py-2 text-sm">
              {t("workflow.notAway", {
                present: data.department.notAway.length,
                total: data.department.total,
              })}
              {data.department.notAway.length > 0
                ? ` (${data.department.notAway.join(", ")})`
                : ""}
            </P>
          )}
          {nextWeek && (
            <P className="px-2 py-2 text-sm text-muted-foreground">
              {t("workflow.weekRange", {
                start: formatDocDate(week.start, locale),
                end: formatDocDate(week.end, locale),
              })}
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

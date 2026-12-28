"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";

import { HrBackButton, useAmountLabel } from "../../../shared/widget-parts";
import { DEFAULT_WORK_WEEK } from "../../../shared/work-calendar";
import type definition from "./definition";

export function EmployeeGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const amount = useAmountLabel();

  if (!data) {
    return (
      <AdminRecordDetail
        title={t("employeeGet.title")}
        backButton={<HrBackButton />}
        state={{ kind: "loading", label: t("widget.loading") }}
      />
    );
  }

  const employeeId = data.id;
  const day = (value: string | null): string | null =>
    value ? formatDocDate(value, locale) : null;
  const edit = (): void => {
    void import("../update/definition").then((def) =>
      navigation.push(def.default.PATCH, {
        urlPathParams: { employeeId },
        popNavigationOnSuccess: 1,
      }),
    );
  };
  const archive = (): void => {
    void import("../archive/definition").then((def) =>
      navigation.push(def.default.POST, { urlPathParams: { employeeId } }),
    );
  };
  const requestTimeOff = (): void => {
    void import("../../../time-off/request/create/definition").then((def) =>
      navigation.push(def.default.POST, { data: { employeeId } }),
    );
  };
  const openEmployee = (id: string): void => {
    void import("./definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { employeeId: id } }),
    );
  };

  const remainingFacts = data.balances
    .filter((balance) => balance.remaining !== null)
    .map((balance) => ({
      key: `remaining-${balance.typeId}`,
      label: balance.typeName,
      value: t("widget.remainingOf", {
        remaining: amount(balance.remaining ?? 0, balance.unit),
        allocated: String(balance.allocated),
      }),
    }));

  return (
    <AdminRecordDetail
      locale={locale}
      title={data.name}
      subtitle={
        [data.jobTitle, data.departmentName].filter(Boolean).join(" · ") ||
        undefined
      }
      status={{
        status: data.isActive ? "active" : "archived",
        variant: data.isActive ? "success" : "muted",
        label: data.isActive ? t("widget.active") : t("widget.archived"),
      }}
      backButton={<HrBackButton />}
      primaryAction={
        data.canWrite
          ? { key: "edit", label: t("widget.edit"), onClick: edit }
          : undefined
      }
      secondaryActions={
        data.isActive
          ? [
              {
                key: "time-off",
                label: t("widget.requestTimeOff"),
                onClick: requestTimeOff,
              },
            ]
          : undefined
      }
      moreActions={
        data.canWrite && data.isActive
          ? [
              {
                key: "archive",
                label: t("widget.archive"),
                onClick: archive,
                destructive: true,
              },
            ]
          : undefined
      }
      facts={[
        {
          key: "taken",
          label: t("response.daysTakenThisYear"),
          value:
            data.daysTakenThisYear === null
              ? undefined
              : amount(data.daysTakenThisYear, "enums.timeOffUnit.days"),
        },
        ...remainingFacts,
        {
          key: "reports",
          label: t("response.directReports"),
          value: String(data.directReports.length),
        },
      ]}
    >
      <Div className="flex min-w-0 flex-col gap-4">
          <SectionGroup title={t("widget.sectionWork")}>
            <DetailGrid columns={2}>
              {data.employeeNumber && (
                <DetailField
                  label={t("fields.employeeNumber.label")}
                  value={data.employeeNumber}
                />
              )}
              <DetailField
                label={t("fields.employmentType.label")}
                value={t(data.employmentType)}
              />
              <DetailField
                label={t("fields.departmentId.label")}
                value={data.departmentName}
              />
              {data.managerName && (
                <DetailField
                  label={t("fields.managerId.label")}
                  value={data.managerName}
                />
              )}
              <DetailField
                label={t("fields.weeklyHours.label")}
                value={
                  data.weeklyHours === null ? null : String(data.weeklyHours)
                }
              />
              <DetailField
                label={t("fields.workWeek.label")}
                value={
                  (data.workWeek ?? DEFAULT_WORK_WEEK)
                    .map((value) => t(value))
                    .join(", ") || t("widget.datedShiftsOnly")
                }
              />
              {data.extraWorkDays.length > 0 && (
                <DetailField
                  label={t("fields.extraWorkDays.label")}
                  value={data.extraWorkDays.map(day).join(", ")}
                />
              )}
              {data.daysOff.length > 0 && (
                <DetailField
                  label={t("fields.daysOff.label")}
                  value={data.daysOff.map(day).join(", ")}
                />
              )}
              {data.country && (
                <DetailField
                  label={t("fields.country.label")}
                  value={
                    data.country
                      ? formatCountryDisplayName(data.country, locale)
                      : null
                  }
                />
              )}
              <DetailField
                label={t("fields.startDate.label")}
                value={day(data.startDate)}
              />
              {data.endDate && (
                <DetailField
                  label={t("fields.endDate.label")}
                  value={day(data.endDate)}
                />
              )}
              {data.workEmail && (
                <DetailField
                  label={t("fields.workEmail.label")}
                  value={data.workEmail}
                />
              )}
              {data.workPhone && (
                <DetailField
                  label={t("fields.workPhone.label")}
                  value={data.workPhone}
                />
              )}
              <DetailField
                label={t("fields.loginEmail.label")}
                value={data.loginEmail ?? t("widget.noLogin")}
              />
            </DetailGrid>
          </SectionGroup>
          {data.canSeePrivate &&
          (data.iban || data.hourlyCost !== null || data.notes) ? (
            <SectionGroup title={t("widget.sectionPrivate")}>
              <DetailGrid columns={2}>
                {data.iban && (
                  <DetailField
                    label={t("fields.iban.label")}
                    value={data.iban}
                    mono
                  />
                )}
                <DetailField
                  label={t("fields.hourlyCost.label")}
                  value={
                    data.hourlyCost === null ? null : String(data.hourlyCost)
                  }
                />
                {data.notes && (
                  <DetailField
                    label={t("fields.notes.label")}
                    value={data.notes}
                  />
                )}
              </DetailGrid>
            </SectionGroup>
          ) : null}
          {data.balances.length > 0 ? (
            <SectionGroup
              title={t("widget.sectionTimeOff", { year: String(data.year) })}
            >
              <RecordTable
                label={t("widget.sectionTimeOff", { year: String(data.year) })}
                columns={[
                  { id: "type", label: t("fields.typeId.label") },
                  {
                    id: "allocated",
                    label: t("response.allocated"),
                    numeric: true,
                  },
                  { id: "taken", label: t("response.taken"), numeric: true },
                  {
                    id: "pending",
                    label: t("response.pending"),
                    numeric: true,
                  },
                  {
                    id: "remaining",
                    label: t("response.remaining"),
                    numeric: true,
                  },
                ]}
                rows={data.balances.map((balance) => ({
                  id: balance.typeId,
                  cells: {
                    type: balance.typeName,
                    allocated:
                      balance.remaining === null
                        ? ""
                        : String(balance.allocated),
                    taken: String(balance.taken),
                    pending: String(balance.pending),
                    remaining:
                      balance.remaining === null
                        ? t("widget.unlimited")
                        : String(balance.remaining),
                  },
                }))}
                compact={
                  <Div className="divide-y rounded-sm border">
                    {data.balances.map((balance) => (
                      <Div
                        key={balance.typeId}
                        className="flex justify-between gap-3 px-3 py-2 text-sm"
                      >
                        <Span>{balance.typeName}</Span>
                        <Span className="tabular-nums text-muted-foreground">
                          {balance.remaining === null
                            ? t("widget.unlimited")
                            : amount(balance.remaining, balance.unit)}
                        </Span>
                      </Div>
                    ))}
                  </Div>
                }
              />
            </SectionGroup>
          ) : null}
        {data.directReports.length > 0 && (
          <SectionGroup title={t("response.directReports")}>
            <Div className="flex flex-col divide-y">
              {data.directReports.map((report) => (
                <Div
                  key={report.id}
                  tabIndex={0}
                  onClick={() => openEmployee(report.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      openEmployee(report.id);
                    }
                  }}
                  className="flex cursor-pointer flex-col py-2 text-sm hover:bg-muted/40"
                >
                  <Span className="font-medium">{report.name}</Span>
                  {report.jobTitle ? (
                    <Span className="text-muted-foreground">
                      {report.jobTitle}
                    </Span>
                  ) : null}
                </Div>
              ))}
            </Div>
          </SectionGroup>
        )}
      </Div>
    </AdminRecordDetail>
  );
}

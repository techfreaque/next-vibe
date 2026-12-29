"use client";

import { formatCountryDisplayName } from "next-vibe/core/i18n/core/display-names";
import { Choice } from "next-vibe/dataflow/dashboard/widget/block-editor";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { type JSX, useState } from "react";

import { TimeOffRequestScope, TimeOffRequestStatus } from "../../../enum";
import {
  formatTimeOffPeriod,
  HrBackButton,
  useAmountLabel,
} from "../../../shared/widget-parts";
import { DEFAULT_WORK_WEEK } from "../../../shared/work-calendar";
import balanceDefinition from "../../../time-off/balance/definition";
import requestList from "../../../time-off/request/list/definition";
import type definition from "./definition";

export function EmployeeGetWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const amount = useAmountLabel();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const [fromDate] = useState(
    () => new Date(new Date().toISOString().slice(0, 10)),
  );
  const upcoming = useApiQuery({
    endpoint: requestList.GET,
    requestData: {
      companyId: data?.companyId,
      employeeId: data?.id,
      scope: TimeOffRequestScope.ALL,
      status: TimeOffRequestStatus.APPROVED,
      fromDate,
      page: 1,
      pageSize: 3,
    },
    options: { enabled: Boolean(data && data.daysTakenThisYear !== null) },
    logger,
    user,
  });
  const upcomingRequests = upcoming.data?.requests ?? [];

  const [pickedYear, setPickedYear] = useState<string>();
  const upcomingYear = upcomingRequests[0]?.startDate.slice(0, 4);
  const balanceYear = Number(pickedYear ?? upcomingYear ?? data?.year);
  const otherBalance = useApiQuery({
    endpoint: balanceDefinition.GET,
    requestData: {
      companyId: data?.companyId,
      employeeId: data?.id,
      year: balanceYear,
    },
    options: {
      enabled: Boolean(
        data && Number.isFinite(balanceYear) && balanceYear !== data.year,
      ),
    },
    logger,
    user,
  });

  const response = useWidgetResponse();

  if (!data || response?.success === false) {
    return (
      <AdminRecordDetail
        title={t("employeeGet.title")}
        backButton={<HrBackButton />}
        state={
          response?.success === false
            ? { kind: "error", title: response.message }
            : { kind: "loading", label: t("widget.loading") }
        }
      />
    );
  }

  const employeeId = data.id;
  const balances =
    balanceYear === data.year
      ? data.balances
      : otherBalance.data?.yearApplied === balanceYear
        ? otherBalance.data.balances
        : [];
  const balanceYears = [
    ...new Set([data.year - 1, data.year, data.year + 1, balanceYear]),
  ]
    .filter((year) => year >= 2000 && year <= 2100)
    .toSorted((left, right) => left - right);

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
  const grantTimeOff = (): void => {
    void import("../../../time-off/allocation/create/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.POST, {
          data: { employeeId, year: balanceYear },
          popNavigationOnSuccess: 1,
        }),
    );
  };
  const openAllowances = (): void => {
    void import("../../../time-off/allocation/list/definition").then(
      ({ default: endpoint }) =>
        navigation.push(endpoint.GET, {
          data: { companyId: data.companyId, employeeId, year: balanceYear },
        }),
    );
  };
  const openEmployee = (id: string): void => {
    void import("./definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { employeeId: id } }),
    );
  };

  const remainingFacts = balances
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
        data.canRequestTimeOff
          ? {
              key: "time-off",
              label: t("widget.requestTimeOff"),
              onClick: requestTimeOff,
            }
          : data.canWrite
            ? { key: "edit", label: t("widget.edit"), onClick: edit }
            : undefined
      }
      secondaryActions={
        data.canWrite && data.canRequestTimeOff
          ? [{ key: "edit", label: t("widget.edit"), onClick: edit }]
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
        {upcomingRequests.length > 0 && (
          <SectionGroup title={t("workflow.upcoming")}>
            <Div className="flex flex-col divide-y">
              {upcomingRequests.map((request) => (
                <Div
                  key={request.id}
                  className="flex flex-wrap justify-between gap-x-4 gap-y-1 py-2 text-sm"
                >
                  <Span className="font-medium">
                    {formatTimeOffPeriod(
                      request.startDate,
                      request.endDate,
                      locale,
                    )}
                  </Span>
                  <Span>
                    {[
                      request.typeName,
                      amount(request.amount, request.unit),
                    ].join(" · ")}
                  </Span>
                </Div>
              ))}
            </Div>
            <Button
              type="button"
              variant="outline"
              className="mt-2"
              onClick={() =>
                navigation.push(requestList.GET, {
                  data: { companyId: data.companyId, employeeId },
                })
              }
            >
              {t("requestList.titleShort")}
            </Button>
          </SectionGroup>
        )}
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
            {(data.canWrite || data.loginEmail) && (
              <DetailField
                label={t("fields.loginEmail.label")}
                value={data.loginEmail ?? t("widget.noLogin")}
              />
            )}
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
        {data.daysTakenThisYear !== null || data.canWrite ? (
          <SectionGroup
            title={t("widget.sectionTimeOff", { year: String(balanceYear) })}
          >
            <Div className="mb-3 w-full max-w-48">
              <Choice
                label={t("fields.year.label")}
                value={String(balanceYear)}
                options={balanceYears.map((year) => ({
                  value: String(year),
                  label: String(year),
                }))}
                onSelect={setPickedYear}
              />
            </Div>
            {otherBalance.isLoading && (
              <Span aria-live="polite">{t("widget.loading")}</Span>
            )}
            {otherBalance.error && (
              <Span role="alert">{otherBalance.error.message}</Span>
            )}
            {data.canWrite && (
              <Div className="mb-3 flex flex-wrap gap-2">
                {data.isActive && (
                  <Button size="sm" onClick={grantTimeOff}>
                    {t("allocationCreate.title")}
                  </Button>
                )}
                <Button size="sm" variant="outline" onClick={openAllowances}>
                  {t("allocationList.titleShort")}
                </Button>
              </Div>
            )}
            {balances.length > 0 && (
              <RecordTable
                label={t("widget.sectionTimeOff", {
                  year: String(balanceYear),
                })}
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
                rows={balances.map((balance) => ({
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
                    {balances.map((balance) => (
                      <Div
                        key={balance.typeId}
                        className="space-y-2 px-3 py-2 text-sm"
                      >
                        <Span className="font-medium">{balance.typeName}</Span>
                        <DetailGrid columns={2}>
                          {balance.remaining !== null && (
                            <DetailField
                              label={t("response.allocated")}
                              value={amount(balance.allocated, balance.unit)}
                            />
                          )}
                          <DetailField
                            label={t("response.taken")}
                            value={amount(balance.taken, balance.unit)}
                          />
                          <DetailField
                            label={t("response.pending")}
                            value={amount(balance.pending, balance.unit)}
                          />
                          <DetailField
                            label={t("response.remaining")}
                            value={
                              balance.remaining === null
                                ? t("widget.unlimited")
                                : amount(balance.remaining, balance.unit)
                            }
                          />
                        </DetailGrid>
                      </Div>
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>
        ) : null}
        {data.directReports.length > 0 && (
          <SectionGroup title={t("response.directReports")}>
            <Div className="flex flex-col divide-y">
              {data.directReports.map((report) => (
                <Button
                  key={report.id}
                  type="button"
                  variant="ghost"
                  onClick={() => openEmployee(report.id)}
                  className="h-auto min-h-9 flex-col items-start whitespace-normal text-left"
                >
                  <Span className="font-medium">{report.name}</Span>
                  {report.jobTitle ? (
                    <Span className="text-muted-foreground">
                      {report.jobTitle}
                    </Span>
                  ) : null}
                </Button>
              ))}
            </Div>
          </SectionGroup>
        )}
      </Div>
    </AdminRecordDetail>
  );
}

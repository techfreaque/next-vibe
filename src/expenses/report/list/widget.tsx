"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponse,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { CollectionSlots } from "next-vibe/unified-ui/templates/collection/slots";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX, ReactNode } from "react";

import { ExpenseReportScope, ExpenseReportScopeDB } from "../../enum";
import {
  ExpensesBackButton,
  ExpenseStatusPill,
} from "../../shared/widget-parts";
import type definition from "./definition";
import type { ExpenseReportListResponseOutput } from "./definition";
import { ExpenseRepaymentBlocks } from "./repayment-blocks";

type Report = ExpenseReportListResponseOutput["reports"][number];
type Action = "approve" | "refuse" | "post" | "reimburse";

export function ExpenseReportListWidget(): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const interactive = useWidgetIsInteractive();
  const response = useWidgetResponse();
  const read = useWidgetEndpointMutations()?.read;
  const onPick = usePickerCallback<Report>();
  const scope = form?.watch("scope") ?? ExpenseReportScope.ALL;
  const search = form?.watch("search") ?? "";

  const open = (report: Report): void => {
    if (onPick) {
      onPick(report);
      navigation.pop();
      return;
    }
    void import("../[reportId]/get/definition").then((def) =>
      navigation.push(def.default.GET, {
        urlPathParams: { reportId: report.id },
      }),
    );
  };
  const run = (report: Report, action: Action): void => {
    const urlPathParams = { reportId: report.id };
    if (action === "approve") {
      void import("../[reportId]/approve/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else if (action === "refuse") {
      void import("../[reportId]/refuse/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else if (action === "post") {
      void import("../[reportId]/post/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    } else {
      void import("../[reportId]/reimburse/definition").then((def) =>
        navigation.push(def.default.POST, { urlPathParams }),
      );
    }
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

  const actionsFor = (report: Report): JSX.Element | null => {
    const buttons: { action: Action; label: string }[] = [
      ...(report.canDecide
        ? [
            { action: "approve" as const, label: t("widget.approve") },
            { action: "refuse" as const, label: t("widget.refuse") },
          ]
        : []),
      ...(report.canPost
        ? [{ action: "post" as const, label: t("widget.post") }]
        : []),
      ...(report.canReimburse
        ? [{ action: "reimburse" as const, label: t("widget.reimburse") }]
        : []),
    ];
    if (!interactive || onPick || buttons.length === 0) {
      return null;
    }
    return (
      <Div className="flex flex-wrap justify-end gap-1">
        {buttons.map((button) => (
          <Button
            key={button.action}
            type="button"
            size="sm"
            variant={button.action === "refuse" ? "ghost" : "default"}
            onClick={(event) => {
              event?.stopPropagation();
              run(report, button.action);
            }}
          >
            {button.label}
          </Button>
        ))}
      </Div>
    );
  };

  const reports = data?.reports ?? [];
  const repayments =
    scope === ExpenseReportScope.OPEN_REPAYMENTS ||
    scope === ExpenseReportScope.TO_REIMBURSE;
  const amount = (report: Report): string =>
    formatMoney(
      repayments ? report.reimbursableTotal : report.total,
      report.currency,
      locale,
    );
  const emptyTitle =
    scope === ExpenseReportScope.TO_APPROVE
      ? t("widget.nothingToApprove")
      : scope === ExpenseReportScope.TO_POST
        ? t("widget.nothingToPost")
        : repayments
          ? t("widget.nothingToReimburse")
          : t("widget.empty");
  const canCreate = interactive && !onPick && data?.canCreate === true;
  const firstReport =
    reports.length === 0 && scope === ExpenseReportScope.ALL && !search;

  const compact = (
    <Div className="divide-y rounded-sm border">
      {reports.map((report) => (
        <Div key={report.id} className="flex flex-col gap-1 px-3 py-2 text-sm">
          {interactive ? (
            <Button
              type="button"
              variant="link"
              className="h-auto justify-start p-0 text-left font-semibold"
              onClick={() => open(report)}
            >
              {`${report.reportNumber} · ${report.title}`}
            </Button>
          ) : (
            <Span className="font-semibold">
              {`${report.reportNumber} · ${report.title}`}
            </Span>
          )}
          <Span className="text-muted-foreground">
            {`${report.employeeName} · ${amount(report)} · ${t(report.status)}`}
          </Span>
          {actionsFor(report)}
        </Div>
      ))}
    </Div>
  );

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        subtitle={t("list.description")}
        backButton={interactive ? <ExpensesBackButton /> : undefined}
        actions={
          canCreate && !firstReport ? (
            <Button type="button" size="sm" onClick={create}>
              {t("widget.newReport")}
            </Button>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {interactive ? (
        <Div className="flex flex-col gap-3 @2xl:flex-row @2xl:items-center @2xl:justify-between">
          <Div className="flex flex-wrap gap-1">
            {ExpenseReportScopeDB.map((value) => (
              <Button
                key={value}
                type="button"
                size="sm"
                aria-pressed={scope === value}
                variant={scope === value ? "secondary" : "ghost"}
                onClick={() =>
                  form?.setValue("scope", value, { shouldDirty: true })
                }
              >
                {t(value)}
              </Button>
            ))}
          </Div>
          <Div className="w-full @2xl:max-w-xs">
            <Input
              type="text"
              aria-label={t("fields.search.label")}
              placeholder={t("fields.search.placeholder")}
              value={search}
              onChangeText={(value) =>
                form?.setValue("search", value, { shouldDirty: true })
              }
            />
          </Div>
        </Div>
      ) : null}
      {data && !data.selectedCompanyId ? (
        <Span className="text-sm text-muted-foreground">
          {t("widget.noCompany")}
        </Span>
      ) : null}
      {data && !onPick && <ExpenseReportPrerequisite data={data} />}
      {response?.success === false ? (
        <EmptyBlock
          title={response.message}
          action={
            interactive && read
              ? {
                  label: t("widget.retry"),
                  onClick: () => void read.refetch(),
                }
              : undefined
          }
        />
      ) : data === undefined ? (
        <LoadingBlock message={t("widget.loading")} />
      ) : reports.length === 0 ? (
        <EmptyBlock
          size="page"
          title={emptyTitle}
          message={firstReport && canCreate ? t("widget.emptyHint") : undefined}
          action={
            canCreate && firstReport
              ? { label: t("widget.newReport"), onClick: create }
              : undefined
          }
        />
      ) : (
        <RecordTable
          label={t("list.title")}
          columns={[
            { id: "number", label: t("response.reportNumber") },
            { id: "employee", label: t("response.employeeName") },
            { id: "title", label: t("response.title") },
            { id: "date", label: t("response.firstExpenseDate") },
            {
              id: "total",
              label: t(repayments ? "response.openAmount" : "response.total"),
              numeric: true,
            },
            { id: "status", label: t("response.status") },
            { id: "actions", label: "" },
          ]}
          rows={reports.map((report) => ({
            id: report.id,
            onOpen: interactive ? () => open(report) : undefined,
            cells: {
              number: report.reportNumber,
              employee: report.employeeName,
              title: report.title,
              date: report.firstExpenseDate
                ? formatDocDate(report.firstExpenseDate, locale)
                : "",
              total: amount(report),
              status: renderStatusPill(report.status),
              actions: actionsFor(report),
            },
          }))}
          compact={compact}
        />
      )}
    </WidgetShell>
  );
}

function renderStatusPill(
  status: ExpenseReportListResponseOutput["reports"][number]["status"],
): JSX.Element {
  return <ExpenseStatusPill status={status} />;
}

export function ExpenseReportCollectionControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const [scope, employeeId, search, status] = form.watch([
    "scope",
    "employeeId",
    "search",
    "status",
  ]);
  const companyId = data?.selectedCompanyId;
  return (
    <CollectionSlots
      wrapPresetTabs
      compactRowDetail
      header={
        <>
          {scope === ExpenseReportScope.TO_APPROVE && (
            <Span className="text-sm text-muted-foreground">
              {t("widget.approvalQueue", { mine: t(ExpenseReportScope.MINE) })}
            </Span>
          )}
          {companyId && scope === ExpenseReportScope.OPEN_REPAYMENTS && (
            <ExpenseRepaymentBlocks
              key={JSON.stringify([companyId, employeeId, search, status])}
              companyId={companyId}
              canMarkPaid={data?.canMarkPaid}
              employeeId={employeeId}
              search={search}
              status={status}
              onEmployee={(id) => {
                form.setValue("employeeId", id, { shouldDirty: true });
                form.setValue("page", 1, { shouldDirty: true });
                onSubmit?.();
              }}
            />
          )}
          {data && <ExpenseReportPrerequisite data={data} />}
        </>
      }
    >
      {children}
    </CollectionSlots>
  );
}

export function ExpenseReportPrerequisite({
  data,
}: {
  data: ExpenseReportListResponseOutput;
}): JSX.Element | null {
  const interactive = useWidgetIsInteractive();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const companyId = data.selectedCompanyId;
  if (!interactive || !companyId || !data.canWrite || data.canCreate) {
    return null;
  }

  return (
    <EmptyBlock
      title={t("widget.reimbursementTitle")}
      message={t(
        data.canRecordBills
          ? "widget.useBillsHint"
          : data.canManageEmployees
            ? "widget.addEmployeeHint"
            : "widget.linkEmployeeHint",
      )}
      action={
        data.canRecordBills
          ? {
              label: t("widget.recordBill"),
              onClick: () => {
                void import("@/payment/bill/create/definition").then(
                  ({ default: bill }) =>
                    navigation.push(bill.POST, { data: { companyId } }),
                );
              },
            }
          : data.canManageEmployees
            ? {
                label: t("widget.openEmployees"),
                onClick: () => {
                  void import("@/hr/employee/list/definition").then(
                    ({ default: employees }) =>
                      navigation.push(employees.GET, { data: { companyId } }),
                  );
                },
              }
            : undefined
      }
    />
  );
}

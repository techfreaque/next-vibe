"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  ResultBanner,
  type ResultBannerVariant,
} from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import type { JSX, ReactNode } from "react";
import { z } from "zod";

import type { ExpenseReportStatusDB } from "../enum";
import { ExpenseReportStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import getDefinition, {
  type ExpenseReportGetResponseOutput,
} from "../report/[reportId]/get/definition";

const STATUS_VARIANT = {
  [ExpenseReportStatus.DRAFT]: "muted",
  [ExpenseReportStatus.SUBMITTED]: "warning",
  [ExpenseReportStatus.APPROVED]: "info",
  [ExpenseReportStatus.REFUSED]: "danger",
  [ExpenseReportStatus.POSTED]: "warning",
  [ExpenseReportStatus.PAID]: "success",
  [ExpenseReportStatus.CANCELLED]: "muted",
} satisfies Record<(typeof ExpenseReportStatusDB)[number], StatusPillVariant>;

export function ExpenseStatusPill({
  status,
}: {
  status: (typeof ExpenseReportStatusDB)[number];
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusPill
      status={status}
      label={t(status)}
      variant={STATUS_VARIANT[status]}
    />
  );
}

/** Back to the previous page, when there is one. */
export function ExpensesBackButton(): JSX.Element | null {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  if (!navigation.canGoBack) {
    return null;
  }
  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  );
}

/** Read the report an action page works on. */
export function useExpenseReport(reportId: string): {
  report: ExpenseReportGetResponseOutput | undefined;
  /** The id names a report; without one the page offers a picker. */
  valid: boolean;
  errorMessage: string | undefined;
  retry: () => void;
} {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const valid = z.uuid().safeParse(reportId).success;
  const query = useApiQuery({
    endpoint: getDefinition.GET,
    urlPathParams: { reportId },
    options: { enabled: isInteractive && !responseOnly && valid },
    logger,
    user,
  });
  return {
    report: query.data?.id === reportId ? query.data : undefined,
    valid,
    errorMessage: query.error?.message,
    retry: () => void query.refetch(),
  };
}

export function ExpenseApprovalHandoff({
  report,
}: {
  report: ExpenseReportGetResponseOutput;
}): JSX.Element | null {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const navigation = useWidgetNavigation();
  const names = report.approverNames;
  if (!names) {
    return null;
  }
  return (
    <ResultBanner
      variant={report.hasEligibleApprover ? "info" : "warning"}
      title={t("widget.approvers")}
      message={
        names.length
          ? t("widget.approverNames", {
              names: new Intl.ListFormat(stableIntlLocale(locale)).format(
                names,
              ),
            })
          : t(
              report.hasEligibleApprover
                ? "widget.unnamedApprover"
                : "widget.noApprover",
            )
      }
    >
      {names.length === 0 && report.canManageApprovers && (
        <Button
          type="button"
          variant="outline"
          onClick={() => {
            void import("@/companies/[companyId]/members/list/definition").then(
              ({ default: members }) =>
                navigation.push(members.GET, {
                  urlPathParams: { companyId: report.companyId },
                }),
            );
          }}
        >
          {t("widget.manageApprovers")}
        </Button>
      )}
    </ResultBanner>
  );
}

export function SubmittedExpenseHandoff({
  reportId,
}: {
  reportId: string;
}): JSX.Element | null {
  const { report } = useExpenseReport(reportId);
  return report ? <ExpenseApprovalHandoff report={report} /> : null;
}

/**
 * Shared page for report actions: names the report, employee, total and
 * status, explains the consequence, offers the action and shows the result.
 */
export function ExpenseActionPage({
  reportId,
  title,
  consequence,
  tone = "info",
  needsLine = false,
  allowed,
  primaryAction,
  done,
  doneTitle,
  doneMessage,
  afterDone,
  children,
}: {
  reportId: string;
  title: string;
  consequence?: string;
  tone?: ResultBannerVariant;
  needsLine?: boolean;
  allowed: (report: ExpenseReportGetResponseOutput) => boolean;
  primaryAction: ReactNode;
  done: boolean;
  doneTitle: string;
  doneMessage: string;
  afterDone?: ReactNode;
  children?: (report: ExpenseReportGetResponseOutput) => ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const isInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const interactive = isInteractive && !responseOnly;
  const {
    report,
    valid: validReport,
    errorMessage,
    retry,
  } = useExpenseReport(reportId);

  const openReport = (): void => {
    if (validReport) {
      navigation.replace(getDefinition.GET, { urlPathParams: { reportId } });
    }
  };
  const back = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
    } else {
      openReport();
    }
  };
  const isAllowed = report !== undefined && allowed(report);

  return (
    <AdminForm
      title={title}
      about={report?.title}
      stickyPrimaryAction
      backButton={
        interactive &&
        (navigation.canGoBack || validReport) && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={back}
            className="-ml-1 gap-1.5 self-start"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("widget.back")}
          </Button>
        )
      }
      primaryAction={
        interactive && (done || (report && (!isAllowed || needsLine))) ? (
          <Button type="button" onClick={openReport}>
            {t("widget.openReport")}
          </Button>
        ) : interactive && isAllowed ? (
          primaryAction
        ) : null
      }
    >
      {interactive && !validReport && !done ? (
        <EntityPickerFieldWidget
          fieldName="reportId"
          field={getDefinition.GET.fields.children.reportId}
        />
      ) : null}
      {!report && interactive && validReport && !done ? (
        errorMessage ? (
          <EmptyBlock
            title={errorMessage}
            action={{
              label: t("widget.retry"),
              onClick: retry,
            }}
          />
        ) : (
          <LoadingBlock message={t("widget.loading")} />
        )
      ) : null}
      {report && !done ? (
        <Div className="grid gap-4 rounded-sm border bg-card p-4 @md:grid-cols-[minmax(0,1fr)_auto_auto]">
          <Div className="flex min-w-0 flex-wrap items-center gap-2">
            <ExpenseStatusPill status={report.status} />
            <Span className="text-sm text-muted-foreground">
              {report.employeeName}
            </Span>
          </Div>
          {report.total !== report.reimbursableTotal && (
            <Div className="flex flex-col @md:items-end">
              <Span className="text-xs text-muted-foreground">
                {t("response.total")}
              </Span>
              <Span className="text-lg font-semibold tabular-nums">
                {formatMoney(report.total, report.currency, locale)}
              </Span>
            </Div>
          )}
          <Div className="flex flex-col @md:items-end">
            <Span className="text-xs text-muted-foreground">
              {t("response.reimbursableTotal")}
            </Span>
            <Span className="text-lg font-semibold tabular-nums">
              {formatMoney(report.reimbursableTotal, report.currency, locale)}
            </Span>
          </Div>
        </Div>
      ) : null}
      {done ? (
        <ResultBanner
          variant="success"
          title={doneTitle}
          message={doneMessage}
        />
      ) : report && !isAllowed ? (
        <ResultBanner
          variant="warning"
          title={t("errors.conflict.title")}
          message={t("widget.blocked")}
        />
      ) : isAllowed && needsLine ? (
        <ResultBanner
          variant="info"
          title={t("lineRemove.widget.chooseExpense")}
        />
      ) : isAllowed && consequence ? (
        tone === "info" ? (
          <Span className="text-sm text-muted-foreground">{consequence}</Span>
        ) : (
          <ResultBanner variant={tone} title={title} message={consequence} />
        )
      ) : null}
      {done && afterDone}
      {report && isAllowed && !done && children ? children(report) : null}
    </AdminForm>
  );
}

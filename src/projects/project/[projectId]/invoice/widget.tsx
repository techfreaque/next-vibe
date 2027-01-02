"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import { formatAccountingDateInput } from "@/chart-of-accounts/shared/calendar-date";

import {
  ProjectInvoiceMode,
  ProjectsScope,
  TimesheetBillingState,
  TimesheetPeriod,
} from "../../../enum";
import {
  formatBillingPeriod,
  ProjectsBackButton,
  useHoursLabel,
} from "../../../shared/widget-parts";
import timesheetList from "../../../timesheet/list/definition";
import projectGet from "../get/definition";
import type definition from "./definition";

const PREVIEW_SIZE = 8;

export function ProjectInvoiceWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const hours = useHoursLabel();
  const form = useWidgetForm<typeof definition.POST>();
  const mode = form?.watch("mode") ?? ProjectInvoiceMode.HOURS;
  const c = field.children;
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const projectId = form?.watch("projectId") ?? "";
  const from = formatAccountingDateInput(form?.watch("fromDate"));
  const to = formatAccountingDateInput(form?.watch("upToDate"));
  const invalidPeriod = Boolean(from && to && from > to);
  const review =
    mode === ProjectInvoiceMode.HOURS && !form?.watch("entryIds")?.length;
  const projectOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { projectId },
        queryOptions: { enabled: Boolean(projectId) && !data },
      },
    }),
    [projectId, data],
  );
  const projectRead = useEndpoint(
    projectGet,
    projectOptions,
    logger,
    user,
  ).read;
  const project = projectRead?.data;
  const companyId = project?.id === projectId ? project.companyId : undefined;
  const previewOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          projectId,
          fromDate: from ? new Date(from) : undefined,
          upToDate: to ? new Date(to) : undefined,
          period: TimesheetPeriod.ALL,
          scope: ProjectsScope.ALL,
          billingState: TimesheetBillingState.TO_INVOICE,
          page: 1,
          pageSize: PREVIEW_SIZE,
        },
        queryOptions: {
          enabled: Boolean(companyId) && review && !invalidPeriod && !data,
        },
      },
    }),
    [companyId, projectId, from, to, review, invalidPeriod, data],
  );
  const previewRead = useEndpoint(
    timesheetList,
    previewOptions,
    logger,
    user,
  ).read;
  const preview = previewRead?.data;
  const previewReady =
    preview &&
    !previewRead?.isFetching &&
    !previewRead?.error &&
    preview.periodStart === (from ?? null) &&
    preview.periodEnd === (to ?? null);

  if (data !== undefined) {
    const invoice = data.invoice;
    const money = (amount: number): string =>
      formatMoney(amount, invoice.currency, locale);
    const openInvoice = (): void => {
      void import("@/payment/invoice/[invoiceId]/get/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { invoiceId: invoice.invoiceId },
        }),
      );
    };
    return (
      <AdminForm
        title={t("projectInvoice.success.title")}
        overrideTitle
        description={t("projectInvoice.success.description")}
        backButton={<ProjectsBackButton />}
        secondaryActions={
          <Button
            type="button"
            variant="outline"
            onClick={() =>
              navigation.push(projectGet.GET, { urlPathParams: { projectId } })
            }
          >
            {t("widget.openProject")}
          </Button>
        }
        primaryAction={
          <Button type="button" onClick={openInvoice}>
            {t("projectInvoice.widget.openDraft")}
          </Button>
        }
      >
        <DetailGrid columns={2}>
          {invoice.mode === ProjectInvoiceMode.HOURS ? (
            <>
              {invoice.periodStart && invoice.periodEnd && (
                <DetailField
                  label={t("response.billedPeriod")}
                  value={formatBillingPeriod(
                    invoice.periodStart,
                    invoice.periodEnd,
                    locale,
                  )}
                />
              )}
              <DetailField
                label={t("fields.hours.label")}
                value={hours(invoice.hours)}
              />
              <DetailField
                label={t("response.entryCount")}
                value={invoice.entryCount}
              />
            </>
          ) : null}
          <DetailField
            label={t("response.lineCount")}
            value={invoice.lineCount}
          />
          <DetailField
            label={t("response.netAmount")}
            value={money(invoice.netAmount)}
          />
          <DetailField
            label={t("response.taxAmount")}
            value={money(invoice.taxAmount)}
          />
          <DetailField
            label={t("response.invoiceTotal")}
            value={money(invoice.total)}
          />
        </DetailGrid>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("projectInvoice.title")}
      about={project?.name}
      description={t("projectInvoice.description")}
      backButton={<ProjectsBackButton />}
      stickyPrimaryAction
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.createInvoice" }}
          disabled={
            review && (invalidPeriod || !previewReady || !preview?.total)
          }
        />
      }
    >
      <AdminFormSection title={t("widget.sectionInvoice")} columns={2}>
        <SelectFieldWidget fieldName="mode" field={c.mode} />
        <NumberFieldWidget
          fieldName="taxRate"
          field={withValue(c.taxRate, undefined, null)}
        />
        {mode === ProjectInvoiceMode.HOURS ? (
          <>
            <DateFieldWidget
              fieldName="fromDate"
              utcCalendarDay
              field={withValue(c.fromDate, undefined, null)}
            />
            <DateFieldWidget
              fieldName="upToDate"
              utcCalendarDay
              field={withValue(c.upToDate, undefined, null)}
            />
            {invalidPeriod ? (
              <Span
                role="alert"
                className="text-sm text-destructive @lg:col-span-2"
              >
                {t("projectInvoice.widget.invalidPeriod")}
              </Span>
            ) : null}
            <SelectFieldWidget fieldName="grouping" field={c.grouping} />
          </>
        ) : (
          <>
            <NumberFieldWidget
              fieldName="milestoneAmount"
              field={withValue(c.milestoneAmount, undefined, null)}
            />
            <TextFieldWidget
              fieldName="milestoneDescription"
              field={withValue(c.milestoneDescription, undefined, null)}
            />
          </>
        )}
      </AdminFormSection>
      {review && !invalidPeriod ? (
        <AdminFormSection
          title={t("projectInvoice.widget.eligibleHours")}
          columns={1}
        >
          {previewReady && preview.total > 0 ? (
            <>
              <Span className="text-sm">{hours(preview.totalHours)}</Span>
              <RecordTable
                label={t("projectInvoice.widget.eligibleHours")}
                columns={[
                  {
                    id: "description",
                    label: t("fields.entryDescription.label"),
                  },
                  { id: "employee", label: t("fields.employeeId.label") },
                  { id: "date", label: t("fields.entryDate.label") },
                  {
                    id: "hours",
                    label: t("fields.hours.label"),
                    numeric: true,
                  },
                ]}
                rows={preview.entries.map((entry) => ({
                  id: entry.id,
                  cells: {
                    description: entry.description,
                    employee: entry.employeeName,
                    date: formatDocDate(entry.entryDate, locale),
                    hours: hours(entry.hours),
                  },
                }))}
                compact={
                  <Div className="divide-y rounded-lg border">
                    {preview.entries.map((entry) => (
                      <Div
                        key={entry.id}
                        className="flex items-start justify-between gap-3 px-3 py-2 text-sm"
                      >
                        <Div className="min-w-0">
                          <Span className="block break-words">
                            {entry.description}
                          </Span>
                          <Span className="text-muted-foreground">
                            {[
                              entry.employeeName,
                              formatDocDate(entry.entryDate, locale),
                            ].join(" · ")}
                          </Span>
                        </Div>
                        <Span className="shrink-0 tabular-nums">
                          {hours(entry.hours)}
                        </Span>
                      </Div>
                    ))}
                  </Div>
                }
              />
              {preview.total > preview.entries.length ? (
                <Span className="text-sm text-muted-foreground">
                  {t("projectInvoice.widget.sample", {
                    entries: String(preview.entries.length),
                  })}
                </Span>
              ) : null}
            </>
          ) : (
            <Span className="text-sm text-muted-foreground">
              {projectRead?.error || previewRead?.error
                ? t("projectInvoice.widget.previewError")
                : previewReady
                  ? t("errors.nothingToInvoice")
                  : t("widget.loading")}
            </Span>
          )}
        </AdminFormSection>
      ) : null}
      <Span className="text-sm text-muted-foreground">
        {mode === ProjectInvoiceMode.HOURS
          ? t("projectInvoice.widget.hoursHint")
          : t("projectInvoice.widget.milestoneHint")}
      </Span>
    </AdminForm>
  );
}

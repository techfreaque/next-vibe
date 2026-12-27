"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Bell } from "next-vibe/ui/components/icons/Bell";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import type definition from "./definition";

export function InvoiceRemindersRunWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const navigation = useWidgetNavigation();
  const isSubmitting = useWidgetIsSubmitting();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;
  const invoiceIds = form?.watch("invoiceIds");

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId || invoiceIds?.length) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, invoiceIds, toolCompanyId]);

  const trigger = (dryRun: boolean): void => {
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    onSubmit?.();
  };

  const openPolicy = (): void => {
    void import("../policy/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const rows = (data?.items ?? []).map((item) => {
    const statusPill = (
      <StatusPill
        status={item.status}
        variant={
          item.status === "sent"
            ? "success"
            : item.status === "failed"
              ? "danger"
              : item.status === "stopped"
                ? "warning"
                : "info"
        }
        label={t(`deliveryStatus.${item.status}`)}
      />
    );
    return {
      id: `${item.invoiceId}:${item.stage}`,
      cells: {
        invoiceNumber: item.invoiceNumber,
        recipientEmail: item.recipientEmail ?? "-",
        stage: t(`stages.${item.stage}`),
        dueDate: formatDocDate(item.dueDate, locale),
        openAmount: formatMoney(item.openAmount, item.currency, locale),
        status: statusPill,
        stopReason: item.stopReason ? t(`stopReasons.${item.stopReason}`) : "-",
      },
      item,
    };
  });

  const actions = interactive ? (
    <Div className="flex flex-wrap gap-2">
      <Button type="button" variant="outline" size="sm" onClick={openPolicy}>
        {t("run.openPolicy")}
      </Button>
      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={isSubmitting}
        onClick={() => trigger(true)}
      >
        {t("run.previewRun")}
      </Button>
      <Button
        type="button"
        size="sm"
        disabled={
          isSubmitting ||
          (Boolean(invoiceIds?.length) &&
            (!data?.preview || data.previewCount === 0))
        }
        onClick={() => trigger(false)}
      >
        {t("run.applyRun")}
      </Button>
    </Div>
  ) : undefined;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("run.title")}
        subtitle={t("run.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("policy.back")}
            </Button>
          ) : undefined
        }
        actions={actions}
      />

      {interactive && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          {!toolCompanyId && !invoiceIds?.length && (
            <DocumentScopePicker
              kind="company"
              value={companyId}
              onSelect={(id) => {
                form.setValue("companyId", id || undefined, {
                  shouldDirty: true,
                });
              }}
            />
          )}
          <Div className="min-w-44">
            <TextFieldWidget
              fieldName="asOfDate"
              field={field.children.asOfDate}
            />
          </Div>
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {data && (
        <>
          <ResultBanner
            variant={data.preview ? "info" : "success"}
            title={t("run.success")}
          />
          <Div className="grid gap-3 @sm:grid-cols-2 @lg:grid-cols-5">
            <MetricCard
              label={t("fields.processedCount")}
              value={data.processedCount}
            />
            <MetricCard
              label={t("fields.previewCount")}
              value={data.previewCount}
            />
            <MetricCard label={t("fields.sentCount")} value={data.sentCount} />
            <MetricCard
              label={t("fields.stoppedCount")}
              value={data.stoppedCount}
            />
            <MetricCard
              label={t("fields.failedCount")}
              value={data.failedCount}
            />
          </Div>
          {rows.length > 0 ? (
            <RecordTable
              label={t("fields.items")}
              columns={[
                { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                { id: "recipientEmail", label: t("fields.recipientEmail") },
                { id: "stage", label: t("fields.stage") },
                { id: "dueDate", label: t("fields.dueDate") },
                { id: "openAmount", label: t("fields.openAmount") },
                { id: "status", label: t("fields.status") },
                { id: "stopReason", label: t("fields.stopReason") },
              ]}
              rows={rows.map(({ id, cells }) => ({ id, cells }))}
              compact={
                <Div className="flex flex-col gap-2">
                  {rows.map(({ id, item }) => (
                    <ListItem
                      key={id}
                      title={`${item.invoiceNumber} · ${t(`stages.${item.stage}`)}`}
                      subtitle={`${item.recipientEmail ?? "-"} · ${formatMoney(item.openAmount, item.currency, locale)}`}
                      meta={t(`deliveryStatus.${item.status}`)}
                    />
                  ))}
                </Div>
              }
            />
          ) : (
            <Div className="rounded-lg border border-dashed bg-card">
              <EmptyBlock
                size="compact"
                icon={<Bell className="h-5 w-5" />}
                title={t("run.empty")}
              />
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}

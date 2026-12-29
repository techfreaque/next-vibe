"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatDocDate } from "next-vibe/unified-ui/_shared/format-money";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useRef } from "react";

import type definition from "./definition";

export function RecurringRunWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const isSubmitting = useWidgetIsSubmitting();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const trigger = (dryRun: boolean): void => {
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    onSubmit?.();
  };

  const open = ({
    invoiceId,
    scheduleId,
  }: {
    invoiceId: string | null;
    scheduleId: string;
  }): void => {
    if (invoiceId) {
      void import("../../[invoiceId]/get/definition").then((module) =>
        push(module.default.GET, { urlPathParams: { invoiceId } }),
      );
      return;
    }
    void import("../[scheduleId]/get/definition").then((module) =>
      push(module.default.GET, { urlPathParams: { scheduleId } }),
    );
  };

  const rows = (data?.items ?? []).map((item) => {
    const statusPill = (
      <StatusPill
        status={item.status}
        variant={
          item.status === "issued" || item.status === "created"
            ? "success"
            : item.status === "failed"
              ? "danger"
              : "info"
        }
        label={t(`recurring.status.${item.status}`)}
      />
    );
    return {
      id: item.scheduleId,
      cells: {
        title: item.title,
        runDate: formatDocDate(item.runDate, locale),
        invoiceNumber: item.invoiceNumber ?? "-",
        status: item.error ? (
          <Div className="flex flex-col items-start gap-1">
            {statusPill}
            <Span className="text-sm">{item.error}</Span>
          </Div>
        ) : (
          statusPill
        ),
      },
      item,
    };
  });

  const due = data?.preview === true && rows.length > 0;
  // Opening the page only looks; writing takes the button.
  const looked = useRef(false);
  useEffect(() => {
    if (
      interactive &&
      !data &&
      !looked.current &&
      form.getValues("companyId")
    ) {
      looked.current = true;
      onSubmit?.();
    }
  }, [data, form, interactive, onSubmit]);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("recurring.runTitle")}
        subtitle={t("recurring.runDescription")}
        actions={
          interactive ? (
            <Div className="flex flex-wrap gap-2">
              {due && (
                <Button
                  type="button"
                  size="sm"
                  disabled={isSubmitting}
                  onClick={() => trigger(false)}
                >
                  {t("recurring.applyRun")}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={isSubmitting}
                onClick={() => trigger(true)}
              >
                {t(data ? "recurring.previewRun" : "recurring.runStart")}
              </Button>
            </Div>
          ) : undefined
        }
      />
      <FormAlertWidget field={{}} />
      {!data && !isSubmitting && (
        <EmptyBlock
          title={t("recurring.runStart")}
          message={t("recurring.runStartHint")}
        />
      )}
      {data && rows.length === 0 && (
        <EmptyBlock title={t("recurring.runNothing")} />
      )}
      {data && !data.preview && rows.length > 0 && (
        <ResultBanner
          variant={data.failedCount > 0 ? "warning" : "success"}
          title={t("recurring.runDone", {
            count: rows.filter(({ item }) => item.invoiceId).length,
          })}
          message={
            data.failedCount > 0
              ? t("recurring.runFailed", { count: data.failedCount })
              : undefined
          }
        />
      )}
      {rows.length > 0 && (
        <RecordTable
          label={t("fields.items")}
          columns={[
            { id: "title", label: t("fields.title") },
            { id: "runDate", label: t("fields.runDate") },
            { id: "invoiceNumber", label: t("fields.invoiceId") },
            { id: "status", label: t("fields.status") },
          ]}
          rows={rows.map(({ id, item, cells }) => ({
            id,
            cells,
            onOpen: interactive ? (): void => open(item) : undefined,
          }))}
          compact={
            <Div className="flex flex-col gap-2">
              {rows.map(({ id, item }) => (
                <ListItem
                  key={id}
                  title={item.title}
                  subtitle={[
                    formatDocDate(item.runDate, locale),
                    item.invoiceNumber,
                    item.error,
                  ]
                    .filter(Boolean)
                    .join(" · ")}
                  meta={t(`recurring.status.${item.status}`)}
                  onClick={interactive ? (): void => open(item) : undefined}
                />
              ))}
            </Div>
          }
        />
      )}
    </WidgetShell>
  );
}

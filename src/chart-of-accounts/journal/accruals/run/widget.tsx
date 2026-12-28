"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Calendar } from "next-vibe/ui/components/icons/Calendar";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  formatDocDate,
  formatDocMonth,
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

import journalEntryGetDef from "../../[entryId]/get/definition";
import accrualsListDef from "../list/definition";
import { currentYearMonth } from "../math";
import type definition from "./definition";

export function AccrualsRunWidget({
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

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  useEffect(() => {
    if (interactive && form && !form.getValues("asOfMonth")) {
      form.setValue("asOfMonth", currentYearMonth(), { shouldDirty: false });
    }
  }, [form, interactive]);

  const trigger = (dryRun: boolean): void => {
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    onSubmit?.();
  };

  const openSchedules = (): void => {
    navigation.push(accrualsListDef.GET, {
      data: companyId ? { companyId } : undefined,
    });
  };

  const openJournal = (entryId: string): void => {
    navigation.push(journalEntryGetDef.GET, {
      urlPathParams: { entryId },
    });
  };

  const rows = (data?.items ?? []).map((item) => {
    const scheduleCell = (
      <Span className="font-mono font-medium">{item.scheduleNumber}</Span>
    );
    const outcomeCell = (
      <StatusPill
        status={item.outcome}
        variant={
          item.outcome === "POSTED"
            ? "success"
            : item.outcome === "FAILED"
              ? "danger"
              : item.outcome === "PREVIEW"
                ? "info"
                : "muted"
        }
        label={t(`runOutcome.${item.outcome}`)}
      />
    );
    const journalCell =
      item.journalEntryId && item.journalEntryNumber ? (
        interactive ? (
          <Button
            type="button"
            variant="link"
            size="sm"
            className="h-auto px-0 font-mono"
            onClick={() => {
              if (item.journalEntryId) {
                openJournal(item.journalEntryId);
              }
            }}
          >
            {item.journalEntryNumber}
          </Button>
        ) : (
          <Span className="font-mono">{item.journalEntryNumber}</Span>
        )
      ) : (
        "-"
      );
    return {
      id: item.installmentId,
      item,
      cells: {
        scheduleNumber: scheduleCell,
        scheduleName: item.scheduleName,
        kind: t(`kind.${item.kind}`),
        periodMonth: `${formatDocMonth(item.periodMonth, locale)} (#${item.installmentIndex})`,
        postingDate: formatDocDate(item.postingDate, locale),
        amount: formatMoney(item.amount, item.currency, locale),
        outcome: outcomeCell,
        journalEntry: journalCell,
        error: item.error ?? "-",
      },
    };
  });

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
              {t("run.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openSchedules}
              >
                {t("run.openSchedules")}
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
                disabled={isSubmitting}
                onClick={() => trigger(false)}
              >
                {t("run.applyRun")}
              </Button>
            </Div>
          ) : undefined
        }
      />

      {interactive && (
        <Div className="flex flex-wrap items-end gap-3 rounded-lg border bg-card p-3">
          {!toolCompanyId && (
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
          <Div className="w-full @sm:w-80">
            <TextFieldWidget
              fieldName="asOfMonth"
              field={field.children.asOfMonth}
            />
          </Div>
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {data && (
        <>
          {rows.length > 0 && (
            <ResultBanner
              variant={
                data.failedCount > 0
                  ? "warning"
                  : data.preview
                    ? "info"
                    : "success"
              }
              title={t(data.preview ? "run.previewTitle" : "run.success")}
              message={
                data.preview
                  ? undefined
                  : t("run.summary", {
                      booked: data.postedCount,
                      failed: data.failedCount,
                    })
              }
            />
          )}
          {rows.length > 0 ? (
            <RecordTable
              label={t("fields.items")}
              columns={[
                { id: "scheduleNumber", label: t("fields.scheduleNumber") },
                { id: "scheduleName", label: t("fields.name") },
                { id: "kind", label: t("fields.kind") },
                { id: "periodMonth", label: t("fields.periodMonth") },
                { id: "postingDate", label: t("fields.postingDate") },
                { id: "amount", label: t("fields.amount") },
                { id: "outcome", label: t("fields.status") },
                ...(rows.some(({ item }) => item.journalEntryId)
                  ? [
                      {
                        id: "journalEntry",
                        label: t("fields.journalEntryNumber"),
                      },
                    ]
                  : []),
                ...(rows.some(({ item }) => item.error)
                  ? [{ id: "error", label: t("fields.lastError") }]
                  : []),
              ]}
              rows={rows.map(({ id, cells }) => ({ id, cells }))}
              compact={
                <Div className="flex flex-col gap-2">
                  {rows.map(({ id, item }) => (
                    <ListItem
                      key={id}
                      title={`${item.scheduleNumber} · ${formatDocMonth(item.periodMonth, locale)}`}
                      subtitle={`${item.scheduleName} · ${formatMoney(item.amount, item.currency, locale)}${item.error ? ` · ${item.error}` : ""}`}
                      meta={
                        item.journalEntryNumber ??
                        t(`runOutcome.${item.outcome}`)
                      }
                      onClick={
                        interactive && item.journalEntryId
                          ? () => {
                              if (item.journalEntryId) {
                                openJournal(item.journalEntryId);
                              }
                            }
                          : undefined
                      }
                    />
                  ))}
                </Div>
              }
            />
          ) : (
            <Div className="rounded-lg border border-dashed bg-card">
              <EmptyBlock
                size="compact"
                icon={<Calendar className="h-5 w-5" />}
                title={t("run.empty")}
              />
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}

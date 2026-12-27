"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Bell } from "next-vibe/ui/components/icons/Bell";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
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
import { type JSX, useEffect, useRef } from "react";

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
  const invoiceId = form?.watch("invoiceId");
  const selection = Boolean(invoiceId || invoiceIds?.length);

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId || selection) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, selection, toolCompanyId]);

  const initialPreview = useRef(false);
  useEffect(() => {
    if (
      !interactive ||
      !selection ||
      !companyId ||
      !onSubmit ||
      initialPreview.current
    ) {
      return;
    }
    initialPreview.current = true;
    form.setValue("dryRun", true, { shouldDirty: false });
    onSubmit();
  }, [companyId, form, interactive, selection, onSubmit]);

  const previewMessages = data?.preview
    ? data.items.flatMap((item) =>
        item.message && item.recipientEmail
          ? [
              {
                ...item.message,
                recipient: item.recipientEmail,
                invoiceId: item.invoiceId,
              },
            ]
          : [],
      )
    : [];
  const trigger = (dryRun: boolean): void => {
    if (!dryRun && (!data?.preview || previewMessages.length === 0)) {
      return;
    }
    form.setValue("dryRun", dryRun, { shouldDirty: true });
    form.setValue(
      "approvedMessages",
      dryRun
        ? undefined
        : previewMessages.map(({ reviewToken }) => reviewToken),
      { shouldDirty: true },
    );
    if (!dryRun && !form.getValues("asOfDate")) {
      form.setValue("asOfDate", data?.asOfDateResult, { shouldDirty: true });
    }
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
        disabled={isSubmitting || !previewMessages.length}
        onClick={() => trigger(false)}
      >
        {t("run.applyRun")}
      </Button>
    </Div>
  ) : undefined;

  if (invoiceId) {
    return (
      <SingleReminder
        invoiceId={invoiceId}
        onPreview={() => trigger(true)}
        onSend={() => trigger(false)}
        onOpenPolicy={openPolicy}
      />
    );
  }

  const counts = data
    ? [
        {
          label: t("fields.sentCount"),
          value: data.sentCount,
        },
        {
          label: t("fields.stoppedCount"),
          value: data.stoppedCount,
        },
        {
          label: t("fields.failedCount"),
          value: data.failedCount,
        },
      ].filter(({ value }) => value > 0)
    : [];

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
          {!toolCompanyId && !selection && (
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

      {previewMessages.map((message) => (
        <SectionGroup title={message.subject} key={message.invoiceId}>
          <P className="mb-3 break-all text-sm font-medium">
            {[t("fields.recipientEmail"), message.recipient].join(" · ")}
          </P>
          <P className="whitespace-pre-wrap break-words text-sm">
            {message.text}
          </P>
        </SectionGroup>
      ))}

      {data && (
        <>
          {!data.preview && (
            <ResultBanner
              variant={
                data.failedCount
                  ? "danger"
                  : data.stoppedCount || data.skippedCount
                    ? "warning"
                    : "success"
              }
              title={t(
                data.failedCount ? "deliveryStatus.failed" : "run.success",
              )}
              message={
                data.skippedCount > 0 || data.stoppedCount > 0
                  ? t("run.reviewAgain")
                  : undefined
              }
            />
          )}
          {!data.preview && counts.length > 0 && (
            <Div className="grid gap-3 @sm:grid-cols-3">
              {counts.map(({ label, value }) => (
                <MetricCard key={label} label={label} value={value} />
              ))}
            </Div>
          )}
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

/** One invoice: read the message, send it, done. */
function SingleReminder({
  invoiceId,
  onPreview,
  onSend,
  onOpenPolicy,
}: {
  invoiceId: string;
  onPreview: () => void;
  onSend: () => void;
  onOpenPolicy: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const isSubmitting = useWidgetIsSubmitting();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const item = data?.items.find((entry) => entry.invoiceId === invoiceId);
  const message = data?.preview ? item?.message : undefined;

  const outcome = ((): {
    variant: "success" | "warning" | "danger" | "info";
    title: string;
    text?: string;
    action?: "again" | "policy";
  } | null => {
    if (!data || message) {
      return null;
    }
    if (item?.status === "sent") {
      return {
        variant: "success",
        title: t("run.single.sent"),
        text: t("run.single.sentHint", { email: item.recipientEmail ?? "" }),
      };
    }
    if (item?.status === "failed") {
      return {
        variant: "danger",
        title: t("run.single.failed"),
        text: item.error ?? undefined,
        action: "again",
      };
    }
    if (item?.status === "skipped") {
      return {
        variant: "info",
        title: t("run.single.allSent"),
        text: t("run.single.nothing"),
      };
    }
    const reasons = {
      no_recipient: t("run.single.noEmail"),
      disputed: t("run.single.disputed"),
      excluded: t("run.single.excluded"),
      paid: t("run.single.paid"),
      cancelled: t("run.single.cancelled"),
    };
    if (item?.stopReason) {
      return {
        variant: "warning",
        title: t("run.single.failed"),
        text: reasons[item.stopReason],
        action:
          item.stopReason === "excluded" || item.stopReason === "disputed"
            ? "policy"
            : undefined,
      };
    }
    return data.preview
      ? { variant: "info", title: t("run.single.notNeeded") }
      : {
          variant: "warning",
          title: t("run.single.failed"),
          text: t("run.single.changed"),
          action: "again",
        };
  })();

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("run.single.title")}
        subtitle={
          item
            ? [
                item.invoiceNumber,
                formatMoney(item.openAmount, item.currency, locale),
                t(`stages.${item.stage}`),
              ].join(" · ")
            : undefined
        }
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
      />
      <Div className="mx-auto flex w-full max-w-2xl flex-col gap-4">
        <FormAlertWidget field={{}} />
        {!data && isSubmitting && <LoadingBlock />}
        {message && item && (
          <>
            <Div className="overflow-hidden rounded-lg border bg-card">
              <Div className="flex flex-col gap-2 border-b p-4 text-sm">
                <Div className="flex gap-3">
                  <Span className="w-20 shrink-0 text-muted-foreground">
                    {t("fields.recipientEmail")}
                  </Span>
                  <Span className="min-w-0 break-all font-medium">
                    {item.recipientEmail}
                  </Span>
                </Div>
                <Div className="flex gap-3">
                  <Span className="w-20 shrink-0 text-muted-foreground">
                    {t("run.single.subject")}
                  </Span>
                  <Span className="min-w-0 font-medium">{message.subject}</Span>
                </Div>
              </Div>
              <P className="whitespace-pre-wrap break-words p-4 text-sm leading-relaxed">
                {message.text}
              </P>
            </Div>
            {interactive && (
              <Div className="flex flex-col gap-3 @sm:flex-row @sm:items-center @sm:justify-between">
                <P className="text-sm text-muted-foreground">
                  {t("run.single.hint")}
                </P>
                <Button
                  type="button"
                  className="min-h-10 shrink-0"
                  disabled={isSubmitting}
                  onClick={onSend}
                >
                  {t("run.single.send")}
                </Button>
              </Div>
            )}
          </>
        )}
        {outcome && (
          <ResultBanner
            variant={outcome.variant}
            title={outcome.title}
            message={outcome.text}
          />
        )}
        {interactive && outcome?.action && (
          <Button
            type="button"
            variant="outline"
            className="min-h-10 self-start"
            disabled={isSubmitting}
            onClick={outcome.action === "again" ? onPreview : onOpenPolicy}
          >
            {outcome.action === "again"
              ? t("run.single.showAgain")
              : t("run.openPolicy")}
          </Button>
        )}
      </Div>
    </WidgetShell>
  );
}

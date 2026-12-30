"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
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
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { DocumentTextExportButton } from "@/finance/document-text-export";
import { OVERDUE_INVOICE_FILTER } from "@/payment/invoice/list/filters";

import { scopedTranslation as reminderTranslation } from "../../reminders/i18n";
import { useOpenPaymentPromise } from "../../reminders/policy/navigation";
import { useInvoiceActionContext } from "../get/hooks";
import type definition from "./definition";

export function InvoiceSendReminderWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const value = useWidgetValue<typeof definition.POST>();
  const draft = value?.draft;
  const automationState = value?.automationState;
  const invoiceId = form.watch("invoiceId");
  const { invoice, loading } = useInvoiceActionContext(invoiceId, interactive);
  const openPromise = useOpenPaymentPromise();
  const reminderI18n = reminderTranslation.scopedT(locale);
  const pendingMessage = form.watch("message");
  const source =
    draft ??
    (invoice?.dueDate
      ? {
          invoiceNumber: invoice.invoiceNumber ?? "",
          amount: invoice.amountDue,
          currency: invoice.currency,
          dueDate: invoice.dueDate,
          note: pendingMessage,
          issuerName: invoice.companyName,
        }
      : undefined);
  const draftText = source
    ? [
        t("widget.subject", { number: source.invoiceNumber }),
        t("widget.body", {
          amount: formatMoney(source.amount, source.currency, locale),
          date: formatDocDate(source.dueDate, locale),
        }),
        source.note?.trim(),
        source.issuerName,
      ]
        .filter(Boolean)
        .join("\n\n")
    : "";
  const companyId = invoice?.canManage ? invoice.companyId : undefined;
  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t(draft ? "post.success.title" : "post.title")}
        overrideTitle={Boolean(draft)}
        subtitle={t(draft ? "widget.reminderSent" : "post.description")}
        backButton={
          navigation.canGoBack && (
            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={() => navigation.pop()}
            >
              {t("widget.back")}
            </Button>
          )
        }
      />
      <FormAlertWidget field={{}} />
      {!draft && loading && <LoadingBlock />}
      {draft ? (
        <>
          <SectionGroup title={t("widget.preview")} wrapTitle>
            <P className="whitespace-pre-wrap break-words text-sm">
              {draftText}
            </P>
            {interactive && (
              <Div className="mt-3 flex flex-wrap gap-2">
                <DocumentTextExportButton
                  filename={`reminder-${draft.invoiceNumber.replace(/[^a-zA-Z0-9._-]/gu, "_").slice(0, 100)}.txt`}
                  content={draftText}
                  mimeType="text/plain;charset=utf-8"
                  downloadLabel={t("widget.download")}
                  copyLabel={t("widget.copy")}
                  copiedLabel={t("widget.copied")}
                  copyErrorLabel={t("widget.copyFailed")}
                />
                {companyId && invoiceId && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => openPromise(companyId, invoiceId)}
                  >
                    {reminderI18n.t("arrangement.action")}
                  </Button>
                )}
                {invoiceId && (
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void import("../get/definition").then((m) =>
                        navigation.push(m.default.GET, {
                          urlPathParams: { invoiceId },
                        }),
                      )
                    }
                  >
                    {t("widget.viewInvoice")}
                  </Button>
                )}
                {invoice?.companyId && (
                  <Button
                    size="sm"
                    type="button"
                    variant="outline"
                    onClick={() =>
                      void import("../../reminders/policy/definition").then(
                        (m) =>
                          navigation.push(m.default.GET, {
                            data: { companyId: invoice.companyId ?? "" },
                          }),
                      )
                    }
                  >
                    {t("widget.openPolicy")}
                  </Button>
                )}
              </Div>
            )}
          </SectionGroup>
          {automationState && (
            <SectionGroup
              title={t("widget.automationTitle")}
              collapsible
              defaultOpen={false}
            >
              <Div className="flex flex-wrap gap-2">
                <StatusPill
                  status={
                    automationState.policyEnabled ? "enabled" : "disabled"
                  }
                  variant={automationState.policyEnabled ? "success" : "muted"}
                  label={t(
                    automationState.policyEnabled
                      ? "widget.policyEnabled"
                      : "widget.policyDisabled",
                  )}
                />
                {automationState.holdReason && (
                  <StatusPill
                    status={automationState.holdReason}
                    variant="warning"
                    label={t("widget.holdActive", {
                      reason: reminderI18n.t(
                        `holdReasons.${automationState.holdReason}`,
                      ),
                    })}
                  />
                )}
                {automationState.customerExcluded && (
                  <StatusPill
                    status="excluded"
                    variant="warning"
                    label={t("widget.customerExcluded")}
                  />
                )}
                {automationState.lastDeliveryStage &&
                  automationState.lastDeliveryStatus && (
                    <StatusPill
                      status={automationState.lastDeliveryStatus}
                      variant={
                        automationState.lastDeliveryStatus === "sent"
                          ? "success"
                          : automationState.lastDeliveryStatus === "failed"
                            ? "danger"
                            : "info"
                      }
                      label={t("widget.lastDelivery", {
                        stage: reminderI18n.t(
                          `stages.${automationState.lastDeliveryStage}`,
                        ),
                        status: reminderI18n.t(
                          `deliveryStatus.${automationState.lastDeliveryStatus}`,
                        ),
                      })}
                    />
                  )}
              </Div>
            </SectionGroup>
          )}
        </>
      ) : (
        <>
          <EntityPickerFieldWidget
            fieldName="invoiceId"
            field={field.children.invoiceId}
            listData={{ status: OVERDUE_INVOICE_FILTER }}
            selectedLabel={invoice?.invoiceNumber ?? undefined}
          />
          {invoice && (
            <Div className="flex min-w-0 items-start justify-between gap-4 rounded-lg border bg-card px-4 py-3">
              <Div className="flex min-w-0 flex-col gap-0.5">
                <Span className="break-words text-sm font-semibold">
                  {invoice.invoiceNumber ?? t("post.title")}
                </Span>
                {invoice.customerName && (
                  <Span className="break-words text-sm text-muted-foreground">
                    {invoice.customerName}
                  </Span>
                )}
                {invoice.dueDate && (
                  <Span className="text-sm text-destructive">
                    {formatDocDate(invoice.dueDate, locale)}
                  </Span>
                )}
              </Div>
              <Span className="whitespace-nowrap text-base font-semibold tabular-nums">
                {formatMoney(invoice.amountDue, invoice.currency, locale)}
              </Span>
            </Div>
          )}
          {invoice && (
            <>
              {draftText && (
                <SectionGroup title={t("widget.preview")}>
                  <P className="whitespace-pre-wrap break-words text-sm">
                    {draftText}
                  </P>
                </SectionGroup>
              )}
              <TextareaFieldWidget
                fieldName="message"
                field={field.children.message}
              />
              <SubmitButtonWidget<typeof definition.POST>
                field={{ text: "widget.submit", className: "self-start" }}
              />
            </>
          )}
        </>
      )}
    </WidgetShell>
  );
}

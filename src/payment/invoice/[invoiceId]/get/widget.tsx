"use client";

import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Link } from "next-vibe/ui/components/link";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  type AdminRecordAction,
  AdminRecordDetail,
} from "next-vibe/unified-ui/_shared/admin-record-detail";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { scopedTranslation as unifiedTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { RecordChatter } from "next-vibe/unified-ui/templates/record/chatter";
import { readBoundRecord } from "next-vibe/unified-ui/templates/record/model";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX } from "react";
import { z } from "zod";

import { documentLineContext } from "@/finance/document-action-confirm";
import { DocumentLineItems } from "@/finance/document-line-items";
import { documentStatusVariant } from "@/finance/document-status";
import { InvoiceStatus } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import invoiceAdvanceDefinitions from "@/payment/invoice/[invoiceId]/apply-advance/definition";
import invoiceCheckoutDefinitions from "@/payment/invoice/[invoiceId]/checkout/definition";
import invoiceDeliverDefinitions from "@/payment/invoice/[invoiceId]/deliver/definition";
import invoiceDuplicateDefinitions from "@/payment/invoice/[invoiceId]/duplicate/definition";
import invoiceEInvoiceDefinitions from "@/payment/invoice/[invoiceId]/e-invoice/definition";
import invoicePdfDefinitions from "@/payment/invoice/[invoiceId]/pdf/definition";
import invoiceRecordPaymentDefinitions from "@/payment/invoice/[invoiceId]/record-payment/definition";
import invoiceRefundDefinitions from "@/payment/invoice/[invoiceId]/refund/definition";
import invoiceReversePaymentDefinitions from "@/payment/invoice/[invoiceId]/reverse-payment/definition";
import invoiceSendDefinitions from "@/payment/invoice/[invoiceId]/send/definition";
import invoiceSendReminderDefinitions from "@/payment/invoice/[invoiceId]/send-reminder/definition";
import invoiceUpdateDefinitions from "@/payment/invoice/[invoiceId]/update/definition";
import invoiceVoidDefinitions from "@/payment/invoice/[invoiceId]/void/definition";
import invoiceLineRemoveDefinitions from "@/payment/invoice/line/[lineId]/remove/definition";
import invoiceLineAddDefinitions from "@/payment/invoice/line/add/definition";
import { scopedTranslation as reminderTranslation } from "@/payment/invoice/reminders/i18n";
import { SaleStepKind } from "@/sales/enum";
import { SaleTrail } from "@/sales/trail/widget";

import { useOpenPaymentPromise } from "../../reminders/policy/navigation";
import { InvoiceMailGap } from "../../shared/mail-gap-widget";
import type definition from "./definition";

/** Wall-clock comparison kept outside render so components stay pure. */
function isOverdueDate(date: Date | string | number): boolean {
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return new Date(date) < today;
}

export function InvoiceGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const recordResponse = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const record = readBoundRecord(
    "invoice",
    recordResponse?.id,
    form.watch("invoiceId"),
  );
  const data = record ? recordResponse : undefined;
  const { push: navigate, pop, canGoBack } = useWidgetNavigation();
  const openRelated = useRelatedEntityNavigation();
  const openPromise = useOpenPaymentPromise();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: unifiedT } = unifiedTranslation.scopedT(locale);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const responseOnly = useWidgetResponseOnly();
  const canNavigate = useWidgetIsInteractive();
  const isInteractive = canNavigate && !responseOnly;

  if (!data?.id) {
    return (
      <WidgetShell layout="page">
        {canGoBack && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => pop()}
            className="self-start gap-1.5 -ml-1"
          >
            <ChevronLeft className="h-4 w-4" />
            {t("widget.back")}
          </Button>
        )}
        <EntityPickerFieldWidget
          fieldName="invoiceId"
          field={field.children.invoiceId}
        />
        <FormAlertWidget field={{}} />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "widget.submit" as const }}
        />
      </WidgetShell>
    );
  }

  const money = (amount: number): string =>
    formatMoney(amount, data.currency, locale);
  const totalAmount = Number(data.amount);
  const taxTotal =
    Math.round(
      data.lines.reduce(
        (sum, line) => sum + Math.round(line.taxAmount * 10_000),
        0,
      ) / 100,
    ) / 100;
  const subtotal = totalAmount - taxTotal;
  const isDraft = data.status === InvoiceStatus.DRAFT;
  const isVoid = data.status === InvoiceStatus.VOID;
  const isOpen = data.status === InvoiceStatus.OPEN;
  const { creditedInvoice } = data;
  const hasBalance = isOpen && data.amountDue > 0;
  const documentNumber =
    data.invoiceNumber ??
    (isDraft
      ? data.invoiceSequenceNumber
        ? t("widget.draftReference", { number: data.invoiceSequenceNumber })
        : getStatusLabel(data.status)
      : data.invoiceSequenceNumber === null
        ? t("widget.invoiceNumber")
        : `INV-${data.invoiceSequenceNumber}`);
  const canCancel =
    isInteractive &&
    data.canManage &&
    hasBalance &&
    data.amountPaid === 0 &&
    data.amountDue === totalAmount &&
    (!data.companyId || Boolean(data.journalEntryId));
  const canRecord =
    isInteractive &&
    hasBalance &&
    (data.companyId ? data.canCreateCreditNote : data.canManage);
  const canIssue =
    isInteractive && data.canManage && isDraft && totalAmount > 0;
  const isOverdue =
    data.status === InvoiceStatus.OPEN &&
    data.dueDate !== null &&
    data.dueDate !== undefined &&
    data.amountDue > 0 &&
    isOverdueDate(data.dueDate);

  const handleSend = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    navigate(invoiceSendDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  };

  const handleEdit = (): void => {
    navigate(invoiceUpdateDefinitions.PATCH, {
      urlPathParams: { invoiceId: data.id },
    });
  };

  const handleAddLine = (): void => {
    navigate(invoiceLineAddDefinitions.POST, {
      renderInModal: true,
      popNavigationOnSuccess: 1,
      data: { invoiceId: data.id },
    });
  };

  const handleRecordPayment = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    navigate(invoiceRecordPaymentDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
      popNavigationOnSuccess: 1,
    });
  };

  const handleSettleCredit = (): void => {
    navigate(invoiceRefundDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
    });
  };

  const showCustomerOpen = (): void => {
    void import("@/payment/invoice/list/definition").then(
      ({ default: list }) => {
        navigate(list.GET, {
          data: {
            companyId: data.companyId ?? undefined,
            status: InvoiceStatus.OPEN,
            ...(data.partnerId
              ? { partnerId: data.partnerId }
              : { customerId: data.customerId ?? undefined }),
          },
        });
        return undefined;
      },
    );
  };

  const handleUseAdvance = (): void => {
    navigate(invoiceAdvanceDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
    });
  };

  const prepareReminder = (): void => {
    navigate(invoiceSendReminderDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
    });
  };

  const sendReminder = (): void => {
    void import("@/payment/invoice/reminders/run/definition").then(
      ({ default: reminders }) => {
        navigate(reminders.POST, {
          data: {
            companyId: data.companyId ?? undefined,
            invoiceId: data.id,
            dryRun: true,
          },
        });
        return undefined;
      },
    );
  };

  const handleVoid = (): void => {
    navigate(invoiceVoidDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  };

  const openJournal = (entryId: string): void => {
    openRelated(
      () =>
        import("@/chart-of-accounts/journal/[entryId]/get/definition").then(
          (module) => module.default.GET,
        ),
      { urlPathParams: { entryId } },
    );
  };

  const openInvoice = (invoiceId: string): void => {
    void (async (): Promise<void> => {
      const { default: invoice } = await import("./definition");
      navigate(invoice.GET, { urlPathParams: { invoiceId } });
    })();
  };

  const openSourceQuote = (estimateId: string): void => {
    void (async (): Promise<void> => {
      const { default: estimate } =
        await import("@/payment/estimate/[estimateId]/get/definition");
      navigate(estimate.GET, { urlPathParams: { estimateId } });
    })();
  };

  const sourceEstimate = data.sourceEstimate;
  const sourceQuoteLink =
    sourceEstimate &&
    (isInteractive ? (
      <Button
        type="button"
        variant="link"
        className="h-auto min-h-11 max-w-full justify-start p-0 text-left whitespace-normal"
        aria-label={`${t("widget.openSourceQuote")} ${sourceEstimate.number}`}
        onClick={() => openSourceQuote(sourceEstimate.id)}
      >
        {sourceEstimate.number}
        <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
      </Button>
    ) : (
      <Span>{sourceEstimate.number}</Span>
    ));

  const openInvoiceList = (): void => {
    openRelated(
      () =>
        import("../../list/definition").then((module) => module.default.GET),
      {
        data: { companyId: data.companyId ?? undefined },
      },
    );
  };

  function getStatusLabel(status: string): string {
    switch (status) {
      case InvoiceStatus.DRAFT:
        return t("widget.status.draft");
      case InvoiceStatus.OPEN:
        return t("widget.status.open");
      case InvoiceStatus.PAID:
        return t("widget.status.paid");
      case InvoiceStatus.VOID:
        return t("widget.status.void");
      case InvoiceStatus.UNCOLLECTIBLE:
        return t("widget.status.uncollectible");
      default:
        return status;
    }
  }

  const eInvoiceI18n =
    invoiceEInvoiceDefinitions.GET.scopedTranslation.scopedT(locale);
  const shareI18n =
    invoiceSendDefinitions.GET.scopedTranslation.scopedT(locale);
  const duplicateI18n =
    invoiceDuplicateDefinitions.POST.scopedTranslation.scopedT(locale);
  const removeLineI18n =
    invoiceLineRemoveDefinitions.POST.scopedTranslation.scopedT(locale);
  const reminderI18n = reminderTranslation.scopedT(locale);
  const deliveryI18n =
    invoicePdfDefinitions.GET.scopedTranslation.scopedT(locale);
  const updateI18n =
    invoiceUpdateDefinitions.PATCH.scopedTranslation.scopedT(locale);
  const checkoutI18n =
    invoiceCheckoutDefinitions.POST.scopedTranslation.scopedT(locale);
  const openPdf = (): void => {
    navigate(invoicePdfDefinitions.GET, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  };
  const openCheckoutLink = (): void => {
    navigate(invoiceCheckoutDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  };
  const resendingCredit = Boolean(creditedInvoice && data.sentEmails?.length);
  const openEmailDeliver = (): void => {
    navigate(invoiceDeliverDefinitions.POST, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
      data: {
        recipientName: data.customerName ?? undefined,
        documentType: data.creditedInvoice ? "credit_note" : "invoice",
        isResend: resendingCredit,
      },
    });
  };
  const openDeliveryLog = (): void => {
    navigate(invoiceDeliverDefinitions.GET, {
      urlPathParams: { invoiceId: data.id },
    });
  };
  const canDuplicate = data.canManage && totalAmount > 0 && !isDraft;
  const handleDuplicate = (): void => {
    void import("./definition").then((getDef) =>
      navigate(invoiceDuplicateDefinitions.POST, {
        urlPathParams: { invoiceId: data.id },
        renderInModal: true,
        replaceOnSuccess: {
          endpoint: getDef.default.GET,
          getUrlPathParams: (responseData) => ({
            invoiceId: responseData.invoice.id,
          }),
        },
      }),
    );
  };
  const handleRemoveLine = (line: {
    id: string;
    description: string;
    lineTotal: number;
  }): void => {
    documentLineContext.set(line.id, {
      number: documentNumber,
      party: data.customerName,
      detail: line.description,
      amount: money(line.lineTotal),
    });
    navigate(invoiceLineRemoveDefinitions.POST, {
      urlPathParams: { lineId: line.id },
      renderInModal: true,
      popNavigationOnSuccess: 1,
    });
  };
  const canShare =
    data.canManage &&
    (data.status === InvoiceStatus.OPEN || data.status === InvoiceStatus.PAID);
  const openShare = (): void =>
    navigate(invoiceSendDefinitions.GET, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  const openEInvoice = (): void =>
    navigate(invoiceEInvoiceDefinitions.GET, {
      urlPathParams: { invoiceId: data.id },
      renderInModal: true,
    });
  const createCredit = (correctPrice = false): void => {
    const companyId = data.companyId;
    if (companyId) {
      void import("@/payment/credit-note/create/definition").then(
        ({ default: credit }) => {
          navigate(credit.POST, {
            data: {
              companyId,
              invoiceId: data.id,
              ...(correctPrice && {
                correction: {
                  lineId:
                    data.lines.length === 1 ? data.lines[0]?.id : undefined,
                },
                reason: credit.POST.scopedTranslation
                  .scopedT(locale)
                  .t("post.widget.correctPrice"),
              }),
            },
            renderInModal: true,
          });
          return undefined;
        },
      );
    }
  };
  const canCorrect =
    isInteractive &&
    data.canManage &&
    data.companyId !== null &&
    !creditedInvoice &&
    totalAmount > 0 &&
    (isOpen || data.status === InvoiceStatus.PAID) &&
    data.lines.some((line) => line.unitPrice > 0 && line.lineTotal > 0);
  const canCredit =
    isInteractive &&
    data.canCreateCreditNote &&
    data.companyId !== null &&
    totalAmount > 0 &&
    (isOpen || data.status === InvoiceStatus.PAID);
  const moreActions: AdminRecordAction[] = [];
  if (isInteractive && data.canManage && isOverdue && data.companyId) {
    moreActions.push({
      key: "send-reminder",
      label: reminderI18n.t("run.single.send"),
      onClick: sendReminder,
    });
  }
  if (canCredit) {
    moreActions.push({
      key: "credit",
      label: t("widget.createCreditNote"),
      onClick: () => createCredit(),
    });
  }
  if (isInteractive) {
    if (isDraft && data.canManage) {
      moreActions.push({
        key: "line",
        label: t("widget.addLine"),
        onClick: handleAddLine,
      });
    }
    if (canShare) {
      moreActions.push(
        {
          key: "email",
          label: deliveryI18n.t(
            resendingCredit
              ? "deliver.resendAction"
              : creditedInvoice
                ? "deliver.sendCreditTitle"
                : "deliver.sendAction",
          ),
          onClick: openEmailDeliver,
        },
        {
          key: "share",
          label: shareI18n.t("delivery.share"),
          onClick: openShare,
        },
        {
          key: "delivery",
          label: deliveryI18n.t("deliver.logTitle"),
          onClick: openDeliveryLog,
        },
      );
    }
    if (!isDraft && !isVoid) {
      moreActions.push({
        key: "e-invoice",
        label: eInvoiceI18n.t("titleShort"),
        onClick: openEInvoice,
      });
    }
    if (canDuplicate) {
      moreActions.push({
        key: "duplicate",
        label: duplicateI18n.t("widget.duplicate"),
        onClick: handleDuplicate,
      });
    }
    if (!isVoid) {
      moreActions.push({
        key: "pdf",
        label: deliveryI18n.t("pdf.downloadAction"),
        onClick: openPdf,
      });
    }
    if (data.canManage && hasBalance) {
      moreActions.push({
        key: "checkout",
        label: checkoutI18n.t("checkout.action"),
        onClick: openCheckoutLink,
      });
    }
  }
  if (canCorrect) {
    moreActions.push({
      key: "correct",
      label: t("widget.correctInvoice"),
      onClick: () => createCredit(true),
    });
  }
  if (isInteractive && data.canManage && isOverdue) {
    moreActions.push({
      key: "reminder",
      label: invoiceSendReminderDefinitions.POST.scopedTranslation
        .scopedT(locale)
        .t("post.titleShort"),
      onClick: prepareReminder,
    });
  }
  if (isInteractive && data.canManage && hasBalance && data.companyId) {
    const companyId = data.companyId;
    moreActions.push({
      key: "payment-promise",
      label: reminderI18n.t("arrangement.action"),
      onClick: () => openPromise(companyId, data.id),
    });
  }
  const statusLabel = isOverdue
    ? t("widget.overdue")
    : creditedInvoice && isOpen
      ? t("widget.creditNote")
      : hasBalance && data.amountPaid > 0
        ? t("widget.partlyPaid")
        : getStatusLabel(data.status);
  const status = (
    <StatusPill
      status={statusLabel}
      variant={documentStatusVariant(data.status, {
        overdue: isOverdue,
        partialPayment: hasBalance && data.amountPaid > 0,
      })}
    />
  );
  const amountLabel = t(isDraft ? "widget.total" : "get.response.amountDue");
  const credited = data.amountCredited ?? 0;
  const settled = data.amountPaid > 0 || credited > 0;
  const refunds = data.refunds ?? [];
  const refundedTotal = refunds.reduce((sum, { amount }) => sum + amount, 0);
  const customerCredit = data.customerCredit ?? 0;
  const customerOpen = data.customerOpen ?? 0;
  const advance = canRecord ? (data.availableAdvance ?? 0) : 0;
  if (advance > 0) {
    moreActions.push({
      key: "advance",
      label: t("widget.useAdvance"),
      onClick: handleUseAdvance,
    });
  }
  const sums = [
    { key: "net", label: t("widget.subtotal"), value: money(subtotal) },
    { key: "vat", label: t("widget.tax"), value: money(taxTotal) },
    {
      key: "total",
      label: t("widget.total"),
      value: money(totalAmount),
      strong: true,
    },
    ...(data.amountPaid > 0
      ? [
          {
            key: "paid",
            label: t("get.response.amountPaid"),
            value: money(-data.amountPaid),
          },
        ]
      : []),
    ...(credited > 0
      ? [
          {
            key: "credited",
            label: t("get.response.amountCredited"),
            value: money(-credited),
          },
        ]
      : []),
    ...(refundedTotal > 0
      ? [
          {
            key: "refunded",
            label: t("widget.refunded"),
            value: money(refundedTotal),
          },
        ]
      : []),
    ...(isOpen && settled
      ? [
          {
            key: "open",
            label: t("get.response.amountDue"),
            value: money(data.amountDue),
            strong: true,
          },
        ]
      : []),
  ];
  const creditedName = creditedInvoice?.number ?? t("widget.creditedInvoice");
  const nextAction = creditedInvoice
    ? isInteractive
      ? {
          key: "credited-invoice",
          label: t("widget.openDocument", { number: creditedName }),
          detail: t("widget.creditedOpen", {
            number: creditedName,
            amount: money(creditedInvoice.amountDue),
          }),
          onClick: (): void => openInvoice(creditedInvoice.id),
        }
      : undefined
    : canRecord
      ? {
          key: "payment",
          label: t("widget.recordPayment"),
          onClick: handleRecordPayment,
        }
      : canIssue
        ? {
            key: "issue",
            label: t("widget.issueInvoice"),
            onClick: handleSend,
          }
        : isInteractive && data.canManage && customerCredit > 0
          ? {
              key: "credit-balance",
              label: t("widget.settleCredit"),
              detail: t("widget.creditOwed", {
                amount: money(customerCredit),
              }),
              onClick: handleSettleCredit,
            }
          : isInteractive && !isOpen && customerOpen > 0
            ? {
                key: "customer-open",
                label: t("widget.showOpen"),
                detail: t("widget.customerStillOwes", {
                  amount: money(customerOpen),
                }),
                onClick: showCustomerOpen,
              }
            : undefined;

  return (
    <>
      <AdminRecordDetail
        title={data.customerName ?? documentNumber}
        subtitle={data.customerName ? documentNumber : t("widget.noCustomer")}
        summary={[
          {
            key: "amount",
            label: amountLabel,
            value: money(isDraft ? totalAmount : isVoid ? 0 : data.amountDue),
          },
          ...(hasBalance && !isDraft && customerOpen > data.amountDue
            ? [
                {
                  key: "customerOpen",
                  label: t("widget.customerOpen"),
                  value: money(customerOpen),
                },
              ]
            : []),
          ...(data.dueDate
            ? [
                {
                  key: "due",
                  label: t("widget.due"),
                  value: formatDocDate(data.dueDate, locale),
                },
              ]
            : []),
          {
            key: "status",
            label: t("get.response.status"),
            value: data.mailGap ? (
              <Div className="flex flex-wrap items-center gap-2">
                {status}
                <InvoiceMailGap
                  invoiceId={data.id}
                  retryId={data.mailGap.retryId}
                />
              </Div>
            ) : (
              status
            ),
          },
        ]}
        primaryAction={nextAction}

        moreActions={moreActions}
        secondaryActions={
          isInteractive && isDraft && data.canManage
            ? [
                {
                  key: "edit",
                  label: updateI18n.t("update.titleShort"),
                  onClick: handleEdit,
                },
              ]
            : canCancel
              ? [{ key: "void", label: t("widget.void"), onClick: handleVoid }]
              : undefined
        }
        overview={
          <>
            {isVoid ? (
              <Div className="flex flex-wrap items-center gap-3">
                <P className="text-sm">{t("widget.cancelledSummary")}</P>
                {isInteractive && data.customerViewUrl && (
                  <Button asChild size="sm" variant="outline">
                    <Link
                      href={data.customerViewUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {t("widget.customerView")}
                      <ExternalLink className="size-4" aria-hidden="true" />
                    </Link>
                  </Button>
                )}
              </Div>
            ) : isDraft ? (
              <P className="text-sm">{t("widget.draftNext")}</P>
            ) : isOpen &&
              data.companyId &&
              data.invoiceNumber &&
              data.sentEmails?.length === 0 &&
              !data.mailGap ? (
              <P className="text-sm text-muted-foreground">
                {t("widget.issuedUnsent")}
              </P>
            ) : null}
            {nextAction && "detail" in nextAction && nextAction.detail && (
              <P className="text-sm">{nextAction.detail}</P>
            )}
            {advance > 0 && (
              <P className="text-sm">
                {t("widget.advanceReady", { amount: money(advance) })}
              </P>
            )}
            {data.reminderHold && (
              <SectionGroup
                title={reminderI18n.t(
                  `holdReasons.${data.reminderHold.reason}`,
                )}
                wrapTitle
              >
                {data.reminderHold.note && (
                  <P className="whitespace-pre-wrap break-words text-sm">
                    {data.reminderHold.note}
                  </P>
                )}
                {isInteractive && data.companyId && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="mt-2"
                    onClick={() =>
                      void import("../../reminders/policy/definition").then(
                        ({ default: policy }) =>
                          navigate(policy.GET, {
                            data: { companyId: data.companyId ?? undefined },
                          }),
                      )
                    }
                  >
                    {reminderI18n.t("run.openPolicy")}
                  </Button>
                )}
              </SectionGroup>
            )}
          </>
        }
        timeline={
          <RecordChatter
            locale={locale}
            title={t("widget.recordTimeline")}
            events={[
              {
                id: "created",
                label: t("widget.created"),
                date: new Date(data.createdAt),
              },
              ...(data.invoiceNumber
                ? [
                    {
                      id: "issued",
                      label: t("widget.issued"),
                      date: new Date(data.invoiceDate),
                      dateOnly: true,
                      detail: data.invoiceNumber,
                    },
                  ]
                : []),
              ...(data.paidAt
                ? [
                    {
                      id: "paid",
                      label: t("widget.paid"),
                      date: new Date(data.paidAt),
                    },
                  ]
                : []),
              ...(data.voidReversal
                ? [
                    {
                      id: "void",
                      label: getStatusLabel(InvoiceStatus.VOID),
                      date: new Date(data.voidReversal.effectiveDate),
                    },
                  ]
                : []),
              ...(data.sentEmails ?? []).map((email) => ({
                id: email.id,
                label: t("widget.emailSent"),
                date: new Date(email.sentAt),
                detail: email.recipientEmail,
              })),
              ...data.receipts.map((receipt) => {
                const day = new Date(receipt.date);
                return {
                  id: receipt.entryId,
                  label: t(
                    receipt.reversed
                      ? "widget.receiptReversed"
                      : "widget.paymentReceived",
                  ),
                  date: new Date(
                    day.getUTCFullYear(),
                    day.getUTCMonth(),
                    day.getUTCDate(),
                  ),
                  dateOnly: true,
                  detail: money(receipt.amount),
                };
              }),
              ...refunds.map((refund) => {
                const day = new Date(refund.date);
                return {
                  id: refund.entryId,
                  label: t("widget.refunded"),
                  date: new Date(
                    day.getUTCFullYear(),
                    day.getUTCMonth(),
                    day.getUTCDate(),
                  ),
                  dateOnly: true,
                  detail: money(refund.amount),
                };
              }),
              ...(data.sentReminders ?? []).map((reminder) => ({
                id: reminder.id,
                label: reminderI18n.t(`stages.${reminder.stage}`),
                date: new Date(reminder.sentAt),
                detail: reminder.recipientEmail ?? undefined,
              })),
              ...(data.recentReminders ?? []).map((reminder) => ({
                id: reminder.id,
                label: t("widget.recentReminderDrafts"),
                date: new Date(reminder.preparedAt),
                detail: formatMoney(reminder.amount, reminder.currency, locale),
              })),
            ]}
          />
        }
        backButton={
          canGoBack || (isVoid && isInteractive) ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={canGoBack ? () => pop() : openInvoiceList}
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              {t(canGoBack ? "widget.back" : "widget.backToInvoiceList")}
            </Button>
          ) : undefined
        }
      >
        <Div className="flex min-w-0 flex-col gap-4">
          {canNavigate && data.canManage && (
            <SaleTrail recordType={SaleStepKind.INVOICE} recordId={data.id} />
          )}
          <Div className="flex min-w-0 flex-col gap-4">
            {(data.receipts.length > 0 || refunds.length > 0) && (
              <SectionGroup title={t("widget.receipts")}>
                <Div className="flex flex-col divide-y">
                  {refunds.map((refund) => (
                    <Div
                      key={refund.entryId}
                      className="flex flex-wrap items-start justify-between gap-2 py-3 first:pt-0"
                    >
                      <Div className="flex min-w-0 flex-col gap-0.5">
                        <Span className="text-sm font-semibold">
                          {t(
                            refund.keptAsAdvance
                              ? "widget.keptOn"
                              : "widget.refundedOn",
                            { date: formatDocDate(refund.date, locale) },
                          )}
                        </Span>
                        <Span className="text-xs text-muted-foreground">
                          {t("widget.bookingNumber", {
                            number: refund.entryNumber,
                          })}
                        </Span>
                      </Div>
                      <Span className="text-sm font-semibold tabular-nums">
                        {money(-refund.amount)}
                      </Span>
                    </Div>
                  ))}
                  {data.receipts.map((receipt) => (
                    <Div
                      key={receipt.entryId}
                      className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0"
                    >
                      <Div className="flex flex-wrap items-start justify-between gap-2">
                        <Div className="flex min-w-0 flex-col gap-0.5">
                          <Div className="flex flex-wrap items-center gap-2">
                            <Span className="text-sm font-semibold">
                              {t("widget.paymentOn", {
                                date: formatDocDate(receipt.date, locale),
                              })}
                            </Span>
                            {receipt.reversed && (
                              <StatusPill
                                status={t("widget.receiptReversed")}
                                variant="muted"
                              />
                            )}
                          </Div>
                          {receipt.reversalDate && (
                            <Span className="text-sm text-muted-foreground">
                              {[
                                t("widget.undoneOn", {
                                  date: formatDocDate(
                                    receipt.reversalDate,
                                    locale,
                                  ),
                                }),
                                receipt.reversalReason,
                              ]
                                .filter(Boolean)
                                .join(" · ")}
                            </Span>
                          )}
                          {receipt.reference &&
                            !z.uuid().safeParse(receipt.reference).success && (
                              <Span className="text-xs text-muted-foreground">
                                {[
                                  receipt.provider &&
                                    paymentT(receipt.provider),
                                  receipt.reference,
                                ]
                                  .filter(Boolean)
                                  .join(" · ")}
                              </Span>
                            )}
                        </Div>
                        <Span
                          className={`text-sm font-semibold tabular-nums ${receipt.reversed ? "text-muted-foreground line-through" : ""}`}
                        >
                          {money(receipt.amount)}
                        </Span>
                      </Div>
                      <AdminFormMore
                        title={unifiedT("widgets.recordState.more")}
                      >
                        <Span className="text-xs text-muted-foreground">
                          {t("widget.bookingNumber", {
                            number: [
                              receipt.entryNumber,
                              receipt.reversalEntryNumber,
                            ]
                              .filter(Boolean)
                              .join(", "),
                          })}
                        </Span>
                        {isInteractive &&
                          data.canCreateCreditNote &&
                          !receipt.provider &&
                          !receipt.reversed &&
                          (data.status === InvoiceStatus.OPEN ||
                            data.status === InvoiceStatus.PAID) && (
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              className="self-start"
                              onClick={() =>
                                navigate(
                                  invoiceReversePaymentDefinitions.POST,
                                  {
                                    urlPathParams: { invoiceId: data.id },
                                    data: { paymentEntryId: receipt.entryId },
                                  },
                                )
                              }
                            >
                              {t("widget.reverseReceipt")}
                            </Button>
                          )}
                      </AdminFormMore>
                    </Div>
                  ))}
                </Div>
              </SectionGroup>
            )}

            {data.lines.length > 0 && (
              <DocumentLineItems
                title={t("widget.lineItems")}
                lines={data.lines.map((line) => ({
                  ...line,
                  detail:
                    line.correctedUnitPrice === undefined
                      ? undefined
                      : t("widget.priceAfterCredit", {
                          amount: money(line.correctedUnitPrice),
                        }),
                }))}
                labels={{
                  description: t("get.response.lineDescription"),
                  quantity: t("widget.qty"),
                  unitPrice: t("widget.unitPrice"),
                  tax: t("widget.tax"),
                  total: t("widget.total"),
                }}
                money={money}
                sums={sums}
                action={
                  isInteractive && isDraft && data.canManage
                    ? {
                        label: removeLineI18n.t("widget.lineActions"),
                        render: (line): JSX.Element => (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="min-h-10 self-start text-destructive"
                            aria-label={removeLineI18n.t("widget.removeNamed", {
                              description: line.description,
                            })}
                            onClick={() => handleRemoveLine(line)}
                          >
                            {removeLineI18n.t("widget.remove")}
                          </Button>
                        ),
                      }
                    : undefined
                }
              />
            )}

            {isVoid && (
              <AdminFormMore title={t("widget.details")}>
                <Div className="col-span-full flex flex-col gap-3">
                  <DetailGrid columns={2}>
                    <DetailField
                      label={t("widget.originalTotal")}
                      value={money(totalAmount)}
                    />
                    {data.voidReversal && (
                      <DetailField
                        label={t("widget.voidReversalDate")}
                        value={formatDocDate(
                          data.voidReversal.effectiveDate,
                          locale,
                        )}
                      />
                    )}
                  </DetailGrid>
                  {isInteractive &&
                    (data.journalEntryId || data.voidReversal) && (
                      <Div className="grid min-w-0 gap-2">
                        {data.journalEntryId && (
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            className="h-auto min-h-10 w-full flex-wrap justify-between gap-x-2 gap-y-0.5 whitespace-normal text-start"
                            onClick={() =>
                              data.journalEntryId &&
                              openJournal(data.journalEntryId)
                            }
                          >
                            <Span>{t("widget.viewOriginalJournal")}</Span>
                            {data.voidReversal?.originalEntryNumber && (
                              <Span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                                {data.voidReversal.originalEntryNumber}
                              </Span>
                            )}
                          </Button>
                        )}
                        {data.voidReversal && (
                          <Button
                            size="sm"
                            variant="outline"
                            type="button"
                            className="h-auto min-h-10 w-full flex-wrap justify-between gap-x-2 gap-y-0.5 whitespace-normal text-start"
                            onClick={() =>
                              data.voidReversal &&
                              openJournal(data.voidReversal.entryId)
                            }
                          >
                            <Span>{t("widget.viewVoidReversal")}</Span>
                            <Span className="shrink-0 whitespace-nowrap text-xs tabular-nums text-muted-foreground">
                              {data.voidReversal.entryNumber}
                            </Span>
                          </Button>
                        )}
                      </Div>
                    )}
                </Div>
              </AdminFormMore>
            )}

            <AdminFormMore title={t("widget.details")}>
              <Div className="col-span-full flex min-w-0 flex-col gap-3">
                <DetailGrid columns={2}>
                  <DetailField
                    label={t("get.response.invoiceDate")}
                    value={formatDocDate(data.invoiceDate, locale)}
                  />
                  {data.customerOpen !== undefined && !isDraft && (
                    <DetailField
                      label={t("widget.customerOpen")}
                      value={money(data.customerOpen)}
                    />
                  )}
                  {sourceEstimate && (
                    <DetailField
                      label={t("widget.sourceQuote")}
                      value={sourceQuoteLink}
                    />
                  )}
                  {data.companyName && (
                    <DetailField
                      label={t("get.response.companyName")}
                      value={data.companyName}
                    />
                  )}
                </DetailGrid>
                {data.notes && (
                  <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
                    {data.notes}
                  </P>
                )}
              </Div>
            </AdminFormMore>

            {!!data.recentReminders?.length && (
              <SectionGroup title={t("widget.recentReminderDrafts")}>
                <Div className="flex flex-col divide-y">
                  {data.recentReminders.map((reminder) => (
                    <Div
                      key={reminder.id}
                      className="flex min-w-0 flex-col gap-1 py-3 first:pt-0 last:pb-0"
                    >
                      <Div className="flex flex-wrap items-center justify-between gap-2 text-sm font-medium">
                        <Span>
                          {formatDocDate(reminder.preparedAt, locale)}
                        </Span>
                        <Span className="tabular-nums">
                          {formatMoney(
                            reminder.amount,
                            reminder.currency,
                            locale,
                          )}
                        </Span>
                      </Div>
                      {reminder.note && (
                        <P className="whitespace-pre-wrap break-words text-sm text-muted-foreground">
                          {reminder.note}
                        </P>
                      )}
                    </Div>
                  ))}
                </Div>
              </SectionGroup>
            )}

            {!isVoid && data.journalEntryId && isInteractive && (
              <AdminFormMore title={t("widget.journalEntry")}>
                <Div className="col-span-full flex min-w-0 flex-col gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="self-start"
                    onClick={() =>
                      data.journalEntryId && openJournal(data.journalEntryId)
                    }
                  >
                    <ExternalLink className="h-4 w-4" />
                    {t("widget.viewJournalEntry")}
                  </Button>
                </Div>
              </AdminFormMore>
            )}
          </Div>
        </Div>
      </AdminRecordDetail>
    </>
  );
}

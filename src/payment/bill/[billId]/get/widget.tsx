"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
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
  formatPercent,
  formatQuantity,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordStageActions } from "next-vibe/unified-ui/templates/record/declared-status";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useBillArchiveActions } from "@/finance/document-archive/widget";
import { BillOriginalPreview } from "@/finance/document-archive/widget-parts";
import { refreshBillDocuments } from "@/finance/document-cache";
import { DocumentLineItems } from "@/finance/document-line-items";
import { evidenceCurrencies } from "@/finance/supplier-evidence/rules";
import { BillListStatus, BillStatus } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { missedDiscountText } from "@/payment/payment-terms/missed-discount";
import {
  VendorCreditStatus,
  VendorCreditStatusDB,
} from "@/payment/vendor-credit/enum";
import { scopedTranslation as vendorCreditCopy } from "@/payment/vendor-credit/i18n";

import { scopedTranslation as duplicateCopy } from "../../list/i18n";
import { payingRunTextKey } from "../../payment-batch/enum";
import { scopedTranslation as runTranslation } from "../../payment-batch/i18n";
import { BillDuplicateEvidence } from "../../shared/duplicate-evidence";
import { scopedTranslation as billApprovalCopy } from "../approve/i18n";
import { scopedTranslation as payTranslation } from "../pay/i18n";
import vatCorrectionDefinition from "../vat-correction/definition";
import { scopedTranslation as vatCorrectionTranslation } from "../vat-correction/i18n";
import { BillVatCorrectionNote } from "../vat-correction/widget";
import type definition from "./definition";
import { ExistingBookingState } from "./enum";

const existingBookingMessage = {
  [ExistingBookingState.LINKED]: "widget.existingBooking.linked",
  [ExistingBookingState.ON_APPROVAL]: "widget.existingBooking.onApproval",
  [ExistingBookingState.CHOOSE]: "widget.existingBooking.choose",
} as const;

/** Wall-clock comparison kept outside render so components stay pure. */
function isInPast(date: Date | string | number): boolean {
  // Due today is not overdue yet: same day rule as the bill list.
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  return new Date(date) < today;
}

function getStatusVariant(
  status: string,
): "success" | "info" | "danger" | "muted" {
  switch (status) {
    case BillStatus.PAID:
      return "success";
    case BillStatus.APPROVED:
      return "info";
    case BillStatus.DISPUTED:
      return "danger";
    case BillStatus.DRAFT:
    case BillStatus.RECEIVED:
    default:
      return "muted";
  }
}

export function BillGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const archiveActions = useBillArchiveActions(data?.companyId, data?.id);
  const { push: navigate, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: payT } = payTranslation.scopedT(locale);
  const { t: runT } = runTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const platformAdmin =
    !user.isPublic && user.roles.includes(UserPermissionRole.ADMIN);
  const responseOnly = useWidgetResponseOnly();
  const isInteractive = useWidgetIsInteractive() && !responseOnly;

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
          fieldName="billId"
          field={field.children.billId}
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

  const isOverdue =
    (data.status === BillStatus.RECEIVED ||
      data.status === BillStatus.APPROVED) &&
    data.dueDate !== null &&
    data.dueDate !== undefined &&
    isInPast(data.dueDate);

  const statusPill = (
    <StatusPill
      status={isOverdue ? t("widget.overdue") : getStatusLabel(data.status)}
      variant={isOverdue ? "danger" : getStatusVariant(data.status)}
    />
  );

  const handleLinkSupplierDocument = (): void => {
    void (async (): Promise<void> => {
      const route = await import("@/finance/supplier-evidence/definition");
      const currency = evidenceCurrencies.safeParse(data.currency);
      navigate(route.default.POST, {
        data: {
          operation: "bill",
          companyId: data.companyId,
          vendorId: data.bankVendorId,
          debitAccountId: data.bankExpenseAccountId,
          bankDraftBillId: data.id,
          currency: currency.success ? currency.data : undefined,
          grossAmount: String(data.total),
          dryRun: true,
        },
      });
    })();
  };

  const canAdvance = isInteractive && data.canManage && !data.taxPending;
  const { t: tApproval } = billApprovalCopy.scopedT(locale);

  const handleApproveBill = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    const expectedStatus = data.status;
    if (
      expectedStatus !== BillStatus.DRAFT &&
      expectedStatus !== BillStatus.RECEIVED &&
      expectedStatus !== BillStatus.PAID
    ) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/[billId]/approve/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id },
        data:
          expectedStatus === BillStatus.PAID
            ? {
                expectedStatus,
                useSupplierVat: data.existingBooking?.usesSupplierVat ?? true,
              }
            : { expectedStatus },
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => {
          void refreshBillDocuments(logger, data.id);
        },
      });
    })();
  };

  const run = data.paymentRun;
  const handleOpenRun = (): void => {
    if (run) {
      void import("../../payment-batch/[batchId]/get/definition").then(
        ({ default: batch }) =>
          navigate(batch.GET, { urlPathParams: { batchId: run.batchId } }),
      );
    }
  };
  const handlePayBill = (e?: ButtonMouseEvent): void => {
    e?.stopPropagation();
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/[billId]/pay/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleAddToRun = (): void => {
    void import("../../payment-batch/create/definition").then(
      ({ default: newRun }) =>
        navigate(newRun.POST, {
          data: { companyId: data.companyId, selectedBillIds: [data.id] },
        }),
    );
  };

  const handleApplyAdvance = (): void => {
    void (async (): Promise<void> => {
      const def =
        await import("@/payment/bill/[billId]/apply-advance/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleVoidBill = (): void => {
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/[billId]/void/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id },
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => {
          void refreshBillDocuments(logger, data.id);
        },
      });
    })();
  };

  const handleReversePayment = (paymentEntryId: string): void => {
    void (async (): Promise<void> => {
      const def =
        await import("@/payment/bill/[billId]/reverse-payment/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id },
        data: { paymentEntryId },
      });
    })();
  };

  const handleAddLine = (): void => {
    void (async (): Promise<void> => {
      const def = await import("@/payment/bill/line/add/definition");
      navigate(def.default.POST, {
        renderInModal: true,
        data: { billId: data.id },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const handleRemoveLine = (lineId: string): void => {
    void (async (): Promise<void> => {
      const def =
        await import("@/payment/bill/line/[billId]/[lineId]/remove/definition");
      navigate(def.default.POST, {
        urlPathParams: { billId: data.id, lineId },
        renderInModal: true,
        popNavigationOnSuccess: 1,
      });
    })();
  };

  const creditT = vendorCreditCopy.scopedT(locale).t;
  const vatCorrectionT = vatCorrectionTranslation.scopedT(locale).t;
  const creditStatusLabel = (status: string): string => {
    const known = VendorCreditStatusDB.find((value) => value === status);
    return known ? creditT(known) : status;
  };
  const handleCreateCreditNote = (): void => {
    void import("@/payment/vendor-credit/create/definition").then((def) =>
      navigate(def.default.POST, {
        data: { companyId: data.companyId, originalBillId: data.id },
      }),
    );
  };
  const handleShowSupplierOpen = (): void => {
    void import("../../list/definition").then(({ default: list }) =>
      navigate(list.GET, {
        data: {
          companyId: data.companyId,
          unpaid: true,
          search: data.supplierName ?? undefined,
        },
      }),
    );
  };
  const handleOpenCreditNote = (creditNoteId: string): void => {
    void import("@/payment/vendor-credit/[creditNoteId]/get/definition").then(
      (def) => navigate(def.default.GET, { urlPathParams: { creditNoteId } }),
    );
  };

  const handleViewJournalEntry = (entryId: string): void => {
    void (async (): Promise<void> => {
      const def =
        await import("@/chart-of-accounts/journal/[entryId]/get/definition");
      navigate(def.default.GET, { urlPathParams: { entryId } });
    })();
  };

  function getStatusLabel(status: string): string {
    switch (status) {
      case BillStatus.DRAFT:
        return t("widget.status.draft");
      case BillStatus.RECEIVED:
        return t("widget.status.received");
      case BillStatus.APPROVED:
        return t("widget.status.approved");
      case BillStatus.PAID:
        return t("widget.status.paid");
      case BillStatus.DISPUTED:
        return t("widget.status.disputed");
      case BillStatus.VOIDED:
        return t("widget.status.voided");
      default:
        return status;
    }
  }

  const title = data.supplierName;
  const subtitle = data.billNumber
    ? `${t("widget.billNumber")} ${data.billNumber}`
    : t("widget.billNumber");

  const open = data.openAmount ?? data.total;
  const supplierOpen = data.supplierOpen ?? 0;
  const unpaid =
    data.status !== BillStatus.PAID && data.status !== BillStatus.VOIDED;
  // Other bills of this supplier are open too: that belongs at the top.
  const owesMore = data.status === BillStatus.APPROVED && supplierOpen > open;
  const payDetail = data.dueDate
    ? t(isOverdue ? "widget.overdueSince" : "widget.stillOpenDue", {
        amount: money(open),
        date: formatDocDate(data.dueDate, locale),
      })
    : t("widget.stillOpen", { amount: money(open) });
  const costSummary = data.costSummary;
  const paid = costSummary?.paid ?? data.amountPaid;
  const settled = paid > 0 || data.amountCredited > 0;
  const sums = [
    ...(data.subtotal !== null
      ? [
          {
            key: "net",
            label: t("widget.subtotal"),
            value: money(data.subtotal),
          },
        ]
      : []),
    ...(data.taxAmount !== null && data.taxAmount > 0
      ? [
          {
            key: "vat",
            label: t(
              data.inputVatDeductible === false
                ? "widget.taxIncludedCost"
                : "widget.tax",
            ),
            value: money(data.taxAmount),
          },
        ]
      : []),
    {
      key: "total",
      label: t("widget.total"),
      value: money(data.total),
      strong: true,
    },
    ...(paid > 0
      ? [
          {
            key: "paid",
            label: t("get.response.amountPaid"),
            value: money(paid),
          },
        ]
      : []),
    ...(data.discount.taken > 0
      ? [
          {
            key: "discount",
            label: t("get.response.discount"),
            value: money(data.discount.taken),
          },
        ]
      : []),
    ...(data.amountCredited > 0
      ? [
          {
            key: "credited",
            label: creditT("bill.credited"),
            value: money(-data.amountCredited),
          },
        ]
      : []),
    ...(settled && unpaid
      ? [
          {
            key: "open",
            label: t("get.response.openAmount"),
            value: money(open),
            strong: true,
          },
        ]
      : []),
  ];
  const canManage = isInteractive && data.canManage;
  const canShowSupplierOpen =
    isInteractive &&
    ((data.status === BillStatus.PAID && supplierOpen > 0) ||
      (canManage && data.status === BillStatus.APPROVED && owesMore));
  const underReview =
    data.status === BillStatus.DRAFT || data.status === BillStatus.RECEIVED;
  const creditToRefund = data.creditNotes.find(
    (note) =>
      note.originalBillId === data.id &&
      note.status === VendorCreditStatus.POSTED &&
      (note.remaining ?? 0) > 0,
  );
  const creditDraft = data.creditNotes.find(
    (note) =>
      note.originalBillId === data.id &&
      note.status === VendorCreditStatus.DRAFT,
  );
  const correctionWaiting = data.vatCorrection?.state === "waiting";
  const openVatCorrection = (): void =>
    navigate(vatCorrectionDefinition.POST, {
      urlPathParams: { billId: data.id },
    });
  const openRefund = (creditNoteId: string): void => {
    void import("@/payment/vendor-credit/[creditNoteId]/refund/definition").then(
      ({ default: refund }) =>
        navigate(refund.POST, { urlPathParams: { creditNoteId } }),
    );
  };
  const moreActions: AdminRecordAction[] = [
    ...(canManage ? archiveActions : []),
    ...(canManage &&
    (data.status === BillStatus.APPROVED ||
      (data.status === BillStatus.PAID &&
        (creditToRefund || creditDraft || correctionWaiting)))
      ? [
          {
            key: "credit",
            label: creditT("bill.createCreditNote"),
            onClick: handleCreateCreditNote,
          },
        ]
      : []),
    ...(canManage && correctionWaiting && (creditToRefund || creditDraft)
      ? [
          {
            key: "vat-correction",
            label: vatCorrectionT("title"),
            onClick: openVatCorrection,
          },
        ]
      : []),
    ...(canShowSupplierOpen
      ? [
          {
            key: "supplier-open",
            label: t("widget.showSupplierOpen"),
            onClick: handleShowSupplierOpen,
          },
        ]
      : []),
    ...(canManage && data.status === BillStatus.APPROVED && !run
      ? [
          {
            key: "advance",
            label: t("widget.applyAdvance"),
            onClick: handleApplyAdvance,
          },
        ]
      : []),
    ...(canManage && platformAdmin && data.bankSupplierDocument === "missing"
      ? [
          {
            key: "bankDocument",
            label: t("widget.linkBankDocument"),
            onClick: handleLinkSupplierDocument,
          },
        ]
      : []),
    ...(canManage && !data.taxPending && underReview
      ? [
          {
            key: "void",
            label: t("widget.voidBill"),
            onClick: handleVoidBill,
          },
        ]
      : []),
  ];

  return (
    <>
      <RecordStageActions
        actions={{
          [BillStatus.RECEIVED]:
            canAdvance && data.status === BillStatus.DRAFT
              ? () => handleApproveBill()
              : undefined,
          [BillStatus.APPROVED]:
            canAdvance && data.status === BillStatus.RECEIVED
              ? () => handleApproveBill()
              : undefined,
          [BillStatus.PAID]:
            isInteractive &&
            data.canManage &&
            data.status === BillStatus.APPROVED &&
            !run
              ? () => handlePayBill()
              : undefined,
        }}
      />
      <AdminRecordDetail
        title={title}
        subtitle={subtitle}
        status={{
          status: data.awaitingBank
            ? paymentTranslation.scopedT(locale).t(BillListStatus.AWAITING_BANK)
            : getStatusLabel(data.status),
          variant: getStatusVariant(data.status),
        }}
        backButton={
          canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("widget.back")}
            </Button>
          )
        }
        nextAction={
          isInteractive && data.canManage && data.status === BillStatus.APPROVED
            ? run
              ? {
                  key: "run",
                  label: runT("problems.solve.run"),
                  detail: runT(payingRunTextKey(run.status), {
                    batchNumber: run.batchNumber,
                  }),
                  onClick: handleOpenRun,
                }
              : {
                  key: "pay",
                  label: payT("post.widget.reviewPayment"),
                  detail: payDetail,
                  onClick: handlePayBill,
                }
            : isInteractive &&
                data.canManage &&
                canAdvance &&
                (data.status === BillStatus.DRAFT ||
                  data.status === BillStatus.RECEIVED)
              ? {
                  key: "review",
                  label: t("widget.approveBill"),
                  detail: t(
                    data.status === BillStatus.DRAFT
                      ? "widget.draftNext"
                      : "widget.approveNext",
                  ),
                  onClick: handleApproveBill,
                }
              : canManage && data.status === BillStatus.PAID
                ? creditToRefund
                  ? {
                      key: "refund",
                      label: creditT("get.widget.moneyReturned"),
                      detail: `${creditToRefund.creditNoteNumber} · ${money(creditToRefund.remaining ?? 0)}`,
                      onClick: () => openRefund(creditToRefund.id),
                    }
                  : creditDraft
                    ? {
                        key: "credit-draft",
                        label: creditT("get.widget.post"),
                        detail: creditDraft.creditNoteNumber,
                        onClick: () => handleOpenCreditNote(creditDraft.id),
                      }
                    : correctionWaiting
                      ? {
                          key: "vat-correction",
                          label: vatCorrectionT("title"),
                          detail: vatCorrectionT("waiting.title"),
                          onClick: openVatCorrection,
                        }
                      : {
                          key: "credit",
                          label: creditT("bill.createCreditNote"),
                          detail: t("widget.creditNext"),
                          onClick: handleCreateCreditNote,
                        }
                : undefined
        }
        inlineAction={
          data.original &&
          isInteractive && (
            <BillOriginalPreview
              key={data.original.id}
              companyId={data.companyId}
              billId={data.id}
              original={data.original}
            />
          )
        }
        summary={[
          {
            key: "amount",
            label: t(
              costSummary
                ? "widget.actualCost"
                : unpaid
                  ? "get.response.openAmount"
                  : "widget.grossTotal",
            ),
            value: money(costSummary?.realCost ?? (unpaid ? open : data.total)),
          },
          ...(unpaid && costSummary
            ? [
                {
                  key: "open",
                  label: t("get.response.openAmount"),
                  value: money(open),
                },
              ]
            : []),
          ...(data.dueDate
            ? [
                {
                  key: "due",
                  label: t("widget.dueDate"),
                  value: formatDocDate(data.dueDate, locale),
                },
              ]
            : []),
          ...(owesMore
            ? [
                {
                  key: "supplierOpen",
                  label: t("widget.supplierOpen"),
                  value: money(supplierOpen),
                },
              ]
            : []),
          {
            key: "status",
            label: t("get.response.status"),
            value: statusPill,
          },
        ]}
        overview={
          costSummary && (
            <P className="text-sm font-medium tabular-nums">
              {t("widget.costBreakdown", {
                paid: money(costSummary.paid),
                refunded: money(costSummary.refunded),
                original: money(data.total),
              })}
            </P>
          )
        }
        moreActions={moreActions}
        secondaryActions={
          canManage && data.status === BillStatus.APPROVED && !run
            ? [
                {
                  key: "add-to-run",
                  label: runT("inRun.add"),
                  onClick: handleAddToRun,
                },
              ]
            : canAdvance && data.canEditLines
              ? [
                  {
                    key: "line",
                    label: t("widget.addLine"),
                    onClick: handleAddLine,
                  },
                ]
              : undefined
        }
        facts={[
          {
            key: "date",
            label: t("widget.billDate"),
            value: formatDate(data.billDate, locale, "PP"),
          },
          ...(data.paidAt
            ? [
                {
                  key: "paid",
                  label: t("widget.paidAt"),
                  value: formatDate(data.paidAt, locale, "PP"),
                },
              ]
            : []),
          ...(data.supplierOpen !== undefined && !owesMore
            ? [
                {
                  key: "supplierOpen",
                  label: t("widget.supplierOpen"),
                  value: money(data.supplierOpen),
                },
              ]
            : []),
        ]}
        technicalDetails={
          data.supplierVatNumber
            ? [
                {
                  key: "supplierVat",
                  label: t("get.response.supplierVatNumber"),
                  value: data.supplierVatNumber,
                },
              ]
            : undefined
        }
      >
        {Boolean(data.duplicateCandidates?.length) &&
          data.duplicateCandidates && (
            <Div className="flex flex-col gap-2">
              <BillDuplicateEvidence pairs={data.duplicateCandidates} detail />
              {isInteractive && data.hasMoreDuplicates && (
                <Button
                  type="button"
                  variant="outline"
                  className="self-start"
                  onClick={() => {
                    void import("../../list/definition").then(
                      ({ default: list }) =>
                        navigate(list.GET, {
                          data: {
                            companyId: data.companyId,
                            duplicateReview: true,
                          },
                        }),
                    );
                  }}
                >
                  {duplicateCopy.scopedT(locale).t("duplicates.report")}
                </Button>
              )}
            </Div>
          )}
        {data.bankSupplierDocument && (
          <P className="text-sm text-muted-foreground">
            {t(
              data.bankSupplierDocument === "missing"
                ? "widget.bankDocumentMissing"
                : "widget.bankDocumentTaxReview",
            )}
          </P>
        )}
        {data.existingBooking && (
          <Div
            aria-live="polite"
            className="flex flex-col gap-1 rounded-lg border border-info/30 bg-info/10 p-3 text-sm"
          >
            <P className="font-medium">{t(data.existingBooking.state)}</P>
            <P>
              {t(existingBookingMessage[data.existingBooking.state], {
                date: formatDate(
                  new Date(`${data.existingBooking.bookedDate}T12:00:00Z`),
                  locale,
                  "PP",
                ),
                amount: formatMoney(
                  Math.abs(Number(data.existingBooking.amount)),
                  data.existingBooking.currency,
                  locale,
                ),
              })}
            </P>
            {data.existingBooking.journalNumbers.length > 0 && (
              <P className="text-muted-foreground tabular-nums">
                {t("widget.existingBooking.journal", {
                  numbers: data.existingBooking.journalNumbers.join(", "),
                })}
              </P>
            )}
            {data.existingBooking.usesSupplierVat && (
              <P>{tApproval("vatReview.useSupplierVat")}</P>
            )}
            {canAdvance &&
              data.status === BillStatus.PAID &&
              data.existingBooking.state === ExistingBookingState.LINKED &&
              (data.taxAmount ?? 0) > 0 && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApproveBill}
                >
                  {tApproval("vatReview.action")}
                </Button>
              )}
          </Div>
        )}
        {data.taxPending && (
          <Div className="flex flex-wrap items-center gap-3 rounded-lg border p-3">
            <P className="text-sm">{t("widget.taxPending")}</P>
            {isInteractive && data.taxReviewId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  void import("@/messenger/system-mailbox/bills/definition").then(
                    ({ default: mailbox }) =>
                      navigate(mailbox.POST, {
                        data: {
                          reviewId: data.taxReviewId,
                          confirmTax: true,
                          reference: data.billNumber ?? undefined,
                          date: new Date(data.billDate)
                            .toISOString()
                            .slice(0, 10),
                          currency: evidenceCurrencies.safeParse(data.currency)
                            .data,
                          grossAmount: String(data.total),
                        },
                      }),
                  );
                }}
              >
                {t("widget.confirmSupplierTax")}
              </Button>
            )}
          </Div>
        )}
        {data.lineReviewRequired && (
          <Div
            aria-live="polite"
            className="rounded-md border border-warning/30 bg-warning/10 p-3 text-sm"
          >
            {t("widget.lineReviewRequired")}
          </Div>
        )}

        {data.creditNotes.length > 0 && (
          <SectionGroup title={creditT("bill.creditNotes")}>
            {data.creditNotes.map((note) => (
              <Div
                key={note.id}
                className="flex flex-wrap items-center justify-between gap-2 text-sm"
              >
                {isInteractive ? (
                  <Button
                    type="button"
                    variant="link"
                    className="h-auto p-0 tabular-nums"
                    onClick={() => handleOpenCreditNote(note.id)}
                  >
                    {note.creditNoteNumber}
                  </Button>
                ) : (
                  <Span className="tabular-nums">{note.creditNoteNumber}</Span>
                )}
                <Span className="text-muted-foreground">
                  {creditStatusLabel(note.status)}
                </Span>
                <Span className="tabular-nums">
                  {formatMoney(
                    note.total,
                    note.currency ?? data.currency,
                    locale,
                  )}
                </Span>
                {note.allocated > 0 && (
                  <Span className="w-full text-xs text-muted-foreground">
                    {t("widget.creditedAmount", {
                      amount: money(note.allocated),
                    })}
                  </Span>
                )}
                {(note.refunded ?? 0) > 0 && (
                  <Span className="w-full text-xs text-muted-foreground">
                    {t("widget.refundedAmount", {
                      amount: money(note.refunded ?? 0),
                    })}
                  </Span>
                )}
              </Div>
            ))}
          </SectionGroup>
        )}
        {/* Line items */}
        {data.lines.length > 0 && (
          <DocumentLineItems
            title={t("widget.lineItems")}
            lines={data.lines.map((line) => ({
              ...line,
              detail: line.expenseCategory,
              note:
                line.expectedVendorTierUnitPrice === undefined
                  ? undefined
                  : t("widget.vendorTierDifference", {
                      bill: `${formatQuantity(line.unitPrice, locale)} ${data.currency}`,
                      tier: `${formatQuantity(line.expectedVendorTierUnitPrice, locale)} ${data.currency}`,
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
              isInteractive && data.canEditLines
                ? {
                    label: t("widget.removeAction"),
                    render: (line): JSX.Element => (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        aria-label={t("widget.removeLine", {
                          description: line.description,
                        })}
                        className="self-start"
                        onClick={() => handleRemoveLine(line.id)}
                      >
                        {t("widget.removeAction")}
                      </Button>
                    ),
                  }
                : undefined
            }
          />
        )}

        {data.discount.missed && (
          <P className="text-sm text-muted-foreground">
            {missedDiscountText(
              data.discount.missed,
              data.discount.until,
              locale,
            )}
          </P>
        )}
        <BillVatCorrectionNote bill={data} />
        {data.reverseCharge && (
          <Div className="flex flex-wrap justify-between gap-2 rounded-lg border p-3 text-sm">
            <Div>
              <P className="font-medium">{t("widget.reverseCharge")}</P>
              <P className="text-xs text-muted-foreground">
                {`${data.reverseCharge.eurBase === undefined ? money(data.reverseCharge.base) : formatMoney(data.reverseCharge.eurBase, "EUR", locale)} × ${formatPercent(data.reverseCharge.ratePercent / 100, locale)}`}
              </P>
            </Div>
            <Span className="tabular-nums">
              {data.reverseCharge.eurAmount === undefined
                ? money(data.reverseCharge.amount)
                : formatMoney(data.reverseCharge.eurAmount, "EUR", locale)}
            </Span>
          </Div>
        )}
        {data.notes && (
          <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {data.notes}
          </P>
        )}
        {!!data.paymentJournals?.length && (
          <SectionGroup title={t("widget.payments")}>
            <Div className="flex min-w-0 flex-col divide-y">
              {data.paymentJournals.map((entry) => (
                <Div
                  key={entry.id}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <Div className="flex min-w-0 flex-col gap-0.5">
                    <Span className="text-sm font-semibold">
                      {t("widget.paymentOn", {
                        date: formatDocDate(entry.date, locale),
                      })}
                      {entry.reversed
                        ? ` · ${t("widget.paymentReversed")}`
                        : ""}
                    </Span>
                    <Span className="text-sm tabular-nums">
                      {[
                        entry.amount === undefined
                          ? undefined
                          : money(entry.amount),
                        ...(entry.accounts ?? []),
                      ]
                        .filter(Boolean)
                        .join(" · ")}
                    </Span>
                    {isInteractive && (
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto max-w-full justify-start gap-1.5 p-0 text-left text-xs text-muted-foreground"
                        onClick={() => handleViewJournalEntry(entry.id)}
                      >
                        {t("widget.settlementJournal")}
                        <ExternalLink
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </Button>
                    )}
                  </Div>
                  {isInteractive && data.canManage && !entry.reversed && (
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handleReversePayment(entry.id)}
                    >
                      {t("widget.reversePayment")}
                    </Button>
                  )}
                </Div>
              ))}
            </Div>
          </SectionGroup>
        )}
        {(data.approvalJournal || data.settlementJournal) && (
          <SectionGroup title={t("widget.accountingEvidence")}>
            <Div className="grid min-w-0 gap-2 sm:grid-cols-2">
              {[
                {
                  label: t("widget.approvalJournal"),
                  entry: data.approvalJournal,
                },
                {
                  label: t("widget.settlementJournal"),
                  // The payments above already link their own entry.
                  entry: data.paymentJournals?.length
                    ? undefined
                    : data.settlementJournal,
                },
              ].map(
                ({ label, entry }) =>
                  entry && (
                    <Div
                      key={entry.id}
                      className="flex min-w-0 flex-col items-start gap-0.5"
                    >
                      {isInteractive ? (
                        <Button
                          type="button"
                          variant="link"
                          className="h-auto min-h-11 max-w-full gap-1.5 whitespace-normal p-0 text-left tabular-nums"
                          onClick={() => handleViewJournalEntry(entry.id)}
                        >
                          {label}
                          <ExternalLink
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Button>
                      ) : (
                        <Span className="text-sm tabular-nums">{label}</Span>
                      )}
                    </Div>
                  ),
              )}
            </Div>
          </SectionGroup>
        )}
      </AdminRecordDetail>
    </>
  );
}

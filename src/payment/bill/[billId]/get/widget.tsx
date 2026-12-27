"use client";

import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { Button, type ButtonMouseEvent } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ExternalLink } from "next-vibe/ui/components/icons/ExternalLink";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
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

import { BillArchiveLink } from "@/finance/document-archive/widget";
import { refreshBillDocuments } from "@/finance/document-cache";
import { DocumentLineItems } from "@/finance/document-line-items";
import { evidenceCurrencies } from "@/finance/supplier-evidence/rules";
import { BillStatus } from "@/payment/enum";
import { VendorCreditStatusDB } from "@/payment/vendor-credit/enum";
import { scopedTranslation as vendorCreditCopy } from "@/payment/vendor-credit/i18n";

import { BillDuplicateEvidence } from "../../duplicate-evidence";
import { scopedTranslation as duplicateCopy } from "../../list/i18n";
import { scopedTranslation as billApprovalCopy } from "../approve/i18n";
import { scopedTranslation as payTranslation } from "../pay/i18n";
import type definition from "./definition";
import { ExistingBookingState } from "./enum";

const existingBookingMessage = {
  [ExistingBookingState.LINKED]: "widget.existingBooking.linked",
  [ExistingBookingState.ON_APPROVAL]: "widget.existingBooking.onApproval",
  [ExistingBookingState.CHOOSE]: "widget.existingBooking.choose",
} as const;

/** Wall-clock comparison kept outside render so components stay pure. */
function isInPast(date: Date | string | number): boolean {
  return new Date(date) < new Date();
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
  const { push: navigate, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { t: payT } = payTranslation.scopedT(locale);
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

  const handleAddLine = (e: ButtonMouseEvent): void => {
    e.stopPropagation();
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

  const title = data.billNumber
    ? `${t("widget.billNumber")} ${data.billNumber}`
    : t("widget.billNumber");
  const subtitle = new Intl.ListFormat(stableIntlLocale(locale), {
    style: "short",
    type: "unit",
  }).format(
    data.companyName
      ? [data.supplierName, data.companyName]
      : [data.supplierName],
  );

  const gross = (
    <Span className="text-xl font-semibold tabular-nums">
      {money(data.total)}
    </Span>
  );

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
            data.status === BillStatus.APPROVED
              ? () => handlePayBill()
              : undefined,
        }}
      />
      <AdminRecordDetail
        title={title}
        subtitle={subtitle}
        status={{
          status: getStatusLabel(data.status),
          variant: getStatusVariant(data.status),
        }}
        titleAccessory={
          isOverdue && (
            <Span className="text-sm font-medium text-destructive">
              {t("widget.overdue")}
            </Span>
          )
        }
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
        actions={
          isInteractive &&
          data.canManage && (
            <Div className="flex flex-wrap gap-2">
              {canAdvance &&
                (data.status === BillStatus.DRAFT ||
                  data.status === BillStatus.RECEIVED) && (
                  <Button type="button" size="sm" onClick={handleApproveBill}>
                    {t(
                      data.status === BillStatus.DRAFT
                        ? "widget.markReceived"
                        : "widget.approveBill",
                    )}
                  </Button>
                )}
              {data.status === BillStatus.APPROVED && (
                <Button type="button" size="sm" onClick={handlePayBill}>
                  {payT("post.widget.submit")}
                </Button>
              )}
              <BillArchiveLink companyId={data.companyId} billId={data.id} />
            </Div>
          )
        }
        facts={[
          {
            key: "gross",
            label: t("widget.grossTotal"),
            value: gross,
          },
          {
            key: "date",
            label: t("widget.billDate"),
            value: formatDate(data.billDate, locale, "PP"),
          },
          ...(data.dueDate
            ? [
                {
                  key: "due",
                  label: t("widget.dueDate"),
                  value: formatDate(data.dueDate, locale, "PP"),
                },
              ]
            : []),
          ...(data.openAmount !== null &&
          data.openAmount > 0 &&
          data.openAmount !== data.total
            ? [
                {
                  key: "open",
                  label: t("get.response.openAmount"),
                  value: money(data.openAmount),
                },
                {
                  key: "amountPaid",
                  label: t("get.response.amountPaid"),
                  value: money(data.amountPaid),
                },
              ]
            : []),
          ...(data.amountCredited > 0
            ? [
                {
                  key: "credited",
                  label: creditT("bill.credited"),
                  value: money(data.amountCredited),
                },
              ]
            : []),
          ...(data.paidAt
            ? [
                {
                  key: "paid",
                  label: t("widget.paidAt"),
                  value: formatDate(data.paidAt, locale, "PP"),
                },
              ]
            : []),
          ...(data.supplierVatNumber
            ? [
                {
                  key: "supplierVat",
                  label: t("get.response.supplierVatNumber"),
                  value: data.supplierVatNumber,
                },
              ]
            : []),
        ]}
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
        {(data.approvalJournal || data.settlementJournal) && (
          <Div className="flex min-w-0 flex-col gap-2 rounded-lg border px-3 py-2.5">
            <P className="text-sm font-semibold">
              {t("widget.accountingEvidence")}
            </P>
            <Div className="grid min-w-0 gap-2 sm:grid-cols-2">
              {[
                {
                  label: t("widget.approvalJournal"),
                  entry: data.approvalJournal,
                },
                {
                  label: t("widget.settlementJournal"),
                  entry: data.settlementJournal,
                },
              ].map(
                ({ label, entry }) =>
                  entry && (
                    <Div
                      key={entry.id}
                      className="flex min-w-0 flex-col items-start gap-0.5"
                    >
                      <Span className="text-sm text-muted-foreground">
                        {label}
                      </Span>
                      {isInteractive ? (
                        <Button
                          type="button"
                          variant="link"
                          className="h-auto min-h-11 max-w-full gap-1.5 whitespace-normal p-0 text-left tabular-nums"
                          aria-label={`${label} ${entry.number}`}
                          onClick={() => handleViewJournalEntry(entry.id)}
                        >
                          {entry.number}
                          <ExternalLink
                            className="size-3.5 shrink-0"
                            aria-hidden="true"
                          />
                        </Button>
                      ) : (
                        <Span className="text-sm tabular-nums">
                          {entry.number}
                        </Span>
                      )}
                    </Div>
                  ),
              )}
            </Div>
          </Div>
        )}
        {!!data.paymentJournals?.length && (
          <Div className="flex min-w-0 flex-col gap-2 rounded-lg border px-3 py-2.5">
            <P className="text-sm font-semibold">{t("widget.payments")}</P>
            <Div className="flex min-w-0 flex-col divide-y">
              {data.paymentJournals.map((entry) => (
                <Div
                  key={entry.id}
                  className="flex min-w-0 flex-wrap items-center justify-between gap-2 py-2 first:pt-0 last:pb-0"
                >
                  <Div className="flex min-w-0 flex-col gap-0.5">
                    {isInteractive ? (
                      <Button
                        type="button"
                        variant="link"
                        className="h-auto max-w-full gap-1.5 p-0 text-left tabular-nums"
                        onClick={() => handleViewJournalEntry(entry.id)}
                      >
                        {entry.number}
                        <ExternalLink
                          className="size-3.5 shrink-0"
                          aria-hidden="true"
                        />
                      </Button>
                    ) : (
                      <Span className="text-sm tabular-nums">
                        {entry.number}
                      </Span>
                    )}
                    <Span className="text-xs text-muted-foreground">
                      {formatDocDate(entry.date, locale)}
                      {entry.reversed
                        ? ` · ${t("widget.paymentReversed")}`
                        : ""}
                    </Span>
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
          </Div>
        )}
        {(data.creditNotes.length > 0 ||
          (isInteractive &&
            data.canManage &&
            (data.status === BillStatus.APPROVED ||
              data.status === BillStatus.PAID))) && (
          <Div className="flex min-w-0 flex-col gap-2 rounded-lg border px-3 py-2.5">
            <Div className="flex flex-wrap items-center justify-between gap-2">
              <P className="text-sm font-semibold">
                {creditT("bill.creditNotes")}
              </P>
              {isInteractive &&
                data.canManage &&
                (data.status === BillStatus.APPROVED ||
                  data.status === BillStatus.PAID) && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleCreateCreditNote}
                  >
                    {creditT("bill.createCreditNote")}
                  </Button>
                )}
            </Div>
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
                  {money(note.allocated)} / {money(note.total)}
                </Span>
              </Div>
            ))}
          </Div>
        )}
        {data.notes && (
          <P className="text-sm text-muted-foreground [overflow-wrap:anywhere]">
            {data.notes}
          </P>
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
        {isInteractive &&
          data.canManage &&
          ((!data.taxPending &&
            (data.status === BillStatus.DRAFT ||
              data.status === BillStatus.RECEIVED)) ||
            data.status === BillStatus.APPROVED ||
            (platformAdmin && data.bankSupplierDocument === "missing")) && (
            <Div className="flex flex-wrap gap-2">
              {canAdvance && data.canEditLines && (
                <Button type="button" variant="outline" onClick={handleAddLine}>
                  {t("widget.addLine")}
                </Button>
              )}

              {(data.status === BillStatus.DRAFT ||
                data.status === BillStatus.RECEIVED) && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleVoidBill}
                >
                  {t("widget.voidBill")}
                </Button>
              )}

              {data.status === BillStatus.APPROVED && data.canManage && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleApplyAdvance}
                >
                  {t("widget.applyAdvance")}
                </Button>
              )}

              {platformAdmin && data.bankSupplierDocument === "missing" && (
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleLinkSupplierDocument}
                >
                  {t("widget.linkBankDocument")}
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

        {/* Line items */}
        {data.lines.length > 0 && (
          <DocumentLineItems
            title={t("widget.lineItems")}
            lines={data.lines.map((line) => ({
              ...line,
              note:
                line.expectedVendorTierUnitPrice === undefined
                  ? undefined
                  : t("widget.vendorTierDifference", {
                      bill: `${formatQuantity(line.unitPrice, locale)} ${data.currency}`,
                      tier: `${formatQuantity(line.expectedVendorTierUnitPrice, locale)} ${data.currency}`,
                    }),
            }))}
            labels={{
              quantity: t("widget.qty"),
              unitPrice: t("widget.unitPrice"),
              tax: t("widget.tax"),
              total: t("widget.total"),
            }}
            money={money}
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

        {(data.lines.length > 0 || data.reverseCharge) && (
          <Div className="flex justify-end">
            <Div className="flex flex-col gap-1.5 w-full max-w-xs text-sm">
              {data.lines.length > 0 && data.subtotal !== null && (
                <>
                  <Div className="flex flex-wrap justify-between gap-2">
                    <Span className="text-muted-foreground">
                      {t("widget.subtotal")}
                    </Span>
                    <Span className="tabular-nums">{money(data.subtotal)}</Span>
                  </Div>
                  {data.taxAmount !== null && data.taxAmount > 0 && (
                    <Div className="flex flex-wrap justify-between gap-2">
                      <Span className="text-muted-foreground">
                        {t(
                          data.inputVatDeductible === false
                            ? "widget.taxIncludedCost"
                            : "widget.tax",
                        )}
                      </Span>
                      <Span className="tabular-nums">
                        {money(data.taxAmount)}
                      </Span>
                    </Div>
                  )}
                </>
              )}
              {data.reverseCharge && (
                <Div className="mt-2 flex flex-wrap justify-between gap-2 border-t pt-2">
                  <Div>
                    <P className="font-medium">{t("widget.reverseCharge")}</P>
                    <P className="text-xs text-muted-foreground">
                      {`${data.reverseCharge.eurBase === undefined ? money(data.reverseCharge.base) : formatMoney(data.reverseCharge.eurBase, "EUR", locale)} × ${formatPercent(data.reverseCharge.ratePercent / 100, locale)}`}
                    </P>
                  </Div>
                  <Span className="tabular-nums">
                    {data.reverseCharge.eurAmount === undefined
                      ? money(data.reverseCharge.amount)
                      : formatMoney(
                          data.reverseCharge.eurAmount,
                          "EUR",
                          locale,
                        )}
                  </Span>
                </Div>
              )}
            </Div>
          </Div>
        )}
      </AdminRecordDetail>
    </>
  );
}

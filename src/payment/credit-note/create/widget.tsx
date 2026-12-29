"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { canRetryRecordRead } from "next-vibe/unified-ui/_shared/admin-record-context";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import { useRelatedEntityNavigation } from "next-vibe/unified-ui/_shared/related-entities";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";
import { z } from "zod";

import { DocumentDraftLines } from "@/finance/document-draft-lines";
import { InvoiceStatus } from "@/payment/enum";
import deliverDefinition from "@/payment/invoice/[invoiceId]/deliver/definition";
import invoiceDefinition from "@/payment/invoice/[invoiceId]/get/definition";
import refundDefinition from "@/payment/invoice/[invoiceId]/refund/definition";
import { calculateInvoiceLine } from "@/payment/invoice/line/shared/amounts";
import { scopedTranslation as productsTranslation } from "@/products/i18n";
import {
  LINE_SETTLEMENT_V1,
  supportsLineCentSettlement,
} from "@/tax/line-settlement";

import { creditForCorrectedPrice, creditLinesForAmount } from "./amount-lines";
import type definition from "./definition";

/** Credit an amount, single lines, or the whole invoice. */
const CREDIT_MODES = ["amount", "items", "full"] as const;
type CreditMode = (typeof CREDIT_MODES)[number];

const selection = z.object({ id: z.uuid(), companyId: z.uuid().nullable() });

export function CreditNoteCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const inModal = navigation.current?.renderInModal === true;
  const [reviewing, setReviewing] = useState(false);
  const [sentNoteId, setSentNoteId] = useState<string>();
  const [mode, setMode] = useState<CreditMode>(() =>
    form.getValues("lineItems")?.length ? "items" : "amount",
  );
  const [asked, setAsked] = useState<number>();
  const openRelated = useRelatedEntityNavigation();
  const submitting = useWidgetIsSubmitting();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { t: lineT } = productsTranslation.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const selectedInvoiceId = form.watch("invoiceId");
  const note = data?.creditNote;
  const invoiceId = note?.invoiceId ?? selectedInvoiceId;
  const companyId = form.watch("companyId");
  const items = form.watch("lineItems");
  const correction = form.watch("correction");
  const verify = interactive && Boolean(invoiceId);
  const options = useMemo(
    () => ({
      read: {
        urlPathParams: { invoiceId: invoiceId ?? "" },
        queryOptions: {
          enabled: verify,
          staleTime: 0,
          refetchOnMount: "always" as const,
          disableLocalCache: true,
          queryKey: `credit-source:${invoiceId}`,
        },
      },
    }),
    [invoiceId, verify],
  );
  const read = useEndpoint(invoiceDefinition, options, logger, user).read;
  const invoice =
    read?.response?.success && read.response.data.id === invoiceId
      ? read.response.data
      : undefined;
  useEffect(() => {
    if (invoice?.companyId && !companyId) {
      form.setValue("companyId", invoice.companyId, { shouldValidate: true });
    }
  }, [companyId, form, invoice?.companyId]);
  // Once part of an invoice is credited, only single lines are left to credit.
  const partlyCredited =
    invoice?.remainingCredit !== undefined &&
    invoice.remainingCredit < Number(invoice.amount);
  // No lines means the whole invoice: only the chosen "full" may send that.
  useEffect(() => {
    if (
      interactive &&
      mode !== "full" &&
      !correction &&
      !note?.id &&
      items === undefined
    ) {
      form.setValue("lineItems", []);
    }
  }, [correction, form, interactive, items, mode, note?.id]);
  const money = (amount: number | string): string =>
    invoice ? formatMoney(amount, invoice.currency, locale) : "";
  const readPending = verify && (read?.isLoading || read?.isFetching);
  const readFailure =
    verify && read?.response?.success === false ? read.response : undefined;
  const fetchFailed = verify && !readPending && (readFailure || read?.error);
  const retryRead =
    !readFailure || canRetryRecordRead(readFailure.errorType.errorCode);
  const originalReference =
    invoice?.invoiceNumber ??
    (invoice?.invoiceSequenceNumber
      ? `INV-${invoice.invoiceSequenceNumber}`
      : undefined);
  const dismiss = !inModal && interactive && navigation.canGoBack && (
    <Button
      type="button"
      size="sm"
      variant="outline"
      disabled={submitting}
      onClick={() => navigation.pop()}
    >
      {t("post.widget.dismiss")}
    </Button>
  );
  const openDocument = (id: string): void => {
    openRelated(() => Promise.resolve(invoiceDefinition.GET), {
      urlPathParams: { invoiceId: id },
    });
  };
  if (note?.id) {
    const noteReference = note.invoiceNumber;
    const sent = sentNoteId === note.id;
    const sendNote = (): void => {
      navigation.push(deliverDefinition.POST, {
        urlPathParams: { invoiceId: note.id },
        renderInModal: true,
        data: { documentType: "credit_note", isResend: sent },
        onSuccessCallback: () => setSentNoteId(note.id),
      });
    };
    return (
      <WidgetShell layout="page">
        {inModal && (
          <WidgetHeader
            title={invoiceDefinition.GET.scopedTranslation
              .scopedT(locale)
              .t("widget.creditNote")}
            size="page"
            overrideTitle
          />
        )}
        <ResultBanner
          variant="success"
          title={t(sent ? "post.widget.sentNote" : "post.widget.issued")}
        >
          <Div className="flex min-w-0 flex-col items-start gap-3 text-foreground">
            <P className="text-2xl font-semibold tabular-nums">
              {formatMoney(note.amount, note.currency, locale)}
            </P>
            {!interactive && noteReference && (
              <P className="font-semibold">{noteReference}</P>
            )}
            <P>{note.reason}</P>
            {data?.originalAmountDue !== undefined && (
              <P className="font-semibold tabular-nums">
                {t("post.widget.openAfter", {
                  amount: formatMoney(
                    data.originalAmountDue,
                    note.currency,
                    locale,
                  ),
                })}
              </P>
            )}
            {interactive && (
              <Div className="flex flex-wrap gap-2">
                {!sent && (
                  <Button
                    type="button"
                    className="h-auto min-h-10 whitespace-normal text-start"
                    onClick={sendNote}
                  >
                    {t("post.widget.sendNote")}
                  </Button>
                )}
                {Boolean(data?.customerCredit) && (
                  <Button
                    type="button"
                    variant={sent ? "default" : "outline"}
                    className="h-auto min-h-10 whitespace-normal text-start"
                    onClick={() =>
                      openRelated(
                        () => Promise.resolve(refundDefinition.POST),
                        { urlPathParams: { invoiceId: note.invoiceId } },
                      )
                    }
                  >
                    {t("post.widget.settleCredit")}
                  </Button>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="h-auto min-h-10 whitespace-normal text-start"
                  onClick={() => openDocument(note.id)}
                >
                  {noteReference
                    ? t("post.widget.openNamedNote", {
                        reference: noteReference,
                      })
                    : t("post.widget.openNote")}
                </Button>
                <Button
                  type="button"
                  className="h-auto min-h-10 whitespace-normal text-start"
                  variant={
                    sent && !data?.customerCredit ? "default" : "outline"
                  }
                  onClick={() => openDocument(note.invoiceId)}
                >
                  {originalReference
                    ? t("post.widget.openNamedSource", {
                        reference: originalReference,
                      })
                    : t("post.widget.openSource")}
                </Button>
                {sent && (
                  <Button type="button" variant="ghost" onClick={sendNote}>
                    {t("post.widget.resendNote")}
                  </Button>
                )}
              </Div>
            )}
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }

  const switchMode = (next: CreditMode): void => {
    form.setValue("lineItems", next === "full" ? undefined : [], {
      shouldDirty: true,
    });
    setAsked(undefined);
    setReviewing(false);
    setMode(next);
  };
  const choose = (): void => {
    void import("@/payment/invoice/list/definition").then(
      ({ default: list }) => {
        navigation.push(list.GET, {
          renderInModal: true,
          data: { companyId: companyId || undefined, selection: "credit" },
          pickerCallback: (value) => {
            const row = selection.safeParse(value);
            if (row.success) {
              form.setValue("invoiceId", row.data.id, { shouldDirty: true });
              form.setValue("companyId", row.data.companyId ?? "", {
                shouldDirty: true,
              });
              switchMode("amount");
            }
          },
        });
        return undefined;
      },
    );
  };
  const remaining = invoice?.remainingCredit;
  const eligible =
    invoice &&
    invoice.companyId === companyId &&
    (invoice.canCreateCreditNote ||
      (correction &&
        invoice.canManage &&
        Number(invoice.amount) > 0 &&
        (invoice.status === InvoiceStatus.OPEN ||
          invoice.status === InvoiceStatus.PAID))) &&
    remaining !== undefined;
  const correctableLines =
    invoice?.lines.filter((line) => line.lineTotal > 0 && line.unitPrice > 0) ??
    [];
  const selectedLine = correctableLines.find(
    (line) => line.id === correction?.lineId,
  );
  const currentPrice =
    selectedLine?.correctedUnitPrice ?? selectedLine?.unitPrice;
  const requestedPrice = correction?.unitPrice;
  const increase =
    selectedLine &&
    currentPrice !== undefined &&
    requestedPrice !== undefined &&
    requestedPrice > currentPrice
      ? {
          description: selectedLine.description,
          quantity: selectedLine.quantity,
          unitPrice:
            Math.round((requestedPrice - currentPrice) * 10_000) / 10_000,
          taxRate: selectedLine.taxRate ?? 0,
        }
      : undefined;
  const supplementalAmount =
    increase && invoice
      ? calculateInvoiceLine(
          increase,
          supportsLineCentSettlement(invoice.currency)
            ? LINE_SETTLEMENT_V1
            : undefined,
        ).lineTotal
      : 0;
  const openSupplement = (): void => {
    if (!invoice?.companyId || !increase || supplementalAmount <= 0) {
      return;
    }
    const currency = CurrenciesArr.find((code) => code === invoice.currency);
    void import("@/payment/invoice/create/definition").then(
      ({ default: create }) => {
        navigation.push(create.POST, {
          renderInModal: true,
          data: {
            companyId: invoice.companyId ?? undefined,
            partnerId: invoice.partnerId ?? undefined,
            customerId: invoice.partnerId
              ? undefined
              : (invoice.customerId ?? undefined),
            currency,
            vatTreatment: invoice.vatTreatment,
            supplyDate: invoice.supplyDate,
            lineItems: [
              {
                ...increase,
                description: t("post.widget.supplementLine", {
                  item: increase.description,
                  reference: originalReference ?? "",
                }).slice(0, 500),
              },
            ],
          },
        });
        return undefined;
      },
    );
  };
  const difference =
    selectedLine && selectedLine.correctedUnitPrice === undefined
      ? creditForCorrectedPrice(
          selectedLine,
          correction?.unitPrice,
          invoice?.lineSettlement,
        )
      : undefined;
  const full = items === undefined;
  // Single lines are entered first and checked as a whole before they post.
  const editingItems =
    interactive && !correction && mode === "items" && !reviewing;
  const reviewingItems =
    interactive && !correction && mode === "items" && reviewing;
  const lineAmounts = (items ?? []).map(
    (line) =>
      calculateInvoiceLine(
        {
          ...line,
          unitPrice: Math.abs(line.unitPrice),
          taxRate: line.taxRate / 100,
        },
        invoice?.lineSettlement,
      ).lineTotal,
  );
  const credit = correction
    ? (difference?.lineTotal ?? 0)
    : full
      ? Number(invoice?.amount)
      : Math.round(
          lineAmounts.reduce(
            (sum, amount) => sum + Math.round(amount * 10000),
            0,
          ) / 100,
        ) / 100;
  const validAmount =
    Number.isFinite(credit) &&
    credit > 0 &&
    remaining !== undefined &&
    credit <= remaining &&
    Boolean(invoice?.canCreateCreditNote);
  const creditAmount = (value: number | undefined): void => {
    setAsked(value);
    form.setValue(
      "lineItems",
      invoice && value !== undefined && value > 0
        ? creditLinesForAmount(
            value,
            invoice,
            originalReference
              ? t("post.widget.amountLine", { reference: originalReference })
              : t("post.widget.creditTotal"),
          )
        : [],
      { shouldDirty: true },
    );
  };
  const appendOriginal = (
    original: (typeof invoiceDefinition.GET.types.ResponseOutput)["lines"][number],
  ): void => {
    form.setValue(
      "lineItems",
      [
        ...(items ?? []),
        {
          description: original.description,
          quantity: original.quantity,
          unitPrice: original.unitPrice,
          taxRate: Math.round((original.taxRate ?? 0) * 1000000) / 10000,
        },
      ],
      { shouldDirty: true },
    );
  };
  // Opened from an invoice, the note belongs to that invoice.
  const chooseButton = interactive && !(inModal && invoice) && (
    <Button type="button" size="sm" variant="outline" onClick={choose}>
      {t(invoice ? "post.widget.changeInvoice" : "post.widget.chooseInvoice")}
    </Button>
  );
  return (
    <AdminForm
      title={t(correction ? "post.widget.correctPrice" : "post.title")}
      about={
        invoice
          ? [
              originalReference
                ? t("post.widget.namedSource", { reference: originalReference })
                : t("post.widget.sourceInvoice"),
              invoice.customerName,
            ]
              .filter(Boolean)
              .join(" · ")
          : undefined
      }
      description={
        correction
          ? t("post.widget.correctionHint")
          : invoice
            ? undefined
            : t("post.description")
      }
      backButton={dismiss || undefined}
      primaryAction={
        !eligible ? null : increase ? (
          <Button
            type="button"
            className="h-auto min-h-11 whitespace-normal text-center"
            onClick={openSupplement}
            disabled={readPending || !(supplementalAmount > 0)}
          >
            {t("post.widget.prepareSupplement")}
          </Button>
        ) : editingItems ? (
          <Button
            type="button"
            disabled={!validAmount || readPending}
            onClick={() => setReviewing(true)}
          >
            {t("post.widget.reviewCredit")}
          </Button>
        ) : correction || (validAmount && !readPending) ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.issue" }}
            disabled={!validAmount || readPending}
          />
        ) : null
      }
      secondaryActions={
        eligible && reviewingItems ? (
          <Button
            type="button"
            variant="outline"
            disabled={submitting}
            onClick={() => setReviewing(false)}
          >
            {t("post.widget.backToItems")}
          </Button>
        ) : undefined
      }
    >
      {!correction && !reviewingItems && chooseButton && (
        <Div className="flex">{chooseButton}</Div>
      )}
      {readPending && <LoadingBlock />}
      {fetchFailed && (
        <ResultBanner variant="warning" title={t("post.widget.readFailed")}>
          {retryRead && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => void read?.refetch()}
            >
              {t("post.widget.retryRead")}
            </Button>
          )}
        </ResultBanner>
      )}
      {invoiceId && !eligible && !readPending && !fetchFailed && (
        <P>{t("post.widget.unavailable")}</P>
      )}
      {eligible && (
        <>
          {!correction && (
            <P className="font-medium">
              {t("post.widget.amountLabel", {
                label: t("post.widget.available"),
                amount: money(remaining),
              })}
            </P>
          )}
          {!correction && !reviewingItems && (
            <Div className="flex flex-wrap gap-2">
              {CREDIT_MODES.filter(
                (option) => option !== "full" || !partlyCredited,
              ).map((option) => (
                <Button
                  key={option}
                  type="button"
                  size="sm"
                  variant={mode === option ? "default" : "outline"}
                  aria-pressed={mode === option}
                  onClick={() => {
                    if (mode !== option) {
                      switchMode(option);
                    }
                  }}
                >
                  {t(`post.widget.modes.${option}`)}
                </Button>
              ))}
            </Div>
          )}
          {correction && (
            <>
              <Div className="flex flex-col gap-2">
                <P className="text-sm font-medium">
                  {t("post.widget.chooseLine")}
                </P>
                <Div className="flex flex-wrap gap-2">
                  {correctableLines.map((line) => (
                    <Button
                      key={line.id}
                      type="button"
                      size="sm"
                      variant={
                        selectedLine?.id === line.id ? "default" : "outline"
                      }
                      aria-pressed={selectedLine?.id === line.id}
                      className="h-auto min-h-9 max-w-full whitespace-normal text-start"
                      onClick={() =>
                        form.setValue(
                          "correction",
                          { lineId: line.id },
                          { shouldDirty: true },
                        )
                      }
                    >
                      {t("post.widget.amountLabel", {
                        label: line.description,
                        amount: money(
                          line.correctedUnitPrice ?? line.unitPrice,
                        ),
                      })}
                    </Button>
                  ))}
                </Div>
              </Div>
              {selectedLine && (
                <Div className="flex max-w-xs flex-col gap-2">
                  <Label htmlFor="corrected-unit-price">
                    {t("post.widget.newPrice")}
                  </Label>
                  <DecimalInput
                    key={selectedLine.id}
                    id="corrected-unit-price"
                    value={correction.unitPrice}
                    locale={locale}
                    presentation="money"
                    currency={invoice.currency}
                    suffix={invoice.currency}
                    disabled={submitting}
                    aria-invalid={
                      correction.unitPrice !== undefined &&
                      !difference &&
                      !increase
                    }
                    onChange={(unitPrice) =>
                      form.setValue("correction.unitPrice", unitPrice, {
                        shouldDirty: true,
                      })
                    }
                    onClear={() =>
                      form.setValue("correction.unitPrice", undefined, {
                        shouldDirty: true,
                      })
                    }
                  />
                  {increase ? (
                    <>
                      <P className="text-sm text-muted-foreground">
                        {t("post.widget.supplementHint", {
                          amount: money(supplementalAmount),
                        })}
                      </P>
                      <P className="text-sm font-semibold tabular-nums">
                        {t("post.widget.openAfterSupplement", {
                          amount: money(
                            (invoice.customerOpen ?? invoice.amountDue) +
                              supplementalAmount,
                          ),
                        })}
                      </P>
                    </>
                  ) : correction.unitPrice !== undefined && !difference ? (
                    <P className="text-sm text-destructive" role="alert">
                      {t(
                        selectedLine.correctedUnitPrice === undefined
                          ? "post.errors.invalidCorrection"
                          : "post.errors.alreadyCorrected",
                      )}
                    </P>
                  ) : null}
                </Div>
              )}
            </>
          )}
          {!correction && interactive && mode === "amount" && (
            <Div className="flex max-w-xs flex-col gap-2">
              <Label htmlFor="credit-amount">
                {t("post.widget.amountQuestion")}
              </Label>
              <DecimalInput
                id="credit-amount"
                value={asked}
                locale={locale}
                presentation="money"
                currency={invoice.currency}
                suffix={invoice.currency}
                disabled={submitting}
                aria-invalid={credit > remaining}
                onChange={(value) => creditAmount(value)}
                onClear={() => creditAmount(undefined)}
              />
              {credit > remaining ? (
                <P className="text-sm text-destructive" role="alert">
                  {t("post.widget.amountLimit", { amount: money(remaining) })}
                </P>
              ) : (
                <P className="text-sm text-muted-foreground">
                  {t("post.widget.amountHint")}
                </P>
              )}
            </Div>
          )}
          {editingItems && items && (
            <>
              {items.length > 0 && (
                <P className="text-sm text-muted-foreground">
                  {t("post.widget.itemsHint")}
                </P>
              )}
              <Div className="flex flex-wrap gap-2 empty:hidden">
                {invoice.lines
                  .filter(
                    (line) =>
                      line.lineTotal > 0 &&
                      !items.some(
                        (item) => item.description === line.description,
                      ),
                  )
                  .map((line) => (
                    <Button
                      key={line.id}
                      type="button"
                      size="sm"
                      variant="outline"
                      className="h-auto min-h-9 max-w-full whitespace-normal text-start"
                      onClick={() => appendOriginal(line)}
                    >
                      {t("post.widget.amountLabel", {
                        label: line.description,
                        amount: money(line.lineTotal),
                      })}
                    </Button>
                  ))}
              </Div>
              <DocumentDraftLines
                locale={locale}
                maxLines={100}
                framed={false}
                labels={{
                  title: t("post.widget.partial"),
                  description: lineT("documentLine.item"),
                  quantity: lineT("documentLine.quantity"),
                  unitPrice: lineT("documentLine.unitPrice"),
                  taxRate: lineT("documentLine.taxRate"),
                  total: lineT("documentLine.total"),
                  add: lineT("documentLine.add"),
                  remove: lineT("documentLine.remove"),
                  empty: t("post.widget.itemsHint"),
                }}
                rows={items.map((line, index) => ({
                  ...line,
                  id: String(index),
                  taxRate: line.taxRate / 100,
                  formattedTotal: Number.isFinite(lineAmounts[index])
                    ? money(lineAmounts[index])
                    : "",
                }))}
                onDescription={(index, value) =>
                  form.setValue(`lineItems.${index}.description`, value, {
                    shouldDirty: true,
                  })
                }
                onNumber={(index, key, value) =>
                  form.setValue(
                    `lineItems.${index}.${key}`,
                    key === "taxRate"
                      ? Math.round(value * 1_000_000) / 10_000
                      : value,
                    { shouldDirty: true },
                  )
                }
                onAdd={() =>
                  form.setValue(
                    "lineItems",
                    [
                      ...items,
                      {
                        description: "",
                        quantity: 1,
                        unitPrice: 0,
                        taxRate: 0,
                      },
                    ],
                    { shouldDirty: true },
                  )
                }
                onRemove={(index) =>
                  form.setValue("lineItems", items.toSpliced(index, 1), {
                    shouldDirty: true,
                  })
                }
              />
            </>
          )}
          {reviewingItems && (
            <Div className="flex flex-col gap-2 rounded-md border p-3">
              <H2 className="border-0 pb-0 text-base font-semibold">
                {t("post.widget.reviewStep")}
              </H2>
              {(items ?? []).map((line, index) => (
                <Div
                  key={`${line.description}-${index}`}
                  className="flex min-w-0 justify-between gap-2 text-sm"
                >
                  <Span className="min-w-0 break-words">
                    {line.description}
                  </Span>
                  <Span className="shrink-0 tabular-nums">
                    {Number.isFinite(lineAmounts[index])
                      ? money(lineAmounts[index])
                      : ""}
                  </Span>
                </Div>
              ))}
            </Div>
          )}
          {!correction && !editingItems && (
            <TextareaFieldWidget
              fieldName="reason"
              field={withValue(field.children.reason, undefined, null)}
            />
          )}
          {!increase && (
            <Div className="flex flex-col gap-1 border-t pt-3">
              <Div className="flex flex-wrap items-baseline justify-between gap-2">
                <Span className="text-sm text-muted-foreground">
                  {t("post.widget.creditTotal")}
                </Span>
                <Span className="text-2xl font-semibold tabular-nums">
                  {Number.isFinite(credit) ? money(credit) : ""}
                </Span>
              </Div>
              {validAmount && (
                <P className="text-sm text-muted-foreground">
                  {t("post.widget.remainsAfter", {
                    amount: money(remaining - credit),
                  })}
                </P>
              )}
              {correction && validAmount && (
                <P className="text-sm text-muted-foreground">
                  {t("post.widget.openAfter", {
                    amount: money(Math.max(0, invoice.amountDue - credit)),
                  })}
                </P>
              )}
            </Div>
          )}
          {credit > remaining && (
            <P className="text-sm text-destructive">
              {t("post.errors.creditLimit")}
            </P>
          )}
        </>
      )}
    </AdminForm>
  );
}

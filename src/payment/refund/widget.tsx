"use client";

import { CurrenciesArr } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  formatCurrency,
  formatDate,
} from "next-vibe/core/i18n/core/localization-utils";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "next-vibe/ui/components/alert-dialog";
import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetContext,
  useWidgetForm,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  useEndpoint,
  type UseEndpointOptions,
} from "next-vibe/unified-ui/hooks/use-endpoint";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { NavigateButtonWidget } from "next-vibe/unified-ui/widgets/interactive/navigate-button/widget";
import { type JSX, useId, useMemo, useRef, useState } from "react";
import { z } from "zod";

import { CheckoutMode, PaymentProvider, RefundStatus } from "../enum";
import { scopedTranslation as paymentTranslation } from "../i18n";
import { decimalToMinor } from "../money";
import processorDefinitions from "../processor/definition";
import { ProcessorView } from "../processor/enum";
import type definition from "./definition";

const transactionIdSchema = z.uuid();

interface RefundReview {
  confirmationId: string;
  currency: string;
  remainingMinor: number;
  amount: number | undefined;
  reason: string;
  cancelSubscription: boolean;
}

function RefundTransactionReview({
  transactionId,
  fields,
}: {
  transactionId: string;
  fields: typeof definition.POST.fields.children;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const { push } = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const lastConfirmed = useRef<RefundReview | null>(null);
  const onSubmit = useWidgetOnSubmit();
  const { isSubmitting } = useWidgetContext();
  const cancelSubscriptionId = useId();
  const [cancelSubscription, setCancelSubscription] = useState(false);
  const [review, setReview] = useState<RefundReview | null>(null);
  const confirmed = useRef(false);
  const options = useMemo<UseEndpointOptions<typeof processorDefinitions>>(
    () => ({
      read: {
        initialState: {
          view: ProcessorView.TRANSACTIONS,
          transactionId,
          userId: undefined,
          status: undefined,
          provider: undefined,
          kind: undefined,
          currency: undefined,
          from: undefined,
          to: undefined,
          processing: undefined,
          query: undefined,
          page: 1,
          limit: 1,
        },
        queryOptions: { staleTime: 0 },
      },
    }),
    [transactionId],
  );
  const { read } = useEndpoint(processorDefinitions, options, logger, user);
  const transaction = read?.data?.transactions.find(
    (row) => row.id === transactionId,
  );
  const isFetching = read?.isFetching ?? false;
  const canReview = Boolean(
    transaction?.refundEligible &&
    (transaction.provider !== PaymentProvider.WHOP ||
      transaction.refundQuote) &&
    onSubmit &&
    !isFetching &&
    !isSubmitting,
  );

  if (read?.response?.success === false) {
    return (
      <EmptyBlock
        title={t("widget.lookupFailed")}
        message={read.response.message}
        action={{
          label: t("widget.retryLookup"),
          onClick: () => {
            void read.refetch();
          },
        }}
      />
    );
  }

  if (!transaction) {
    return isFetching || read?.isLoading ? (
      <LoadingBlock size="sm" message={t("widget.lookupLoading")} />
    ) : (
      <EmptyBlock
        title={t("widget.transactionMissing")}
        message={t("widget.enterTransaction")}
        action={{
          label: t("widget.chooseTransaction"),
          onClick: () =>
            push(processorDefinitions.GET, {
              data: { view: ProcessorView.TRANSACTIONS },
            }),
        }}
      />
    );
  }

  const isWhop = transaction.provider === PaymentProvider.WHOP;
  const quote = transaction.refundQuote;
  const currency = quote?.currency ?? transaction.currency;
  const original = quote?.amount ?? transaction.amount;
  const remainingMinor =
    quote?.remainingMinor ??
    Math.max(
      0,
      (decimalToMinor(original) ?? 0) -
        (decimalToMinor(transaction.refundedAmount ?? 0) ?? 0),
    );
  const hasSubscription =
    isWhop && transaction.mode === CheckoutMode.SUBSCRIPTION;
  const formattedAmount = (value: number, code = currency): string =>
    new Intl.NumberFormat(stableIntlLocale(locale), {
      style: "currency",
      currency: code,
    }).format(value);

  const startReview = async (scope: "partial" | "remaining"): Promise<void> => {
    if (!canReview) {
      return;
    }
    const { amount, reason, transactionId: selectedId } = form.getValues();
    if (selectedId?.toLowerCase() !== transaction.id) {
      return;
    }
    if (!reason?.trim()) {
      form.setError(
        "reason",
        { message: t("widget.reasonRequired") },
        { shouldFocus: true },
      );
      return;
    }
    if (scope === "partial") {
      const parsed = Number(amount);
      if (!decimalToMinor(parsed)) {
        form.setError(
          "amount",
          { message: t("widget.validPartialAmount") },
          { shouldFocus: true },
        );
        return;
      }
      if (parsed > remainingMinor / 100) {
        form.setError(
          "amount",
          { message: t("widget.amountExceedsCharge") },
          { shouldFocus: true },
        );
        return;
      }
    } else {
      form.setValue("amount", undefined, { shouldDirty: true });
    }
    form.setValue("reason", reason.trim(), { shouldDirty: true });
    if (!(await form.trigger())) {
      return;
    }
    const request = {
      amount: scope === "partial" ? Number(amount) : undefined,
      reason: reason.trim(),
      cancelSubscription: hasSubscription && cancelSubscription,
      currency,
      remainingMinor,
    };
    const previous = lastConfirmed.current;
    const sameRequest =
      previous?.amount === request.amount &&
      previous?.reason === request.reason &&
      previous?.cancelSubscription === request.cancelSubscription &&
      previous?.currency === request.currency &&
      previous?.remainingMinor === request.remainingMinor;
    confirmed.current = false;
    setReview({
      ...request,
      confirmationId: sameRequest
        ? previous.confirmationId
        : crypto.randomUUID(),
    });
  };

  const submitReview = (): void => {
    const current = form.getValues();
    if (
      !review ||
      !canReview ||
      confirmed.current ||
      current.transactionId?.toLowerCase() !== transaction.id ||
      current.amount !== review.amount ||
      current.reason !== review.reason
    ) {
      return;
    }
    confirmed.current = true;
    setReview(null);
    lastConfirmed.current = review;
    form.setValue("confirmationId", review.confirmationId);
    form.setValue(
      "expectedRemainingMinor",
      isWhop ? review.remainingMinor : undefined,
    );
    form.setValue("expectedCurrency", isWhop ? review.currency : undefined);
    form.setValue("cancelSubscription", review.cancelSubscription);
    onSubmit?.();
  };

  return (
    <>
      <SectionGroup title={t("widget.transactionDetails")}>
        <DetailGrid>
          <DetailField
            label={t("widget.customerEmail")}
            value={transaction.userEmail}
          />
          <DetailField
            label={t("widget.transactionDate")}
            value={formatDate(transaction.createdAt, locale, "PP p")}
          />
          <DetailField
            label={t("widget.originalAmount")}
            value={formattedAmount(original)}
          />
          <DetailField
            label={t("post.response.refund.currency")}
            value={currency}
          />
        </DetailGrid>
      </SectionGroup>
      {transaction.refundEligible && (!isWhop || quote) ? (
        <>
          {quote?.allowsPartial !== false && (
            <>
              <NumberFieldWidget
                fieldName="amount"
                field={fields.amount}
                presentation="money"
              />
              <Span className="text-sm text-muted-foreground">
                {t("widget.amountHelp", { currency })}
              </Span>
            </>
          )}
          {quote?.allowsPartial === false && (
            <Span className="text-sm text-muted-foreground">
              {t("widget.fullOnly")}
            </Span>
          )}
          {hasSubscription && (
            <Div className="flex items-center gap-2">
              <Checkbox
                id={cancelSubscriptionId}
                checked={cancelSubscription}
                onCheckedChange={(checked) => setCancelSubscription(checked)}
              />
              <Label htmlFor={cancelSubscriptionId}>
                {t("widget.endSubscription")}
              </Label>
            </Div>
          )}
          <TextareaFieldWidget fieldName="reason" field={fields.reason} />
          <Div className="flex flex-wrap gap-2">
            {quote?.allowsPartial !== false && (
              <Button
                type="button"
                variant="outline"
                disabled={!canReview}
                onClick={() => void startReview("partial")}
              >
                {t("widget.review")}
              </Button>
            )}
            <Button
              type="button"
              variant="outline"
              disabled={!canReview}
              onClick={() => void startReview("remaining")}
            >
              {t("widget.reviewRemaining")}
            </Button>
          </Div>
          <AlertDialog
            open={review !== null}
            onOpenChange={(open) => {
              if (!open) {
                setReview(null);
              }
            }}
          >
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>{t("widget.confirmTitle")}</AlertDialogTitle>
                <AlertDialogDescription>
                  {t("widget.confirmDescription", {
                    email: transaction.userEmail,
                  })}{" "}
                  {t("widget.confirmAmount", {
                    amount: formattedAmount(
                      review?.amount ??
                        (review?.remainingMinor ?? remainingMinor) / 100,
                      review?.currency,
                    ),
                    currency: review?.currency ?? currency,
                  })}{" "}
                  {t("widget.credits")}{" "}
                  {quote && quote.processingFee !== null
                    ? t("widget.feeAmount", {
                        amount: formattedAmount(
                          quote.processingFee,
                          quote.feeCurrency,
                        ),
                      })
                    : t("widget.fee")}{" "}
                  {hasSubscription &&
                    t(
                      review?.cancelSubscription
                        ? "widget.subscriptionEnds"
                        : "widget.subscriptionStays",
                    )}
                </AlertDialogDescription>
                {review && (
                  <DetailField
                    label={t("form.fields.reason.label")}
                    value={review.reason}
                  />
                )}
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel onClick={() => setReview(null)}>
                  {t("widget.cancel")}
                </AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={!canReview}
                  onClick={submitReview}
                >
                  {t("widget.confirm")}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </>
      ) : (
        <Span className="text-sm text-muted-foreground">
          {t(
            transaction.provider === PaymentProvider.NOWPAYMENTS
              ? "widget.cryptoManual"
              : isWhop && transaction.refundEligible
                ? "widget.whopUnavailable"
                : "post.errors.validation.ineligible",
          )}
        </Span>
      )}
    </>
  );
}

export function PaymentRefundWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const value = useWidgetValue<typeof definition.POST>();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const form = useWidgetForm<typeof definition.POST>();
  const transactionId = transactionIdSchema
    .safeParse(form.watch("transactionId"))
    .data?.toLowerCase();
  const refund = value?.refund;
  const currency = CurrenciesArr.find((code) => code === refund?.currency);
  const { t: tPayment } = paymentTranslation.scopedT(locale);
  const statusKey = Object.values(RefundStatus).find(
    (key) => key === refund?.status || key.endsWith(`.${refund?.status}`),
  );

  return (
    <WidgetShell layout="page" className="mx-auto max-w-3xl">
      <WidgetHeader
        size="page"
        title={t("widget.title")}
        backButton={
          !responseOnly && <NavigateButtonWidget field={children.backButton} />
        }
      />
      <FormAlertWidget field={{}} />
      {refund ? (
        <SectionGroup
          title={t("post.response.refund.title")}
          subtitle={
            refund.providerRefundId ||
            statusKey === RefundStatus.SUCCEEDED ||
            !refund.stripeRefundId
              ? (value?.message ?? undefined)
              : undefined
          }
        >
          <DetailGrid>
            <DetailField
              label={t(
                refund.stripeRefundId
                  ? "post.response.refund.stripeRefundId"
                  : "post.response.refund.id",
              )}
              value={
                refund.stripeRefundId ?? refund.providerRefundId ?? refund.id
              }
              mono
            />
            <DetailField
              label={t("post.response.refund.amount")}
              value={
                currency
                  ? formatCurrency(refund.amount, currency, locale)
                  : `${refund.amount.toLocaleString(stableIntlLocale(locale))} ${refund.currency}`
              }
            />
            <DetailField
              label={t("post.response.refund.status")}
              value={
                refund.status === "unclear"
                  ? t("widget.whopUnclearStatus")
                  : statusKey
                    ? tPayment(statusKey)
                    : refund.status
              }
            />
            <DetailField
              label={t("post.response.refund.reason")}
              value={refund.reason}
            />
            <DetailField
              label={t("post.response.refund.createdAt")}
              value={formatDate(refund.createdAt, locale, "PP p")}
            />
          </DetailGrid>
        </SectionGroup>
      ) : (
        !responseOnly && (
          <>
            {transactionId ? (
              <RefundTransactionReview
                key={transactionId}
                transactionId={transactionId}
                fields={children}
              />
            ) : (
              <EmptyBlock
                title={t("widget.chooseTransaction")}
                message={t("widget.enterTransaction")}
                action={{
                  label: t("widget.chooseTransaction"),
                  onClick: () =>
                    push(processorDefinitions.GET, {
                      data: { view: ProcessorView.TRANSACTIONS },
                    }),
                }}
              />
            )}
          </>
        )
      )}
    </WidgetShell>
  );
}

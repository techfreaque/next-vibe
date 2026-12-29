"use client";

import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  formatCurrency,
  formatTimestamp,
} from "next-vibe/core/i18n/core/localization-utils";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponse,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useDirectoryHistory } from "next-vibe/unified-ui/hooks/use-directory-history";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { ApiVerificationStatus } from "@/api-keys/unlock/enum";
import { scopedTranslation as apiUnlockTranslation } from "@/api-keys/unlock/i18n";
import { DisputeStatus } from "@/payment/enum";
import { scopedTranslation as paymentTranslation } from "@/payment/i18n";
import { SegmentGroup } from "@/payment/processor/list-controls";
import { scopedTranslation as accountTranslation } from "@/users/view/i18n";

import { RefundAppealStatus } from "../appeal/enum";
import { scopedTranslation as appealTranslation } from "../appeal/i18n";
import { scopedTranslation as cardBlockTranslation } from "../card-block/i18n";
import { PaymentRiskLevel } from "../enum";
import { HoldOutcome } from "../hold-review/enum";
import { scopedTranslation as holdReviewTranslation } from "../hold-review/i18n";
import { scopedTranslation as riskTranslation } from "../i18n";
import { scopedTranslation as idCheckTranslation } from "../id-check/i18n";
import { scopedTranslation as protectiveRefundTranslation } from "../protective-refund/i18n";
import { describePaymentAttemptActivity } from "../signals";
import { PAYMENT_RISK_OVERSIGHT_ALIAS } from "./constants";
import type definition from "./definition";
import {
  OversightView,
  OversightViewDB,
  type OversightViewValue,
} from "./enum";

export function PaymentRiskOversightWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const saveDirectoryHistory = useDirectoryHistory(
    PAYMENT_RISK_OVERSIGHT_ALIAS,
    form.getValues,
  );
  const response = useWidgetResponse();
  const navigation = useWidgetNavigation();
  const onSubmit = useWidgetOnSubmit();
  const read = useWidgetEndpointMutations()?.read;
  const widgetInteractive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const platform = useWidgetPlatform();
  const textMode = isCliPlatform(platform) || platform === Platform.MCP;
  const interactive = widgetInteractive && !responseOnly;
  const selectedView = form?.watch("view") ?? OversightView.PAYMENTS;
  const view = data?.resultView ?? selectedView;
  const busy = read?.isFetching ?? false;
  const canBrowse = interactive && Boolean(onSubmit);
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const { t: riskT } = riskTranslation.scopedT(locale);
  const { t: holdT } = holdReviewTranslation.scopedT(locale);
  const { t: idAppealT } = apiUnlockTranslation.scopedT(locale);
  const { t: refundAppealT } = appealTranslation.scopedT(locale);
  const { t: idCheckT } = idCheckTranslation.scopedT(locale);
  const { t: cardBlockT } = cardBlockTranslation.scopedT(locale);
  const { t: protectiveRefundT } = protectiveRefundTranslation.scopedT(locale);
  const intlLocale = toIntlLocale(locale);
  const number = new Intl.NumberFormat(intlLocale);
  const seconds = new Intl.NumberFormat(intlLocale, {
    style: "unit",
    unit: "second",
    maximumFractionDigits: 2,
  });
  const points = new Intl.NumberFormat(intlLocale, {
    signDisplay: "exceptZero",
  });

  const showPage = (page: number): void => {
    form.setValue("page", page, { shouldDirty: true });
    onSubmit?.();
  };
  const selectView = (next: typeof OversightViewValue | undefined): void => {
    if (next && next !== selectedView) {
      form.setValue("view", next, { shouldDirty: true });
      showPage(1);
    }
  };
  const openIdQueue = async (): Promise<void> => {
    const { default: review } =
      await import("@/api-keys/unlock/review/definition");
    navigation.push(review.GET);
  };
  const openManualIdCheck = async (): Promise<void> => {
    const { default: hold } = await import("../id-check/definition");
    navigation.push(hold.POST);
  };
  const openCardBlock = async (): Promise<void> => {
    const { default: block } = await import("../card-block/definition");
    navigation.push(block.POST);
  };
  const openProtectiveRefund = async (paymentId?: string): Promise<void> => {
    const { default: refund } = await import("../protective-refund/definition");
    navigation.push(refund.POST, {
      ...(paymentId && { data: { paymentIds: paymentId } }),
    });
  };
  const openRefundedByHand = async (
    paymentId: string,
    amount: number,
  ): Promise<void> => {
    const { default: byHand } =
      await import("../protective-refund/by-hand/definition");
    navigation.push(byHand.POST, { data: { paymentId, amount } });
  };
  const openIdDecision = async (id: string): Promise<void> => {
    const { default: review } =
      await import("@/api-keys/unlock/review/definition");
    navigation.push(review.POST, {
      data: { verificationId: id },
      popNavigationOnSuccess: 1,
      onSuccessCallback: () => {
        void read?.refetch();
      },
    });
  };
  const openRefundReview = async (
    paymentTransactionId: string,
  ): Promise<void> => {
    const { default: review } = await import("../appeal/review/definition");
    navigation.push(review.GET, { data: { paymentTransactionId } });
  };

  const { t: accountT } = accountTranslation.scopedT(locale);
  const openCustomerBilling = async (userId: string): Promise<void> => {
    const { default: account } = await import("@/users/view/definition");
    saveDirectoryHistory();
    navigation.push(account.GET, { data: { userId, tab: "billing" } });
  };
  const payments = data?.payments ?? [];
  const disputes = data?.disputes ?? [];
  const idAppeals = data?.idAppeals ?? [];
  const refundAppeals = data?.refundAppeals ?? [];
  const cryptoRefunds = data?.cryptoRefunds ?? [];
  const empty =
    data &&
    payments.length +
      disputes.length +
      idAppeals.length +
      refundAppeals.length +
      cryptoRefunds.length ===
      0;
  return (
    <WidgetShell className="gap-4">
      <WidgetHeader
        size="page"
        title={t("title")}
        actions={
          interactive && (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void openManualIdCheck()}
              >
                {idCheckT("title")}
              </Button>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => void openCardBlock()}
              >
                {cardBlockT("title")}
              </Button>
              {view === OversightView.PAYMENTS && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void openProtectiveRefund()}
                >
                  {protectiveRefundT("title")}
                </Button>
              )}
              {view === OversightView.ID_APPEALS && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => void openIdQueue()}
                >
                  {t("idQueue")}
                </Button>
              )}
            </Div>
          )
        }
      />
      {canBrowse && (
        <SegmentGroup
          label={t("listing")}
          value={selectedView}
          options={OversightViewDB.map((value) => ({ value, label: t(value) }))}
          onSelect={selectView}
          disabled={busy}
          wrap
        />
      )}
      {canBrowse && selectedView === OversightView.DISPUTES && (
        <Div className="flex flex-wrap items-end gap-2">
          <Div className="min-w-52 flex-1">
            <TextFieldWidget fieldName="search" field={field.children.search} />
          </Div>
          <Button type="button" disabled={busy} onClick={() => showPage(1)}>
            {t("searchAction")}
          </Button>
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {!data && response?.success !== false && <LoadingBlock />}
      {data?.holdTiming && (
        <SectionGroup title={t("holdTiming")}>
          <DetailGrid>
            <DetailField
              label={t("holdMedian")}
              value={seconds.format(data.holdTiming.medianMs / 1000)}
            />
            <DetailField
              label={t("holdSlowest")}
              value={seconds.format(data.holdTiming.slowestMs / 1000)}
            />
          </DetailGrid>
        </SectionGroup>
      )}
      {empty && <EmptyBlock title={t("empty")} />}
      {payments.map((payment) => {
        const scoreLabel = t("score", { score: number.format(payment.score) });
        return (
          <SectionGroup
            key={payment.paymentTransactionId}
            title={`${paymentT(payment.provider)} · ${formatCurrency(payment.amount, payment.currency, locale)}`}
            subtitle={
              textMode ? (
                [
                  riskT(payment.level),
                  riskT(payment.action),
                  scoreLabel,
                  ...(payment.hold
                    ? [`${holdT("hold")}: ${holdT(payment.hold.outcome)}`]
                    : []),
                ].join(" · ")
              ) : (
                <Div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    status={payment.level}
                    label={riskT(payment.level)}
                    variant={
                      payment.level === PaymentRiskLevel.CLEAR
                        ? "danger"
                        : payment.level === PaymentRiskLevel.HIGH_UNCLEAR
                          ? "warning"
                          : "muted"
                    }
                  />
                  <StatusPill
                    status={payment.action}
                    label={riskT(payment.action)}
                    variant="info"
                  />
                  <StatusPill
                    status={payment.level}
                    label={scoreLabel}
                    variant="muted"
                  />
                  {payment.hold && (
                    <StatusPill
                      status={payment.hold.outcome}
                      label={`${holdT("hold")}: ${holdT(payment.hold.outcome)}`}
                      variant={
                        payment.hold.outcome === HoldOutcome.VOIDED
                          ? "danger"
                          : payment.hold.outcome === HoldOutcome.CAPTURED
                            ? "info"
                            : "warning"
                      }
                    />
                  )}
                </Div>
              )
            }
            collapsible={interactive}
            defaultOpen={!interactive}
          >
            <DetailGrid>
              <DetailField
                label={t("payment")}
                value={payment.paymentTransactionId}
                mono
              />
              <DetailField
                label={t("assessedAt")}
                value={formatTimestamp(payment.assessedAt, locale)}
              />
              {payment.hold && (
                <DetailField
                  label={holdT("hold")}
                  value={[
                    holdT(payment.hold.decision),
                    holdT(payment.hold.reason),
                    formatTimestamp(payment.hold.decidedAt, locale),
                    ...(typeof payment.hold.decisionMs !== "number"
                      ? []
                      : [seconds.format(payment.hold.decisionMs / 1000)]),
                  ].join(" · ")}
                />
              )}
            </DetailGrid>
            {interactive && (
              <Div className="mt-3 flex">
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    void openProtectiveRefund(payment.paymentTransactionId)
                  }
                >
                  {protectiveRefundT("title")}
                </Button>
              </Div>
            )}
            {(payment.signals ?? []).length === 0 ? (
              <EmptyBlock title={t("noSignals")} />
            ) : (
              <Div className="mt-3 flex flex-col divide-y divide-border">
                {(payment.signals ?? []).map((signal) => (
                  <Div key={signal.code} className="min-w-0 py-2">
                    <ListItem
                      title={signal.label}
                      subtitle={t("points", {
                        points: points.format(signal.points),
                      })}
                    />
                    {(signal.evidence ?? []).length > 0 && (
                      <DetailGrid columns={3} className="px-3 pb-2">
                        {(signal.evidence ?? []).map((entry) => (
                          <DetailField
                            key={entry.key}
                            label={entry.label}
                            value={entry.displayValue}
                          />
                        ))}
                      </DetailGrid>
                    )}
                  </Div>
                ))}
              </Div>
            )}
            {describePaymentAttemptActivity(
              payment.attemptActivity,
              locale,
            ).map(({ title, fields }) => (
              <SectionGroup key={title} title={title} className="mt-3">
                <DetailGrid columns={3}>
                  {fields.map(({ label, value }) => (
                    <DetailField key={label} label={label} value={value} />
                  ))}
                </DetailGrid>
              </SectionGroup>
            ))}
          </SectionGroup>
        );
      })}
      {disputes.map((dispute) => {
        const customer = dispute.customer;
        const provider = paymentT(dispute.provider);
        const statusLabel = dispute.status
          ? paymentT(dispute.status)
          : t("unknownStatus");
        const verifiedLabel = dispute.chargebackVerified
          ? t("verifiedChargeback")
          : null;
        const amount =
          dispute.amount !== null && dispute.currency
            ? new Intl.NumberFormat(intlLocale, {
                style: "currency",
                currency: dispute.currency,
              }).format(dispute.amount)
            : null;
        return (
          <SectionGroup
            key={dispute.id}
            title={amount ? `${provider} · ${amount}` : provider}
            subtitle={
              textMode ? (
                [statusLabel, verifiedLabel].filter(Boolean).join(" · ")
              ) : (
                <Div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    status={dispute.status ?? "unknown"}
                    label={statusLabel}
                    variant={
                      dispute.status === DisputeStatus.LOST
                        ? "danger"
                        : dispute.status === DisputeStatus.WON
                          ? "success"
                          : "muted"
                    }
                  />
                  {verifiedLabel && (
                    <StatusPill
                      status="verified"
                      label={verifiedLabel}
                      variant="info"
                    />
                  )}
                </Div>
              )
            }
          >
            <DetailGrid columns={3}>
              <DetailField
                label={t("payment")}
                value={dispute.paymentTransactionId ?? t("unlinked")}
                mono={Boolean(dispute.paymentTransactionId)}
              />
              {customer && (
                <DetailField
                  label={accountT("sections.profile")}
                  value={customer.name}
                />
              )}
              <DetailField
                label={t("updatedAt")}
                value={formatTimestamp(dispute.updatedAt, locale)}
              />
              {dispute.evidenceDueBy && (
                <DetailField
                  label={t("evidenceDueBy")}
                  value={formatTimestamp(dispute.evidenceDueBy, locale)}
                />
              )}
            </DetailGrid>
            {interactive && !textMode && customer && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="self-start"
                onClick={() => void openCustomerBilling(customer.id)}
              >
                {accountT("connections.viewNamedUser", { name: customer.name })}
              </Button>
            )}
          </SectionGroup>
        );
      })}
      {idAppeals.map((appeal) => (
        <SectionGroup
          key={appeal.id}
          title={idAppealT(appeal.status)}
          subtitle={formatTimestamp(appeal.submittedAt, locale)}
        >
          <DetailGrid>
            <DetailField
              label={t("account")}
              value={appeal.userId ?? appeal.deletedUserRef ?? ""}
              mono
            />
            <DetailField label={t("appeal")} value={appeal.id} mono />
            {appeal.decidedAt && (
              <DetailField
                label={t("decidedAt")}
                value={formatTimestamp(appeal.decidedAt, locale)}
              />
            )}
          </DetailGrid>
          {interactive && appeal.status === ApiVerificationStatus.PENDING && (
            <Button
              className="mt-3 self-start"
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void openIdDecision(appeal.id)}
            >
              {t("recordDecision")}
            </Button>
          )}
        </SectionGroup>
      ))}
      {refundAppeals.map((appeal) => (
        <SectionGroup
          key={appeal.id}
          title={refundAppealT(appeal.status)}
          subtitle={formatTimestamp(appeal.submittedAt, locale)}
        >
          <DetailGrid>
            <DetailField
              label={t("account")}
              value={appeal.userId ?? appeal.deletedUserRef ?? ""}
              mono
            />
            <DetailField
              label={t("payment")}
              value={appeal.paymentTransactionId}
              mono
            />
            {appeal.decidedAt && (
              <DetailField
                label={t("decidedAt")}
                value={formatTimestamp(appeal.decidedAt, locale)}
              />
            )}
          </DetailGrid>
          {interactive && (
            <Button
              className="mt-3 self-start"
              type="button"
              variant="outline"
              size="sm"
              onClick={() => void openRefundReview(appeal.paymentTransactionId)}
            >
              {t(
                appeal.status === RefundAppealStatus.PENDING
                  ? "reviewAppeal"
                  : "viewAppeal",
              )}
            </Button>
          )}
        </SectionGroup>
      ))}
      {cryptoRefunds.map((refund) => (
        <SectionGroup
          key={refund.paymentTransactionId}
          title={formatCurrency(refund.amount, refund.currency, locale)}
          subtitle={formatTimestamp(refund.openedAt, locale)}
        >
          <DetailGrid>
            <DetailField
              label={t("account")}
              value={refund.userId ?? ""}
              mono
            />
            <DetailField
              label={t("payment")}
              value={refund.paymentTransactionId}
              mono
            />
          </DetailGrid>
          {interactive && (
            <Button
              className="mt-3 self-start"
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                void openRefundedByHand(
                  refund.paymentTransactionId,
                  refund.amount,
                )
              }
            >
              {protectiveRefundT("byHand.title")}
            </Button>
          )}
        </SectionGroup>
      ))}
      {canBrowse && data && (data.currentPage > 1 || data.hasMore) && (
        <Div className="flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy || data.currentPage === 1}
            onClick={() => showPage(data.currentPage - 1)}
          >
            {t("previous")}
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={busy || !data.hasMore}
            onClick={() => showPage(data.currentPage + 1)}
          >
            {t("next")}
          </Button>
        </Div>
      )}
    </WidgetShell>
  );
}

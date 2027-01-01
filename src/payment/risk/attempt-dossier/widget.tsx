"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { formatCurrency } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { ExternalLink } from "next-vibe/ui/components/link";
import { RecordTable } from "next-vibe/ui/components/record-table";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { UuidFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/uuid-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import type { JSX } from "react";

import { formatIpNetwork } from "@/leads/geo/asn/network-type";
import { scopedTranslation as geoTranslation } from "@/leads/geo/i18n";

import { PaymentProvider } from "../../enum";
import { scopedTranslation as paymentTranslation } from "../../i18n";
import { scopedTranslation as holdTranslation } from "../hold-review/i18n";
import { scopedTranslation as riskTranslation } from "../i18n";
import type definition from "./definition";
import type { AttemptReport } from "./evidence";
import type { DossierT } from "./i18n";
import {
  attemptCells,
  attemptColumnLabel,
  attemptColumns,
  linkLabel,
  reportReason,
} from "./report";

function AttemptTable({
  report,
  locale,
  t,
}: {
  report: AttemptReport;
  locale: CountryLanguage;
  t: DossierT;
}): JSX.Element {
  const rows = report.attempts.map((attempt) => ({
    id: attempt.id,
    cells: attemptCells(attempt, locale),
  }));
  return (
    <SectionGroup title={t("providerAttempts")}>
      <P className="mb-3 text-sm font-medium">{reportReason(report, t)}</P>
      <RecordTable
        label={t("providerAttempts")}
        empty={{ title: t("noAttempts") }}
        columns={attemptColumns.map((id) => ({
          id,
          label: attemptColumnLabel(id, t),
          numeric: id === "amount",
        }))}
        rows={rows.map(({ id, cells }) => ({
          id,
          cells: Object.fromEntries(
            attemptColumns.map((column) => [
              column,
              <Span
                key={column}
                className="whitespace-pre-line [overflow-wrap:normal]"
              >
                {cells[column]}
              </Span>,
            ]),
          ),
        }))}
        compact={
          <Div className="flex flex-col divide-y rounded-lg border bg-card">
            {rows.map(({ id, cells }) => (
              <Div key={id} className="flex flex-col gap-1 p-3 text-sm">
                {attemptColumns.map((column) => (
                  <Div key={column} className="flex flex-row gap-3">
                    <Span className="w-28 shrink-0 text-muted-foreground">
                      {attemptColumnLabel(column, t)}
                    </Span>
                    <Span className="min-w-0 whitespace-pre-line">
                      {cells[column]}
                    </Span>
                  </Div>
                ))}
              </Div>
            ))}
          </Div>
        }
      />
    </SectionGroup>
  );
}

export function PaymentAttemptDossierWidget({
  field,
}: {
  field: typeof definition.GET.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const busy = useWidgetEndpointMutations()?.read?.isFetching ?? false;
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const { t: paymentT } = paymentTranslation.scopedT(locale);
  const { t: geoT } = geoTranslation.scopedT(locale);
  const { t: holdT } = holdTranslation.scopedT(locale);
  const { t: riskT } = riskTranslation.scopedT(locale);
  const missing = t("missing");
  const dateTime = new Intl.DateTimeFormat(toIntlLocale(locale), {
    dateStyle: "medium",
    timeStyle: "short",
  });
  const showPage = (page: number): void => {
    form.setValue("page", page);
    onSubmit?.();
  };

  return (
    <WidgetShell>
      <WidgetHeader title={t("title")} subtitle={t("description")} />
      <FormAlertWidget field={{}} />
      {interactive && (
        <Div className="flex flex-col gap-2">
          <UuidFieldWidget fieldName="userId" field={field.children.userId} />
          <Button type="button" disabled={busy} onClick={() => showPage(1)}>
            {t("search")}
          </Button>
        </Div>
      )}
      {data && (
        <>
          {data.report && (
            <AttemptTable report={data.report} locale={locale} t={t} />
          )}
          <DetailGrid>
            <DetailField label={t("userId")} value={data.targetUserId} mono />
            {data.accountDeleted && (
              <DetailField label={t("account")} value={t("accountDeleted")} />
            )}
            {data.signupNetwork && (
              <DetailField
                label={geoT("network.signup")}
                value={formatIpNetwork(
                  data.signupNetwork,
                  geoT(`network.${data.signupNetwork.kind}`),
                )}
              />
            )}
            <DetailField label={t("page")} value={String(data.currentPage)} />
            <DetailField
              label={t("block")}
              value={
                data.block
                  ? t(data.block.blocked ? "blocked" : "unblocked")
                  : t("noBlock")
              }
            />
            {data.block && (
              <>
                <DetailField
                  label={t("reason")}
                  value={data.block.reason ?? missing}
                  mono
                />
                <DetailField
                  label={t("recordedAt")}
                  value={dateTime.format(new Date(data.block.decidedAt))}
                />
              </>
            )}
            <DetailField
              label={t("related")}
              value={
                (data.report
                  ? data.report.links.map(
                      (link) => `${link.userId} (${linkLabel(link, t)})`,
                    )
                  : (data.relatedUserIds ?? [])
                ).join(", ") || t("noneRelated")
              }
              mono
            />
          </DetailGrid>
          {(data.signupNetwork ||
            (data.payments ?? []).some(
              (payment) =>
                payment.network ||
                (payment.providerAttempts ?? []).some(
                  (attempt) => attempt.network,
                ),
            )) && (
            <ExternalLink href="https://db-ip.com">
              {geoT("network.attribution")}
            </ExternalLink>
          )}
          {!(data.payments ?? []).length && <EmptyBlock title={t("empty")} />}
          {(data.payments ?? []).map((payment) => (
            <SectionGroup key={payment.id} title={payment.id}>
              <DetailGrid>
                {payment.network && (
                  <DetailField
                    label={geoT("network.payment")}
                    value={formatIpNetwork(
                      payment.network,
                      geoT(`network.${payment.network.kind}`),
                    )}
                  />
                )}
                <DetailField
                  label={t("payments")}
                  value={paymentT(payment.provider)}
                />
                <DetailField
                  label={t("status")}
                  value={paymentT(payment.status)}
                />
                {payment.amount !== undefined && payment.currency && (
                  <DetailField
                    label={t("amount")}
                    value={formatCurrency(
                      payment.amount,
                      payment.currency,
                      locale,
                    )}
                  />
                )}
                <DetailField
                  label={t("createdAt")}
                  value={dateTime.format(new Date(payment.createdAt))}
                />
                <DetailField
                  label={t("failure")}
                  value={
                    payment.declinedBeforePayment
                      ? holdT("reason.highRiskOffer")
                      : (payment.latestFailureCode ?? missing)
                  }
                  mono={!payment.declinedBeforePayment}
                />
                <DetailField
                  label={t("refunds")}
                  value={
                    (payment.refunds ?? [])
                      .map(
                        (refund) => `${paymentT(refund.status)} (${refund.id})`,
                      )
                      .join(", ") || t("noRefunds")
                  }
                />
              </DetailGrid>
              <SectionGroup title={t("assessment")}>
                {payment.assessment ? (
                  <DetailGrid>
                    <DetailField
                      label={t("score")}
                      value={String(payment.assessment.score)}
                    />
                    <DetailField
                      label={t("level")}
                      value={riskT(payment.assessment.level)}
                    />
                    <DetailField
                      label={t("action")}
                      value={riskT(payment.assessment.action)}
                    />
                    <DetailField
                      label={t("recordedAt")}
                      value={dateTime.format(
                        new Date(payment.assessment.assessedAt),
                      )}
                    />
                    {(payment.assessment.reasons ?? []).map((reason) => (
                      <DetailField
                        key={reason.code}
                        label={riskT(reason.code)}
                        value={String(reason.points)}
                      />
                    ))}
                  </DetailGrid>
                ) : (
                  <EmptyBlock title={t("noAssessment")} />
                )}
              </SectionGroup>
              {payment.provider !== PaymentProvider.NOWPAYMENTS && (
                <SectionGroup title={t("providerAttempts")}>
                  {!(payment.providerAttempts ?? []).length && (
                    <EmptyBlock title={t("noAttempts")} />
                  )}
                  {(payment.providerAttempts ?? []).map((attempt) => (
                    <SectionGroup
                      key={attempt.id}
                      title={
                        attempt.method
                          ? `${t(`state.${attempt.status}`)} · ${attempt.method}`
                          : t(`state.${attempt.status}`)
                      }
                    >
                      <DetailGrid>
                        {attempt.network && (
                          <DetailField
                            label={geoT("network.payment")}
                            value={formatIpNetwork(
                              attempt.network,
                              geoT(`network.${attempt.network.kind}`),
                            )}
                          />
                        )}
                        <DetailField
                          label={t("attemptTime")}
                          value={
                            attempt.attemptedAt
                              ? dateTime.format(new Date(attempt.attemptedAt))
                              : missing
                          }
                        />
                        <DetailField
                          label={t("recordedAt")}
                          value={dateTime.format(new Date(attempt.recordedAt))}
                        />
                        <DetailField
                          label={t("reason")}
                          value={attempt.reason ?? missing}
                          mono
                        />
                        <DetailField
                          label={t("streetAvs")}
                          value={
                            attempt.streetAvs
                              ? t(`check.${attempt.streetAvs}`)
                              : missing
                          }
                        />
                        <DetailField
                          label={t("zipAvs")}
                          value={
                            attempt.zipAvs
                              ? t(`check.${attempt.zipAvs}`)
                              : missing
                          }
                        />
                        <DetailField
                          label={t("threeDs")}
                          value={
                            attempt.threeDs
                              ? t(`three.${attempt.threeDs}`)
                              : missing
                          }
                        />
                        <DetailField
                          label={t("score")}
                          value={
                            attempt.providerRiskScore === null
                              ? missing
                              : String(attempt.providerRiskScore)
                          }
                        />
                        <DetailField
                          label={t("level")}
                          value={
                            attempt.providerRiskLevel
                              ? t(`providerLevel.${attempt.providerRiskLevel}`)
                              : missing
                          }
                        />
                      </DetailGrid>
                    </SectionGroup>
                  ))}
                </SectionGroup>
              )}
            </SectionGroup>
          ))}
          {interactive && (
            <Div className="flex flex-row gap-2">
              <Button
                type="button"
                variant="outline"
                disabled={
                  busy ||
                  data.currentPage === 1 ||
                  form.watch("userId") !== data.targetUserId
                }
                onClick={() => showPage(data.currentPage - 1)}
              >
                {t("previous")}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={
                  busy ||
                  !data.hasMore ||
                  form.watch("userId") !== data.targetUserId
                }
                onClick={() => showPage(data.currentPage + 1)}
              >
                {t("next")}
              </Button>
            </Div>
          )}
        </>
      )}
    </WidgetShell>
  );
}

"use client";

import { formatDate } from "next-vibe/core/i18n/core/localization-utils";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ListItem } from "next-vibe/ui/components/list-item";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { RecordStageActions } from "next-vibe/unified-ui/templates/record/declared-status";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import {
  paymentBatchStatusLabelKey,
  type PaymentBatchStatusValue,
  paymentBatchStatusVariant,
} from "../../enum";
import type definition from "./definition";

export function PaymentBatchGetWidget({
  field,
}: {
  field: (typeof definition.GET)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.GET>();
  const { push, pop, canGoBack } = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;

  const backButton = canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" aria-hidden="true" />
      {t("get.widget.back")}
    </Button>
  ) : undefined;

  if (!data?.id) {
    return (
      <WidgetShell layout="page">
        {backButton}
        <WidgetHeader
          size="page"
          title={t("get.title")}
          subtitle={t("get.description")}
        />
        <EntityPickerFieldWidget
          fieldName="batchId"
          field={field.children.batchId}
        />
        <FormAlertWidget field={{}} />
        <SubmitButtonWidget<typeof definition.GET>
          field={{ text: "get.widget.submit" as const }}
        />
      </WidgetShell>
    );
  }

  const openApprove = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../approve/definition");
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: {
          action: "approve",
          expectedRevision: data.revision,
        },
      });
    })();
  };

  const openExport = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../export/definition");
      push(def.default.POST, {
        urlPathParams: { batchId: data.id },
        data: {
          format: data.currency === "EUR" ? "sepa_pain001" : "csv",
        },
      });
    })();
  };

  return (
    <WidgetShell layout="page">
      <RecordStageActions
        actions={
          {
            APPROVED: interactive && data.canApprove ? openApprove : undefined,
            EXPORTED: interactive && data.canExport ? openExport : undefined,
          } satisfies Partial<Record<PaymentBatchStatusValue, () => void>>
        }
      />
      <WidgetHeader
        size="page"
        title={data.batchNumber}
        subtitle={data.companyName}
        backButton={backButton}
        actions={
          <Div className="flex flex-wrap items-center gap-2">
            <StatusPill
              status={data.status}
              label={t(paymentBatchStatusLabelKey(data.status))}
              variant={paymentBatchStatusVariant(data.status)}
            />
            {interactive && data.canApprove && (
              <Button type="button" size="sm" onClick={openApprove}>
                {t("get.widget.reviewAndApprove")}
              </Button>
            )}
            {interactive && data.canExport && (
              <Button type="button" size="sm" onClick={openExport}>
                {t("get.widget.exportFile")}
              </Button>
            )}
          </Div>
        }
      />

      <FormAlertWidget field={{}} />

      {data.isMakerSelfApprovalBlocked && (
        <ResultBanner
          variant="warning"
          title={t("get.widget.selfApprovalNoticeTitle")}
          message={t("get.widget.selfApprovalNoticeBody")}
        />
      )}

      <MetricGrid columns={4}>
        <MetricCard
          label={t("get.widget.metricTotal")}
          value={formatMoney(data.controlSum, data.currency, locale)}
        />
        <MetricCard
          label={t("get.widget.metricItems")}
          value={data.itemCount}
        />
        <MetricCard
          label={t("get.widget.metricExecutionDate")}
          value={data.requestedExecutionDate}
        />
        <MetricCard
          label={t("get.widget.metricRevision")}
          value={data.revision}
        />
      </MetricGrid>

      <SectionGroup title={t("get.widget.detailsSection")}>
        <DetailGrid columns={2}>
          <DetailField
            label={t("get.widget.company")}
            value={data.companyName}
          />
          <DetailField
            label={t("get.widget.debtorName")}
            value={data.debtorName}
          />
          <DetailField
            label={t("get.widget.debtorIban")}
            value={data.debtorIban}
            mono
          />
          <DetailField
            label={t("get.widget.debtorBic")}
            value={data.debtorBic ?? undefined}
            mono
          />
          <DetailField
            label={t("get.widget.preparedBy")}
            value={data.preparedByEmail ?? data.preparedByUserId}
          />
          <DetailField
            label={t("get.widget.approvedBy")}
            value={
              data.approvedByEmail ??
              data.approvedByUserId ??
              t("get.widget.notYetApproved")
            }
          />
          <DetailField
            label={t("get.widget.approvedAt")}
            value={
              data.approvedAt
                ? formatDate(data.approvedAt, locale)
                : t("get.widget.notYetApproved")
            }
          />
          <DetailField
            label={t("get.widget.approvalNote")}
            value={data.approvalNote ?? undefined}
          />
          <DetailField
            label={t("get.widget.exportedBy")}
            value={
              data.exportedByEmail ??
              data.exportedByUserId ??
              t("get.widget.notYetExported")
            }
          />
          <DetailField
            label={t("get.widget.exportedAt")}
            value={
              data.exportedAt
                ? formatDate(data.exportedAt, locale)
                : t("get.widget.notYetExported")
            }
          />
          {data.exportSha256 && (
            <DetailField
              label={t("get.widget.exportSha256")}
              value={data.exportSha256}
              mono
            />
          )}
        </DetailGrid>
      </SectionGroup>

      <SectionGroup title={t("get.widget.itemsSection")}>
        <Div className="flex flex-col gap-2">
          {data.items.map((item) => (
            <ListItem
              key={item.id}
              title={`${item.supplierName} · ${item.billNumber}`}
              subtitle={item.remittanceInfo}
              meta={
                <>
                  <Span className="font-semibold text-foreground">
                    {formatMoney(item.amount, item.currency, locale)}
                  </Span>
                  <Span className="font-mono">{item.creditorIban}</Span>
                  {item.creditorBic && (
                    <Span className="font-mono">{item.creditorBic}</Span>
                  )}
                  <Span className="font-mono">{item.endToEndId}</Span>
                </>
              }
            />
          ))}
        </Div>
      </SectionGroup>

      {(data.status === "APPROVED" || data.status === "EXPORTED") && (
        <P className="border-t pt-3 text-xs text-muted-foreground">
          {t("disclaimer")}
        </P>
      )}
    </WidgetShell>
  );
}

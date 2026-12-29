"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Scale } from "next-vibe/ui/components/icons/Scale";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { CollectionButtons } from "next-vibe/unified-ui/templates/collection/list-buttons";
import { CollectionResult } from "next-vibe/unified-ui/templates/collection/result-list";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalTextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-text-widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useEffect, useMemo } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import {
  DEFAULT_DAY_COUNT_BASIS,
  DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
  type LateChargeDraftStatus,
} from "../enum";
import { draftStatusVariant } from "./[id]/shared/status";
import definition from "./definition";

function chargePill(status: LateChargeDraftStatus, label: string): JSX.Element {
  return (
    <StatusPill
      status={status}
      variant={draftStatusVariant(status)}
      label={label}
    />
  );
}

export function LateChargeControls({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const navigation = useWidgetNavigation();
  const companyId = form.watch("companyId");
  const matchedData = data?.selectedCompanyId === companyId ? data : undefined;
  const openCalculateDraft = (): void => {
    if (!companyId) {
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    navigation.push(definition.POST, {
      data: {
        companyId,
        action: "calculate_draft",
        invoiceId: form.getValues("invoiceId"),
        asOfDate: matchedData?.evaluatedAsOfDate ?? todayIso,
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: DEFAULT_DAY_COUNT_BASIS,
        flatRecoveryAmount: DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const openLimits = (): void => {
    void import("../limits/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const openInstalments = (): void => {
    void import("../instalments/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const openOverdue = (): void => {
    void import("./overdue/definition").then(({ default: overdue }) =>
      navigation.push(overdue.GET, {
        data: companyId
          ? {
              companyId,
              asOfDate:
                matchedData?.evaluatedAsOfDate ?? form.getValues("asOfDate"),
              invoiceId: form.getValues("invoiceId"),
            }
          : undefined,
      }),
    );
  };
  const header = matchedData && (
    <Div className="flex flex-col gap-3">
      <ResultBanner
        variant="warning"
        title={t("lateCharges.disclaimerTitle")}
        message={matchedData.disclaimer}
      />
      <MetricGrid columns={4} className="mb-3 grid-cols-2">
        <MetricCard
          label={t("lateCharges.summaryDrafts")}
          value={matchedData.summary.draftCount}
          variant={matchedData.summary.draftCount > 0 ? "warning" : "default"}
          icon={<Scale className="h-4 w-4" />}
        />
        <MetricCard
          label={t("lateCharges.summaryApproved")}
          value={matchedData.summary.approvedCount}
          variant="success"
        />
        <MetricCard
          label={t("lateCharges.summaryWaived")}
          value={matchedData.summary.waivedCount}
          variant="muted"
        />
        <MetricCard
          label={t("lateCharges.summaryOverdueInvoices")}
          value={matchedData.summary.overdueInvoiceCount}
          variant={
            matchedData.summary.overdueInvoiceCount > 0 ? "danger" : "default"
          }
        />
      </MetricGrid>
    </Div>
  );
  return (
    <CollectionButtons
      allowed={matchedData?.canManage}
      main={{
        label: t("lateCharges.calculateAction"),
        onClick: openCalculateDraft,
      }}
      more={[
        {
          label: t("lateCharges.overdueInvoicesSection"),
          onClick: openOverdue,
          everybody: true,
        },
        { label: t("common.openLimits"), onClick: openLimits, everybody: true },
        {
          label: t("common.openInstalments"),
          onClick: openInstalments,
          everybody: true,
        },
      ]}
      header={header}
      renderCell={(column, status) => {
        if (
          column === "status" &&
          (status === "DRAFT" || status === "APPROVED" || status === "WAIVED")
        ) {
          return chargePill(status, t(`lateChargeStatus.${status}`));
        }
        return undefined;
      }}
    >
      {children}
    </CollectionButtons>
  );
}

export function LateChargesGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  return (
    <CollectionResult
      title={t("lateCharges.title")}
      description={t("lateCharges.description")}
      empty={t("lateCharges.emptyDrafts")}
      emptyHint={t("lateCharges.description")}
      rows={(data?.drafts ?? []).map((draft) => ({
        id: draft.id,
        title: draft.invoiceNumber,
        facts: [
          formatDocDate(draft.asOfDate, locale),
          formatMoney(draft.totalChargeAmount, draft.currency, locale),
        ],
        badges: chargePill(draft.status, t(`lateChargeStatus.${draft.status}`)),
      }))}
    />
  );
}

export function LateChargesPostWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  const action = form?.watch("action") ?? "calculate_draft";
  const chosenInvoiceId = form?.watch("invoiceId");
  const chosenDraftId = form?.watch("draftId");
  const overview = useEndpoint(
    definition,
    useMemo(
      () => ({
        read: {
          initialState: { companyId },
          queryOptions: { enabled: interactive && Boolean(companyId) },
        },
      }),
      [companyId, interactive],
    ),
    logger,
    user,
  ).read;
  const overviewData = overview?.response?.success
    ? overview.response.data
    : undefined;
  const overdue = overviewData?.overdueInvoices ?? [];
  const drafts = (overviewData?.drafts ?? []).filter(
    (draft) =>
      draft.status === "DRAFT" ||
      (draft.status === "APPROVED" && action === "waive_draft"),
  );
  const currency = overdue.find(
    (entry) => entry.invoiceId === chosenInvoiceId,
  )?.currency;
  const regime = form?.watch("regime") ?? "STATUTORY_B2B_DRAFT";

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("common.back")}
    </Button>
  ) : undefined;

  const noteField = (
    <Div className="@md:col-span-2">
      <TextareaFieldWidget fieldName="note" field={field.children.note} />
    </Div>
  );

  return (
    <AdminForm
      title={t("lateCharges.saveTitle")}
      description={t("lateCharges.saveDescription")}
      backButton={backButton}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "common.saveAction" }}
        />
      }
    >
      <Alert variant="warning" icon={AlertTriangle}>
        <AlertTitle>{t("lateCharges.disclaimerTitle")}</AlertTitle>
        <AlertDescription>
          {data?.disclaimer ?? t("lateCharges.disclaimer")}
        </AlertDescription>
      </Alert>

      {data?.saved && (
        <Div className="flex flex-col gap-3">
          <ResultBanner
            variant="success"
            title={t("lateCharges.saveSuccess")}
            message={`${formatMoney(data.totalChargeAmount, data.currency, locale)} · ${t(`lateChargeStatus.${data.draftStatus}`)}`}
          />
          <SectionGroup title={t("lateCharges.breakdownSection")}>
            <DetailGrid columns={3}>
              <DetailField
                label={t("fields.principalAmount")}
                value={formatMoney(data.principalAmount, data.currency, locale)}
              />
              <DetailField
                label={t("fields.daysOverdue")}
                value={t("lateCharges.daysOverdueLabel", {
                  days: data.daysOverdue,
                })}
              />
              <DetailField
                label={t("fields.interestAmount")}
                value={formatMoney(data.interestAmount, data.currency, locale)}
              />
              <DetailField
                label={t("fields.flatRecoveryAmount")}
                value={formatMoney(
                  data.appliedFlatRecoveryAmount,
                  data.currency,
                  locale,
                )}
              />
              <DetailField
                label={t("fields.contractualPenaltyAmount")}
                value={formatMoney(
                  data.contractualPenaltyAmount,
                  data.currency,
                  locale,
                )}
              />
              <DetailField
                label={t("fields.totalChargeAmount")}
                value={formatMoney(
                  data.totalChargeAmount,
                  data.currency,
                  locale,
                )}
              />
            </DetailGrid>
          </SectionGroup>
        </Div>
      )}

      {(!navigation.canGoBack || !toolCompanyId) && (
        <AdminFormSection title={t("fields.action")} columns={2}>
          {!toolCompanyId && (
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
          )}
          <SelectFieldWidget fieldName="action" field={field.children.action} />
        </AdminFormSection>
      )}

      {action === "calculate_draft" ? (
        <AdminFormSection
          title={t("lateCharges.calculationSection")}
          columns={2}
        >
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-medium">{t("fields.invoiceId")}</Span>
            <Select
              value={chosenInvoiceId ?? ""}
              onValueChange={(value) =>
                form.setValue("invoiceId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger aria-label={t("fields.invoiceId")}>
                <SelectValue placeholder={t("lateCharges.chooseInvoice")} />
              </SelectTrigger>
              <SelectContent>
                {overdue.map((entry) => (
                  <SelectItem key={entry.invoiceId} value={entry.invoiceId}>
                    {`${entry.invoiceNumber} · ${formatMoney(entry.openAmount, entry.currency, locale)} · ${t("lateCharges.daysOverdueLabel", { days: entry.daysOverdue })}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          <TextFieldWidget
            fieldName="asOfDate"
            field={field.children.asOfDate}
          />
          <SelectFieldWidget fieldName="regime" field={field.children.regime} />
          <DecimalTextFieldWidget
            fieldName="annualInterestRatePercent"
            presentation="quantity"
            suffix="%"
            field={field.children.annualInterestRatePercent}
          />
          <NumberFieldWidget
            fieldName="dayCountBasis"
            field={field.children.dayCountBasis}
          />
          <DecimalTextFieldWidget
            fieldName="flatRecoveryAmount"
            suffix={currency}
            field={field.children.flatRecoveryAmount}
          />
          {regime === "CONTRACTUAL_PERCENT" && (
            <DecimalTextFieldWidget
              fieldName="contractualPenaltyPercent"
              presentation="quantity"
              suffix="%"
              field={field.children.contractualPenaltyPercent}
            />
          )}
          {regime === "CONTRACTUAL_FIXED" && (
            <DecimalTextFieldWidget
              fieldName="contractualPenaltyFixed"
              suffix={currency}
              field={field.children.contractualPenaltyFixed}
            />
          )}
          {noteField}
        </AdminFormSection>
      ) : (
        <AdminFormSection title={t("fields.draftId")} columns={1}>
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-medium">{t("fields.draftId")}</Span>
            <Select
              value={chosenDraftId ?? ""}
              onValueChange={(value) =>
                form.setValue("draftId", value, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            >
              <SelectTrigger aria-label={t("fields.draftId")}>
                <SelectValue placeholder={t("lateCharges.chooseDraft")} />
              </SelectTrigger>
              <SelectContent>
                {drafts.map((draft) => (
                  <SelectItem key={draft.id} value={draft.id}>
                    {`${draft.invoiceNumber} · ${formatDocDate(draft.asOfDate, locale)} · ${formatMoney(draft.totalChargeAmount, draft.currency, locale)}`}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Div>
          {noteField}
        </AdminFormSection>
      )}
    </AdminForm>
  );
}

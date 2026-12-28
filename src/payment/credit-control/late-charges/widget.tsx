"use client";

import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "next-vibe/ui/components/alert";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { AlertTriangle } from "next-vibe/ui/components/icons/AlertTriangle";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Scale } from "next-vibe/ui/components/icons/Scale";
import { ListItem } from "next-vibe/ui/components/list-item";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { MetricCard } from "next-vibe/ui/components/metric-card";
import { MetricGrid } from "next-vibe/ui/components/metric-grid";
import { RecordTable } from "next-vibe/ui/components/record-table";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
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
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import {
  DEFAULT_DAY_COUNT_BASIS,
  DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
  type LateChargeDraftStatus,
} from "../enum";
import definition from "./definition";

const DRAFT_STATUS_VARIANTS: Record<
  LateChargeDraftStatus,
  "warning" | "success" | "muted"
> = {
  DRAFT: "warning",
  APPROVED: "success",
  WAIVED: "muted",
};

function draftStatusVariant(
  status: LateChargeDraftStatus,
): "warning" | "success" | "muted" {
  return DRAFT_STATUS_VARIANTS[status];
}

export function LateChargesGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const navigation = useWidgetNavigation();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  const quickMutate = useApiMutation(definition.POST, logger, user);

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
      onSubmit?.();
    }
  }, [form, interactive, onSubmit, toolCompanyId]);

  const matchedData =
    data && (!companyId || data.selectedCompanyId === companyId)
      ? data
      : undefined;

  const canManage = Boolean(matchedData?.canManage);

  const openCalculateDraft = (invoiceId?: string, currency?: string): void => {
    if (!companyId) {
      return;
    }
    const todayIso = new Date().toISOString().slice(0, 10);
    navigation.push(definition.POST, {
      data: {
        companyId,
        action: "calculate_draft",
        invoiceId: invoiceId ?? undefined,
        asOfDate: matchedData?.evaluatedAsOfDate ?? todayIso,
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: DEFAULT_DAY_COUNT_BASIS,
        flatRecoveryAmount:
          currency && currency.toUpperCase() !== "EUR"
            ? "0.00"
            : DEFAULT_EU_B2B_FLAT_RECOVERY_EUR,
      },
      popNavigationOnSuccess: 1,
    });
  };

  const approveDraftNow = (draftId: string): void => {
    if (!companyId) {
      return;
    }
    quickMutate.mutate({
      requestData: {
        companyId,
        action: "approve_draft",
        draftId,
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: DEFAULT_DAY_COUNT_BASIS,
      },
    });
  };

  const waiveDraftNow = (draftId: string): void => {
    if (!companyId) {
      return;
    }
    quickMutate.mutate({
      requestData: {
        companyId,
        action: "waive_draft",
        draftId,
        regime: "STATUTORY_B2B_DRAFT",
        annualInterestRatePercent: "11.150",
        dayCountBasis: DEFAULT_DAY_COUNT_BASIS,
      },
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

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("lateCharges.title")}
        subtitle={t("lateCharges.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("common.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && companyId ? (
            <Div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openLimits}
              >
                {t("common.openLimits")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openInstalments}
              >
                {t("common.openInstalments")}
              </Button>
              {canManage && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openCalculateDraft()}
                  className="gap-1.5"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t("lateCharges.calculateAction")}
                </Button>
              )}
            </Div>
          ) : undefined
        }
      />

      <Alert variant="warning" icon={AlertTriangle}>
        <AlertTitle>{t("lateCharges.disclaimerTitle")}</AlertTitle>
        <AlertDescription>
          {matchedData?.disclaimer ?? t("lateCharges.disclaimer")}
        </AlertDescription>
      </Alert>

      {interactive && !toolCompanyId && (
        <Div className="flex flex-wrap items-start gap-2 rounded-lg border bg-card p-3">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(id) => {
              form.setValue("companyId", id, { shouldDirty: true });
              onSubmit?.();
            }}
          />
        </Div>
      )}

      <FormAlertWidget field={{}} />

      {!companyId && interactive ? (
        <Div className="rounded-lg border border-dashed bg-card">
          <EmptyBlock
            size="page"
            icon={<Building className="h-6 w-6" />}
            title={t("common.pickCompany")}
          />
        </Div>
      ) : !matchedData ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-4">
          <MetricGrid columns={4}>
            <MetricCard
              label={t("lateCharges.summaryDrafts")}
              value={matchedData.summary.draftCount}
              variant={
                matchedData.summary.draftCount > 0 ? "warning" : "default"
              }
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
                matchedData.summary.overdueInvoiceCount > 0
                  ? "danger"
                  : "default"
              }
            />
          </MetricGrid>

          <SectionGroup title={t("lateCharges.overdueInvoicesSection")}>
            {matchedData.overdueInvoices.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("lateCharges.emptyOverdue")}
              </P>
            ) : (
              <RecordTable
                label={t("lateCharges.overdueInvoicesSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "dueDate", label: t("fields.dueDate") },
                  { id: "daysOverdue", label: t("fields.daysOverdue") },
                  { id: "openAmount", label: t("fields.openAmount") },
                  ...(interactive && canManage
                    ? [{ id: "actions", label: t("fields.action") }]
                    : []),
                ]}
                rows={matchedData.overdueInvoices.map((inv) => {
                  const calcBtn = (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() =>
                        openCalculateDraft(inv.invoiceId, inv.currency)
                      }
                    >
                      {t("lateCharges.calculateAction")}
                    </Button>
                  );
                  return {
                    id: inv.invoiceId,
                    cells: {
                      invoiceNumber: inv.invoiceNumber,
                      dueDate: formatDocDate(inv.dueDate, locale),
                      daysOverdue: t("lateCharges.daysOverdueLabel", {
                        days: inv.daysOverdue,
                      }),
                      openAmount: formatMoney(
                        inv.openAmount,
                        inv.currency,
                        locale,
                      ),
                      ...(interactive && canManage ? { actions: calcBtn } : {}),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.overdueInvoices.map((inv) => (
                      <ListItem
                        key={inv.invoiceId}
                        title={inv.invoiceNumber}
                        subtitle={`${formatDocDate(inv.dueDate, locale)} · ${t("lateCharges.daysOverdueLabel", { days: inv.daysOverdue })}`}
                        meta={formatMoney(inv.openAmount, inv.currency, locale)}
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>

          <SectionGroup title={t("lateCharges.draftsSection")}>
            {matchedData.drafts.length === 0 ? (
              <P className="text-sm text-muted-foreground">
                {t("lateCharges.emptyDrafts")}
              </P>
            ) : (
              <RecordTable
                label={t("lateCharges.draftsSection")}
                columns={[
                  { id: "invoiceNumber", label: t("fields.invoiceNumber") },
                  { id: "asOfDate", label: t("fields.asOfDate") },
                  { id: "regime", label: t("fields.regime") },
                  { id: "principal", label: t("fields.principalAmount") },
                  { id: "interest", label: t("fields.interestAmount") },
                  { id: "recovery", label: t("fields.flatRecoveryAmount") },
                  {
                    id: "penalty",
                    label: t("fields.contractualPenaltyAmount"),
                  },
                  { id: "total", label: t("fields.totalChargeAmount") },
                  { id: "status", label: t("fields.status") },
                  ...(interactive && canManage
                    ? [{ id: "actions", label: t("fields.action") }]
                    : []),
                ]}
                rows={matchedData.drafts.map((draft) => {
                  const statusPill = (
                    <StatusPill
                      status={draft.status}
                      variant={draftStatusVariant(draft.status)}
                      label={t(`lateChargeStatus.${draft.status}`)}
                    />
                  );
                  const rowActions =
                    draft.status === "DRAFT" ? (
                      <Div className="flex flex-wrap gap-1.5">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          disabled={quickMutate.isPending}
                          onClick={() => approveDraftNow(draft.id)}
                        >
                          {t("lateCharges.approveAction")}
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          variant="ghost"
                          disabled={quickMutate.isPending}
                          onClick={() => waiveDraftNow(draft.id)}
                        >
                          {t("lateCharges.waiveAction")}
                        </Button>
                      </Div>
                    ) : draft.status === "APPROVED" ? (
                      <Button
                        type="button"
                        size="sm"
                        variant="ghost"
                        disabled={quickMutate.isPending}
                        onClick={() => waiveDraftNow(draft.id)}
                      >
                        {t("lateCharges.waiveAction")}
                      </Button>
                    ) : (
                      t("common.notAvailable")
                    );

                  return {
                    id: draft.id,
                    cells: {
                      invoiceNumber: draft.invoiceNumber,
                      asOfDate: `${formatDocDate(draft.asOfDate, locale)} (${t("lateCharges.daysOverdueLabel", { days: draft.daysOverdue })})`,
                      regime: t(`lateChargeRegime.${draft.regime}`),
                      principal: formatMoney(
                        draft.principalAmount,
                        draft.currency,
                        locale,
                      ),
                      interest: `${formatMoney(draft.interestAmount, draft.currency, locale)} (${draft.annualInterestRatePercent}%/${draft.dayCountBasis})`,
                      recovery: formatMoney(
                        draft.flatRecoveryAmount,
                        draft.currency,
                        locale,
                      ),
                      penalty: formatMoney(
                        draft.contractualPenaltyAmount,
                        draft.currency,
                        locale,
                      ),
                      total: formatMoney(
                        draft.totalChargeAmount,
                        draft.currency,
                        locale,
                      ),
                      status: statusPill,
                      ...(interactive && canManage
                        ? { actions: rowActions }
                        : {}),
                    },
                  };
                })}
                compact={
                  <Div className="flex flex-col gap-2">
                    {matchedData.drafts.map((draft) => (
                      <ListItem
                        key={draft.id}
                        title={`${draft.invoiceNumber} · ${formatMoney(draft.totalChargeAmount, draft.currency, locale)}`}
                        subtitle={`${t(`lateChargeRegime.${draft.regime}`)} · ${t("lateCharges.daysOverdueLabel", { days: draft.daysOverdue })}`}
                        meta={t(`lateChargeStatus.${draft.status}`)}
                      />
                    ))}
                  </Div>
                }
              />
            )}
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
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

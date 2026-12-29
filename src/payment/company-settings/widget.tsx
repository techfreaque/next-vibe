"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { scopedTranslation as paymentTranslation } from "../i18n";
import definition from "./definition";

export function CompanyPaymentSettingsGetWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const onSubmit = useWidgetOnSubmit();
  const navigation = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
      onSubmit?.();
    }
  }, [form, interactive, onSubmit, toolCompanyId]);

  const openEdit = (): void => {
    if (!companyId) {
      return;
    }
    navigation.push(definition.POST, {
      data: { companyId },
      popNavigationOnSuccess: 1,
    });
  };

  const openRecurring = (): void => {
    void import("../invoice/recurring/list/definition").then((m) =>
      navigation.push(m.default.GET, {
        data: companyId ? { companyId } : undefined,
      }),
    );
  };

  const locale = useWidgetLocale();
  const { t: tPayment } = paymentTranslation.scopedT(locale);
  const notSet = t("settings.notConfigured");
  const matchedData =
    data && (!companyId || data.selectedCompanyId === companyId)
      ? data
      : undefined;
  const provider = matchedData?.onlinePaymentProvider ?? null;

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("settings.title")}
        subtitle={t("settings.description")}
        backButton={
          interactive && navigation.canGoBack ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("settings.back")}
            </Button>
          ) : undefined
        }
        actions={
          interactive && matchedData ? (
            <Button type="button" size="sm" onClick={openEdit}>
              {t("settings.editAction")}
            </Button>
          ) : undefined
        }
      />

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
            title={t("settings.pickCompany")}
          />
        </Div>
      ) : !matchedData ? (
        <LoadingBlock />
      ) : (
        <Div className="flex flex-col gap-4">
          {!matchedData.bankIban && (
            <ResultBanner
              variant="warning"
              title={t("settings.noBankTitle")}
              message={t("settings.noBankHint")}
            >
              {interactive && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openEdit}
                >
                  {t("settings.noBankAction")}
                </Button>
              )}
            </ResultBanner>
          )}
          {matchedData.bankIban && (
            <SectionGroup title={t("settings.bankSection")}>
              <DetailGrid columns={3}>
                <DetailField
                  label={t("settings.bankAccountHolder")}
                  value={matchedData.bankAccountHolder || notSet}
                />
                <DetailField
                  label={t("settings.bankIban")}
                  value={matchedData.bankIban}
                  mono
                  copyable
                />
                <DetailField
                  label={t("settings.bankBic")}
                  value={matchedData.bankBic || notSet}
                  mono={Boolean(matchedData.bankBic)}
                />
              </DetailGrid>
            </SectionGroup>
          )}

          <SectionGroup title={t("settings.stripeSection")}>
            {provider === null ? (
              <P className="text-sm text-muted-foreground">
                {t("settings.onlinePaymentsPaused")}
              </P>
            ) : (
              <DetailGrid columns={3}>
                <DetailField
                  label={t("settings.stripeEnabled")}
                  value={<OnOff on={matchedData.stripeEnabled} />}
                />
                <DetailField
                  label={t("settings.onlinePaymentProvider")}
                  value={tPayment(provider)}
                />
                <DetailField
                  label={t("settings.autoBookStripePayments")}
                  value={<OnOff on={matchedData.autoBookStripePayments} />}
                />
                {matchedData.stripeClearingAccountName && (
                  <DetailField
                    label={t("settings.stripeClearingAccountId")}
                    value={matchedData.stripeClearingAccountName}
                  />
                )}
                {matchedData.stripeAccountLabel && (
                  <DetailField
                    label={t("settings.stripeAccountLabel")}
                    value={matchedData.stripeAccountLabel}
                  />
                )}
              </DetailGrid>
            )}
          </SectionGroup>

          <SectionGroup
            title={t("settings.recurringSection")}
            subtitle={
              interactive ? (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={openRecurring}
                >
                  {t("settings.openRecurring")}
                </Button>
              ) : undefined
            }
          >
            <DetailField
              label={t("settings.recurringInvoicesEnabled")}
              value={<OnOff on={matchedData.recurringInvoicesEnabled} />}
            />
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
  );
}

function OnOff({ on }: { on: boolean }): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  return (
    <StatusPill
      status={on ? "enabled" : "disabled"}
      variant={on ? "success" : "muted"}
      label={on ? t("settings.enabledLabel") : t("settings.disabledLabel")}
    />
  );
}

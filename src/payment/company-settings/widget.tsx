"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Building } from "next-vibe/ui/components/icons/Building";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Pencil } from "next-vibe/ui/components/icons/Pencil";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { useCompanyInvoiceAction } from "@/companies/_shared/company-invoice-action";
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
  const invoice = useCompanyInvoiceAction(companyId);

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
  const notConfigured = t("settings.notConfigured");
  const matchedData =
    data && (!companyId || data.selectedCompanyId === companyId)
      ? data
      : undefined;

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
          interactive && companyId ? (
            <Div className="flex flex-wrap gap-2">
              {matchedData?.canCreateInvoice && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={invoice.open}
                >
                  {invoice.label}
                </Button>
              )}
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openRecurring}
              >
                {t("settings.openRecurring")}
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={openEdit}
                className="gap-1.5"
              >
                <Pencil className="h-3.5 w-3.5" />
                {t("settings.editAction")}
              </Button>
            </Div>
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
            />
          )}
          <SectionGroup title={t("settings.bankSection")}>
            <DetailGrid columns={3}>
              <DetailField
                label={t("settings.bankAccountHolder")}
                value={matchedData.bankAccountHolder || notConfigured}
              />
              <DetailField
                label={t("settings.bankIban")}
                value={matchedData.bankIban || notConfigured}
                mono={Boolean(matchedData.bankIban)}
                copyable={Boolean(matchedData.bankIban)}
              />
              <DetailField
                label={t("settings.bankBic")}
                value={matchedData.bankBic || notConfigured}
                mono={Boolean(matchedData.bankBic)}
              />
            </DetailGrid>
          </SectionGroup>

          <SectionGroup title={t("settings.stripeSection")}>
            {matchedData.onlinePaymentProvider === null ? (
              <P className="px-4 pt-3 text-sm text-muted-foreground">
                {t("settings.onlinePaymentsPaused")}
              </P>
            ) : null}
            <DetailGrid columns={3}>
              {matchedData.onlinePaymentProvider !== null ? (
                <DetailField
                  label={t("settings.onlinePaymentProvider")}
                  value={tPayment(matchedData.onlinePaymentProvider)}
                />
              ) : null}
              <DetailField
                label={t("settings.stripeEnabled")}
                value={
                  <StatusPill
                    status={matchedData.stripeEnabled ? "enabled" : "disabled"}
                    variant={matchedData.stripeEnabled ? "success" : "muted"}
                    label={
                      matchedData.stripeEnabled
                        ? t("settings.enabledLabel")
                        : t("settings.disabledLabel")
                    }
                  />
                }
              />
              <DetailField
                label={t("settings.stripeAccountLabel")}
                value={matchedData.stripeAccountLabel || notConfigured}
              />
              <DetailField
                label={t("settings.stripeClearingAccountId")}
                value={matchedData.stripeClearingAccountName || notConfigured}
              />
              <DetailField
                label={t("settings.autoBookStripePayments")}
                value={
                  <StatusPill
                    status={
                      matchedData.autoBookStripePayments
                        ? "enabled"
                        : "disabled"
                    }
                    variant={
                      matchedData.autoBookStripePayments ? "success" : "muted"
                    }
                    label={
                      matchedData.autoBookStripePayments
                        ? t("settings.enabledLabel")
                        : t("settings.disabledLabel")
                    }
                  />
                }
              />
            </DetailGrid>
          </SectionGroup>

          <SectionGroup title={t("settings.recurringSection")}>
            <DetailGrid columns={2}>
              <DetailField
                label={t("settings.recurringInvoicesEnabled")}
                value={
                  <StatusPill
                    status={
                      matchedData.recurringInvoicesEnabled
                        ? "enabled"
                        : "disabled"
                    }
                    variant={
                      matchedData.recurringInvoicesEnabled ? "success" : "muted"
                    }
                    label={
                      matchedData.recurringInvoicesEnabled
                        ? t("settings.enabledLabel")
                        : t("settings.disabledLabel")
                    }
                  />
                }
              />
            </DetailGrid>
          </SectionGroup>
        </Div>
      )}
    </WidgetShell>
  );
}

export function CompanyPaymentSettingsWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const toolCompanyId = useToolCompanyId();
  const companyId = form?.watch("companyId") ?? toolCompanyId;

  useEffect(() => {
    if (!interactive || !form || !toolCompanyId) {
      return;
    }
    if (form.getValues("companyId") !== toolCompanyId) {
      form.setValue("companyId", toolCompanyId, { shouldDirty: false });
    }
  }, [form, interactive, toolCompanyId]);

  const hydratedCompanyRef = useRef<string | undefined>(undefined);
  const [hydratedCompanyId, setHydratedCompanyId] = useState<
    string | undefined
  >(undefined);

  const existingQuery = useApiQuery({
    endpoint: definition.GET,
    requestData: { companyId: companyId ?? "" },
    options: {
      enabled: interactive && !data?.saved && Boolean(companyId),
    },
    logger,
    user,
  });
  const existing = existingQuery.data;

  // Reset form immediately when switching companies so dirty edits never bleed across companies.
  useEffect(() => {
    if (!form) {
      return;
    }
    if (
      hydratedCompanyRef.current &&
      hydratedCompanyRef.current !== companyId
    ) {
      hydratedCompanyRef.current = undefined;
      setHydratedCompanyId(undefined);
      form.reset({
        companyId: companyId ?? "",
        bankAccountHolder: "",
        bankIban: "",
        bankBic: "",
        stripeEnabled: false,
        stripeAccountLabel: "",
        stripeClearingAccountId: undefined,
        autoBookStripePayments: true,
        recurringInvoicesEnabled: false,
      });
    }
  }, [companyId, form]);

  // Hydrate once per matching company record when fresh data for that company arrives.
  useEffect(() => {
    if (
      !form ||
      !existing ||
      !companyId ||
      existing.selectedCompanyId !== companyId ||
      existingQuery.isFetching ||
      hydratedCompanyRef.current === companyId
    ) {
      return;
    }
    hydratedCompanyRef.current = companyId;
    form.reset({
      companyId,
      bankAccountHolder: existing.bankAccountHolder ?? "",
      bankIban: existing.bankIban ?? "",
      bankBic: existing.bankBic ?? "",
      stripeEnabled: existing.stripeEnabled,
      stripeAccountLabel: existing.stripeAccountLabel ?? "",
      stripeClearingAccountId: existing.stripeClearingAccountId ?? undefined,
      autoBookStripePayments: existing.autoBookStripePayments,
      recurringInvoicesEnabled: existing.recurringInvoicesEnabled,
    });
    setHydratedCompanyId(companyId);
  }, [companyId, existing, existingQuery.isFetching, form]);

  const isHydrated =
    !interactive || !companyId || hydratedCompanyId === companyId;
  const loadFailed =
    interactive &&
    !data?.saved &&
    Boolean(companyId) &&
    !isHydrated &&
    !existingQuery.isLoading &&
    !existingQuery.isFetching &&
    Boolean(existingQuery.error);

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("settings.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("settings.title")}
      description={t("settings.description")}
      backButton={backButton}
      primaryAction={
        isHydrated && !loadFailed ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "settings.saveAction" }}
          />
        ) : null
      }
    >
      {!toolCompanyId && (
        <AdminFormSection title={t("fields.companyId")}>
          <EntityPickerFieldWidget
            fieldName="companyId"
            field={field.children.companyId}
          />
        </AdminFormSection>
      )}
      {loadFailed ? (
        <ResultBanner
          variant="danger"
          title={t("errors.server.title")}
          message={t("errors.server.description")}
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => void existingQuery.refetch()}
          >
            {t("settings.retry")}
          </Button>
        </ResultBanner>
      ) : !isHydrated ? (
        <LoadingBlock />
      ) : (
        <>
          <AdminFormSection title={t("settings.bankSection")} columns={2}>
            <TextFieldWidget
              fieldName="bankAccountHolder"
              field={field.children.bankAccountHolder}
            />
            <TextFieldWidget
              fieldName="bankIban"
              field={field.children.bankIban}
            />
            <TextFieldWidget
              fieldName="bankBic"
              field={field.children.bankBic}
            />
          </AdminFormSection>
          <AdminFormSection title={t("settings.stripeSection")} columns={2}>
            {existing?.onlinePaymentProvider === null ? (
              <P className="text-sm text-muted-foreground @md:col-span-2">
                {t("settings.onlinePaymentsPaused")}
              </P>
            ) : null}
            <BooleanFieldWidget
              fieldName="stripeEnabled"
              field={field.children.stripeEnabled}
            />
            <TextFieldWidget
              fieldName="stripeAccountLabel"
              field={field.children.stripeAccountLabel}
            />
            <AccountFieldWidget
              fieldName="stripeClearingAccountId"
              field={field.children.stripeClearingAccountId}
              prefer={["ASSET"]}
            />
            <BooleanFieldWidget
              fieldName="autoBookStripePayments"
              field={field.children.autoBookStripePayments}
            />
          </AdminFormSection>
          <AdminFormSection title={t("settings.recurringSection")}>
            <BooleanFieldWidget
              fieldName="recurringInvoicesEnabled"
              field={field.children.recurringInvoicesEnabled}
            />
          </AdminFormSection>
        </>
      )}
      {data?.saved && (
        <ResultBanner variant="success" title={t("settings.saveSuccess")} />
      )}
    </AdminForm>
  );
}

"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLogger,
  useWidgetNavigation,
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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import definition from "./definition";

export function CompanyPaymentSettingsForm({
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

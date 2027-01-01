"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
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
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { FileFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/file-field/widget";
import { PhoneFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/phone-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UrlFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/url-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef, useState } from "react";

import { useCompanyInvoiceAction } from "../../_shared/company-invoice-action";
import { CompanyLogo } from "../../_shared/company-logo";
import {
  CompanyCountrySelect,
  CompanyCurrencySelect,
  FiscalYearStartSelect,
} from "../../_shared/locale-select-fields";
import companyGetDefinition from "../get/definition";
import type definition from "./definition";

export function CompanyUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const saved = Boolean(data?.result?.id);
  const companyId = form?.watch("companyId");
  const logo = form?.watch("fields.logo");
  const invoice = useCompanyInvoiceAction(data?.result?.id);

  const hydratedIdRef = useRef<string | undefined>(undefined);
  const [hydratedCompanyId, setHydratedCompanyId] = useState<
    string | undefined
  >(undefined);

  const existingQuery = useApiQuery({
    endpoint: companyGetDefinition.GET,
    urlPathParams: { companyId: companyId ?? "" },
    options: {
      enabled: interactive && !saved && Boolean(companyId),
    },
    logger,
    user,
  });
  const existing = existingQuery.data;

  // Reset form when switching to a different companyId so dirty edits never cross companies.
  useEffect(() => {
    if (!form) {
      return;
    }
    if (hydratedIdRef.current && hydratedIdRef.current !== companyId) {
      hydratedIdRef.current = undefined;
      setHydratedCompanyId(undefined);
      form.reset({ companyId: companyId ?? "", fields: {} });
    }
  }, [companyId, form]);

  // Hydrate once per matching company record when fresh data arrives.
  useEffect(() => {
    if (
      !form ||
      !companyId ||
      !existing?.id ||
      existing.id !== companyId ||
      existingQuery.isFetching ||
      hydratedIdRef.current === companyId
    ) {
      return;
    }
    hydratedIdRef.current = companyId;
    form.reset({
      companyId,
      fields: {
        name: existing.name ?? "",
        type: existing.type,
        vatNumber: existing.vatNumber ?? "",
        taxId: existing.taxId ?? "",
        registrationNumber: existing.registrationNumber ?? "",
        country: existing.country ?? undefined,
        currency: existing.currency ?? undefined,
        fiscalYearStart: existing.fiscalYearStart ?? 1,
        addressLine1: existing.addressLine1 ?? "",
        addressLine2: existing.addressLine2 ?? "",
        postalCode: existing.postalCode ?? "",
        city: existing.city ?? "",
        region: existing.region ?? "",
        email: existing.email ?? "",
        phone: existing.phone ?? "",
        website: existing.website ?? "",
      },
    });
    setHydratedCompanyId(companyId);
  }, [companyId, existing, existingQuery.isFetching, form]);

  const isHydrated =
    !interactive || !companyId || hydratedCompanyId === companyId;
  const loadFailed =
    interactive &&
    !saved &&
    Boolean(companyId) &&
    !isHydrated &&
    !existingQuery.isLoading &&
    !existingQuery.isFetching &&
    Boolean(existingQuery.error);

  const handleViewCompany = (): void => {
    if (!data?.result?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../get/definition");
      navigation.push(def.default.GET, {
        urlPathParams: { companyId: data.result.id },
      });
    })();
  };

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
    >
      <ChevronLeft className="h-4 w-4" />
      {t("patch.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("patch.title")}
      description={saved ? undefined : t("patch.description")}
      stickyPrimaryAction
      backButton={backButton}
      primaryAction={
        saved || !isHydrated ? null : (
          <SubmitButtonWidget<typeof definition.PATCH> field={{}} />
        )
      }
    >
      {data?.result?.id ? (
        <ResultBanner
          variant="success"
          title={t("patch.success.title")}
          message={t("patch.widget.next", { name: data.result.name })}
        >
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              onClick={handleViewCompany}
              className="gap-1.5"
            >
              {t("patch.widget.viewCompany")}
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
            {interactive && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={invoice.open}
              >
                {invoice.label}
              </Button>
            )}
          </Div>
        </ResultBanner>
      ) : loadFailed ? (
        <ResultBanner
          variant="danger"
          title={t("patch.errors.server.title")}
          message={t("patch.errors.server.description")}
        />
      ) : !isHydrated ? (
        <LoadingBlock />
      ) : (
        <>
          <AdminFormSection title={t("patch.sections.identity")} columns={2}>
            <TextFieldWidget
              fieldName="fields.name"
              field={withValue(
                field.children.fields.children.name,
                undefined,
                null,
              )}
            />
            <SelectFieldWidget
              fieldName="fields.type"
              field={withValue(
                field.children.fields.children.type,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.taxId"
              field={withValue(
                field.children.fields.children.taxId,
                undefined,
                null,
              )}
            />
            <Div className="flex flex-col gap-2">
              <FileFieldWidget
                fieldName="fields.logo"
                field={withValue(
                  field.children.fields.children.logo,
                  undefined,
                  null,
                )}
              />
              {existing?.logoUrl && logo === undefined ? (
                <Div className="flex items-center gap-3">
                  <CompanyLogo src={existing.logoUrl} name={existing.name} />
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    onClick={() =>
                      form?.setValue("fields.logo", null, { shouldDirty: true })
                    }
                  >
                    {t("patch.logo.remove")}
                  </Button>
                </Div>
              ) : existing?.logoUrl && logo === null ? (
                <P className="m-0 text-sm text-muted-foreground">
                  {t("patch.logo.removed")}
                </P>
              ) : null}
            </Div>
          </AdminFormSection>

          <AdminFormSection title={t("patch.sections.address")} columns={2}>
            <TextFieldWidget
              fieldName="fields.addressLine1"
              field={withValue(
                field.children.fields.children.addressLine1,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.postalCode"
              field={withValue(
                field.children.fields.children.postalCode,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.city"
              field={withValue(
                field.children.fields.children.city,
                undefined,
                null,
              )}
            />
            <CompanyCountrySelect
              fieldName="fields.country"
              label={t("patch.country.label")}
              placeholder={t("patch.country.placeholder")}
            />
          </AdminFormSection>

          <AdminFormSection
            title={t("patch.sections.additional")}
            columns={2}
            collapsible
            defaultOpen={false}
          >
            <TextFieldWidget
              fieldName="fields.addressLine2"
              field={withValue(
                field.children.fields.children.addressLine2,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.region"
              field={withValue(
                field.children.fields.children.region,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.vatNumber"
              field={withValue(
                field.children.fields.children.vatNumber,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="fields.registrationNumber"
              field={withValue(
                field.children.fields.children.registrationNumber,
                undefined,
                null,
              )}
            />
            <CompanyCurrencySelect
              fieldName="fields.currency"
              label={t("patch.currency.label")}
              placeholder={t("patch.currency.placeholder")}
            />
            <FiscalYearStartSelect
              fieldName="fields.fiscalYearStart"
              label={t("patch.fiscalYearStart.label")}
              placeholder={t("patch.fiscalYearStart.placeholder")}
            />
          </AdminFormSection>

          <AdminFormSection
            title={t("patch.sections.contact")}
            columns={2}
            collapsible
            defaultOpen={false}
          >
            <EmailFieldWidget
              fieldName="fields.email"
              field={withValue(
                field.children.fields.children.email,
                undefined,
                null,
              )}
            />
            <PhoneFieldWidget
              fieldName="fields.phone"
              field={withValue(
                field.children.fields.children.phone,
                undefined,
                null,
              )}
            />
            <UrlFieldWidget
              fieldName="fields.website"
              field={withValue(
                field.children.fields.children.website,
                undefined,
                null,
              )}
            />
          </AdminFormSection>
        </>
      )}
    </AdminForm>
  );
}

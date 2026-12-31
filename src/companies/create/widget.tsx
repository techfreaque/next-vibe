"use client";

import { getCountryFromLocale } from "next-vibe/core/i18n/core/language-utils";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ChevronRight } from "next-vibe/ui/components/icons/ChevronRight";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { PhoneFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/phone-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { UrlFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/url-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import {
  CompanyCountrySelect,
  CompanyCurrencySelect,
  FiscalYearStartSelect,
} from "../_shared/locale-select-fields";
import { useWorkspaceCompany } from "../_shared/workspace-company-context";
import { proposeOpeningMonth } from "../[companyId]/onboard/first-period";
import { getCompanySetupCountry } from "../[companyId]/onboard/setup-country";
import { CompanyMemberRole } from "../enum";
import type definition from "./definition";

export function CompanyCreateContainer({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const form = useWidgetForm<typeof definition.POST>();
  const workspace = useWorkspaceCompany();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const registered = useRef<string | undefined>(undefined);
  const created = Boolean(data?.result?.id);

  useEffect(() => {
    const country = getCountryFromLocale(locale);
    if (
      interactive &&
      !responseOnly &&
      !created &&
      country !== "GLOBAL" &&
      !form.getValues("details.country") &&
      !form.getFieldState("details.country").isDirty
    ) {
      form.setValue("details.country", country);
    }
  }, [created, form, interactive, locale, responseOnly]);

  useEffect(() => {
    const company = data?.result;
    if (
      company &&
      workspace &&
      interactive &&
      !responseOnly &&
      registered.current !== company.id
    ) {
      registered.current = company.id;
      workspace.register(
        {
          id: company.id,
          name: company.name,
          currency: null,
          role: CompanyMemberRole.OWNER,
          hasRecords: false,
        },
        true,
      );
    }
  }, [data?.result, interactive, responseOnly, workspace]);

  const handleSetupAccounting = (): void => {
    if (!data?.result?.id) {
      return;
    }
    const companyId = data.result.id;
    const country = getCompanySetupCountry(data.result.country);
    void (async (): Promise<void> => {
      const { default: onboard } =
        await import("../[companyId]/onboard/definition");
      navigation.push(onboard.POST, {
        urlPathParams: { companyId },
        data: {
          country,
          openFirstPeriod: true,
          ...proposeOpeningMonth(locale),
        },
      });
    })();
  };

  const handleViewCompany = (): void => {
    if (!data?.result?.id) {
      return;
    }
    void (async (): Promise<void> => {
      const def = await import("../[companyId]/get/definition");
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
      <ChevronLeft className="size-4" />
      {t("post.widget.back")}
    </Button>
  ) : undefined;

  return (
    <AdminForm
      title={t("post.title")}
      description={created ? undefined : t("post.description")}
      stickyPrimaryAction
      backButton={backButton}
      primaryAction={
        created ? null : (
          <SubmitButtonWidget<typeof definition.POST> field={{}} />
        )
      }
    >
      {data?.result?.id ? (
        <ResultBanner
          variant="success"
          title={t("post.success.title")}
          message={t("post.widget.next", { name: data.result.name })}
        >
          <Div className="flex flex-wrap items-center gap-2">
            <Button type="button" size="sm" onClick={handleSetupAccounting}>
              {t("post.widget.setupAccounting")}
              <ChevronRight className="size-4" />
            </Button>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleViewCompany}
              className="gap-1.5"
            >
              {t("post.widget.viewCompany")}
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </Div>
        </ResultBanner>
      ) : (
        <>
          <AdminFormSection title={t("post.sections.identity")} columns={2}>
            <TextFieldWidget
              fieldName="details.name"
              field={withValue(
                field.children.details.children.name,
                undefined,
                null,
              )}
            />
            <SelectFieldWidget
              fieldName="details.type"
              field={withValue(
                {
                  ...field.children.details.children.type,
                  theme: { style: "badge", descriptionStyle: "inline" },
                },
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.taxId"
              field={withValue(
                field.children.details.children.taxId,
                undefined,
                null,
              )}
            />
          </AdminFormSection>

          <AdminFormSection title={t("post.sections.address")} columns={2}>
            <TextFieldWidget
              fieldName="details.addressLine1"
              field={withValue(
                field.children.details.children.addressLine1,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.postalCode"
              field={withValue(
                field.children.details.children.postalCode,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.city"
              field={withValue(
                field.children.details.children.city,
                undefined,
                null,
              )}
            />
            <CompanyCountrySelect
              fieldName="details.country"
              label={t("post.country.label")}
              placeholder={t("post.country.placeholder")}
            />
          </AdminFormSection>

          <AdminFormSection
            title={t("post.sections.additional")}
            columns={2}
            collapsible
            defaultOpen={false}
          >
            <TextFieldWidget
              fieldName="details.addressLine2"
              field={withValue(
                field.children.details.children.addressLine2,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.region"
              field={withValue(
                field.children.details.children.region,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.vatNumber"
              field={withValue(
                field.children.details.children.vatNumber,
                undefined,
                null,
              )}
            />
            <TextFieldWidget
              fieldName="details.registrationNumber"
              field={withValue(
                field.children.details.children.registrationNumber,
                undefined,
                null,
              )}
            />
            <CompanyCurrencySelect
              fieldName="details.currency"
              label={t("post.currency.label")}
              placeholder={t("post.currency.placeholder")}
            />
            <FiscalYearStartSelect
              fieldName="details.fiscalYearStart"
              label={t("post.fiscalYearStart.label")}
              placeholder={t("post.fiscalYearStart.placeholder")}
            />
          </AdminFormSection>

          <AdminFormSection
            title={t("post.sections.contact")}
            columns={2}
            collapsible
            defaultOpen={false}
          >
            <EmailFieldWidget
              fieldName="details.email"
              field={withValue(
                field.children.details.children.email,
                undefined,
                null,
              )}
            />
            <PhoneFieldWidget
              fieldName="details.phone"
              field={withValue(
                field.children.details.children.phone,
                undefined,
                null,
              )}
            />
            <UrlFieldWidget
              fieldName="details.website"
              field={withValue(
                field.children.details.children.website,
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

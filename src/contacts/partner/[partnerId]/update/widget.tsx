"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  useWidgetForm,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import getDefinition from "../get/definition";
import type definition from "./definition";

export function PartnerUpdateWidget({
  field,
}: {
  field: (typeof definition.PATCH)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.PATCH>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const partnerId = form?.watch("partnerId") ?? "";
  const isChild = Boolean(form?.watch("parentId"));

  // Open the form with the saved values.
  const getOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { partnerId },
        queryOptions: { enabled: partnerId !== "" },
      },
    }),
    [partnerId],
  );
  const saved = useEndpoint(getDefinition, getOptions, logger, user).read?.data;
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || !form || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("name", saved.name, opts);
    form.setValue("kind", saved.kind, opts);
    form.setValue("parentId", saved.parentId, opts);
    form.setValue("addressType", saved.addressType, opts);
    form.setValue("code", saved.code ?? undefined, opts);
    form.setValue("jobTitle", saved.jobTitle ?? undefined, opts);
    form.setValue("email", saved.email ?? undefined, opts);
    form.setValue("phone", saved.phone ?? undefined, opts);
    form.setValue("website", saved.website ?? undefined, opts);
    form.setValue("language", saved.language ?? undefined, opts);
    form.setValue("vatNumber", saved.vatNumber ?? undefined, opts);
    form.setValue("taxId", saved.taxId ?? undefined, opts);
    form.setValue(
      "registrationNumber",
      saved.registrationNumber ?? undefined,
      opts,
    );
    form.setValue("addressLine1", saved.addressLine1 ?? undefined, opts);
    form.setValue("addressLine2", saved.addressLine2 ?? undefined, opts);
    form.setValue("postalCode", saved.postalCode ?? undefined, opts);
    form.setValue("city", saved.city ?? undefined, opts);
    form.setValue("region", saved.region ?? undefined, opts);
    form.setValue("country", saved.country ?? undefined, opts);
    form.setValue("isCustomer", saved.isCustomer, opts);
    form.setValue("isVendor", saved.isVendor, opts);
    form.setValue("defaultCurrency", saved.defaultCurrency ?? undefined, opts);
    form.setValue(
      "customerPaymentTermsDays",
      saved.customerPaymentTermsDays,
      opts,
    );
    form.setValue("vendorPaymentTermsDays", saved.vendorPaymentTermsDays, opts);
    form.setValue("pricelistId", saved.pricelistId, opts);
    form.setValue("customerPaymentTermsId", saved.customerPaymentTermsId, opts);
    form.setValue("vendorPaymentTermsId", saved.vendorPaymentTermsId, opts);
    form.setValue("iban", saved.iban ?? undefined, opts);
    form.setValue("bic", saved.bic ?? undefined, opts);
    form.setValue("tags", saved.tags, opts);
    form.setValue("notes", saved.notes ?? undefined, opts);
  }, [saved, form]);

  const openPartner = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (partnerId) {
      navigation.push(getDefinition.GET, { urlPathParams: { partnerId } });
    }
  };

  const backButton = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("widget.back")}
    </Button>
  ) : undefined;

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.partner.name}
        description={[data.partner.code, data.partner.email]
          .filter(Boolean)
          .join(" · ")}
        backButton={backButton}
        primaryAction={
          <Button type="button" onClick={openPartner}>
            {t("widget.openContact")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("update.success.title")}
          message={t("update.success.description")}
        />
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={saved?.name ?? t("update.title")}
      description={t("update.description")}
      backButton={backButton}
      secondaryActions={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="outline"
            onClick={() => navigation.pop()}
          >
            {t("widget.cancel")}
          </Button>
        ) : undefined
      }
      primaryAction={
        <SubmitButtonWidget<typeof definition.PATCH>
          field={{ text: "widget.save" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("widget.sectionIdentity")} columns={2}>
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="name"
            field={withValue(field.children.name, undefined, null)}
          />
        </Div>
        <SelectFieldWidget fieldName="kind" field={field.children.kind} />
        <EntityPickerFieldWidget
          fieldName="parentId"
          field={withValue(field.children.parentId, undefined, null)}
        />
        {isChild ? (
          <>
            <SelectFieldWidget
              fieldName="addressType"
              field={field.children.addressType}
            />
            <TextFieldWidget
              fieldName="jobTitle"
              field={withValue(field.children.jobTitle, undefined, null)}
            />
          </>
        ) : (
          <>
            <TextFieldWidget
              fieldName="code"
              field={withValue(field.children.code, undefined, null)}
            />
            <BooleanFieldWidget
              fieldName="isCustomer"
              field={withValue(field.children.isCustomer, undefined, null)}
            />
            <BooleanFieldWidget
              fieldName="isVendor"
              field={withValue(field.children.isVendor, undefined, null)}
            />
          </>
        )}
      </AdminFormSection>

      <AdminFormSection title={t("widget.sectionContact")} columns={2}>
        <EmailFieldWidget
          fieldName="email"
          field={withValue(field.children.email, undefined, null)}
        />
        <TextFieldWidget
          fieldName="phone"
          field={withValue(field.children.phone, undefined, null)}
        />
        {isChild ? null : (
          <TextFieldWidget
            fieldName="website"
            field={withValue(field.children.website, undefined, null)}
          />
        )}
        <TextFieldWidget
          fieldName="language"
          field={withValue(field.children.language, undefined, null)}
        />
      </AdminFormSection>

      <AdminFormSection title={t("widget.sectionAddress")} columns={2}>
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="addressLine1"
            field={withValue(field.children.addressLine1, undefined, null)}
          />
        </Div>
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="addressLine2"
            field={withValue(field.children.addressLine2, undefined, null)}
          />
        </Div>
        <TextFieldWidget
          fieldName="postalCode"
          field={withValue(field.children.postalCode, undefined, null)}
        />
        <TextFieldWidget
          fieldName="city"
          field={withValue(field.children.city, undefined, null)}
        />
        <TextFieldWidget
          fieldName="region"
          field={withValue(field.children.region, undefined, null)}
        />
        <TextFieldWidget
          fieldName="country"
          field={withValue(field.children.country, undefined, null)}
        />
      </AdminFormSection>

      {isChild ? null : (
        <>
          <AdminFormSection title={t("widget.sectionTax")} columns={2}>
            <TextFieldWidget
              fieldName="vatNumber"
              field={withValue(field.children.vatNumber, undefined, null)}
            />
            <TextFieldWidget
              fieldName="taxId"
              field={withValue(field.children.taxId, undefined, null)}
            />
            <TextFieldWidget
              fieldName="registrationNumber"
              field={withValue(
                field.children.registrationNumber,
                undefined,
                null,
              )}
            />
          </AdminFormSection>

          <AdminFormSection title={t("widget.sectionTerms")} columns={2}>
            <CurrencySelectFieldWidget
              fieldName="defaultCurrency"
              field={withValue(field.children.defaultCurrency, undefined, null)}
            />
            <NumberFieldWidget
              fieldName="customerPaymentTermsDays"
              field={withValue(
                field.children.customerPaymentTermsDays,
                undefined,
                null,
              )}
            />
            <NumberFieldWidget
              fieldName="vendorPaymentTermsDays"
              field={withValue(
                field.children.vendorPaymentTermsDays,
                undefined,
                null,
              )}
            />
            <EntityPickerFieldWidget
              fieldName="pricelistId"
              field={withValue(field.children.pricelistId, undefined, null)}
              listData={
                saved?.companyId ? { companyId: saved?.companyId } : undefined
              }
            />
            <EntityPickerFieldWidget
              fieldName="customerPaymentTermsId"
              field={withValue(
                field.children.customerPaymentTermsId,
                undefined,
                null,
              )}
              listData={
                saved?.companyId ? { companyId: saved?.companyId } : undefined
              }
            />
            <EntityPickerFieldWidget
              fieldName="vendorPaymentTermsId"
              field={withValue(
                field.children.vendorPaymentTermsId,
                undefined,
                null,
              )}
              listData={
                saved?.companyId ? { companyId: saved?.companyId } : undefined
              }
            />
            <TextFieldWidget
              fieldName="iban"
              field={withValue(field.children.iban, undefined, null)}
            />
            <TextFieldWidget
              fieldName="bic"
              field={withValue(field.children.bic, undefined, null)}
            />
          </AdminFormSection>
        </>
      )}

      <AdminFormSection title={t("widget.sectionNotes")} columns={1}>
        <TagsFieldWidget
          fieldName="tags"
          field={withValue(field.children.tags, undefined, null)}
        />
        <TextareaFieldWidget
          fieldName="notes"
          field={withValue(field.children.notes, undefined, null)}
        />
      </AdminFormSection>
    </AdminForm>
  );
}

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { usePickerCallback } from "next-vibe/unified-ui/_shared/picker-context";
import {
  useWidgetForm,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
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
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import type definition from "./definition";

export function PartnerCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  // People and extra addresses only need the fields that matter for them.
  const isChild = Boolean(form?.watch("parentId"));
  const pickCompanyId = form?.watch("companyId");

  // Opened from a document's customer field: hand the new contact back.
  const onPick = usePickerCallback<{
    id: string;
    name: string;
    email: string | null;
  }>();
  const created = data?.partner;
  const handedBack = useRef(false);
  useEffect(() => {
    if (created && onPick && !handedBack.current) {
      handedBack.current = true;
      onPick({ id: created.id, name: created.name, email: created.email });
    }
  }, [created, onPick]);

  const openPartner = (): void => {
    const id = data?.partner.id;
    if (!id) {
      return;
    }
    void import("../[partnerId]/get/definition").then((def) =>
      navigation.push(def.default.GET, { urlPathParams: { partnerId: id } }),
    );
  };
  const openList = (): void => {
    void import("../list/definition").then((def) =>
      navigation.push(def.default.GET, {
        data: { companyId: data?.partner.companyId },
      }),
    );
  };

  const backButton =
    navigation.canGoBack && !onPick ? (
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
        secondaryActions={
          <Button type="button" variant="outline" onClick={openList}>
            {t("widget.allContacts")}
          </Button>
        }
        primaryAction={
          <Button type="button" onClick={openPartner}>
            {t("widget.openContact")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("create.success.title")}
          message={t("create.success.description")}
        />
      </AdminForm>
    );
  }

  // Added while writing a document: only what the document needs.
  if (onPick) {
    return (
      <AdminForm
        title={t("create.title")}
        backButton={backButton}
        primaryAction={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "widget.save" }}
          />
        }
      >
        <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
          <Div className="@lg:col-span-2">
            <TextFieldWidget
              fieldName="name"
              field={withValue(field.children.name, undefined, null)}
            />
          </Div>
          <Div className="@lg:col-span-2">
            <EmailFieldWidget
              fieldName="email"
              field={withValue(field.children.email, undefined, null)}
            />
          </Div>
          <Div className="@lg:col-span-2">
            <TextFieldWidget
              fieldName="addressLine1"
              field={withValue(field.children.addressLine1, undefined, null)}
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
            fieldName="country"
            field={withValue(field.children.country, undefined, null)}
          />
          <TextFieldWidget
            fieldName="vatNumber"
            field={withValue(field.children.vatNumber, undefined, null)}
          />
        </Div>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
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
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "widget.save" }}
        />
      }
    >
      <AdminFormSection title={t("widget.sectionIdentity")} columns={2}>
        <Div className="@lg:col-span-2">
          <TextFieldWidget
            fieldName="name"
            field={withValue(field.children.name, undefined, null)}
          />
        </Div>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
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
                pickCompanyId ? { companyId: pickCompanyId } : undefined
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
                pickCompanyId ? { companyId: pickCompanyId } : undefined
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
                pickCompanyId ? { companyId: pickCompanyId } : undefined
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

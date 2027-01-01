"use client";

import { Div } from "next-vibe/ui/components/div";
import { P } from "next-vibe/ui/components/typography";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { FieldProblemsProvider } from "next-vibe/unified-ui/_shared/field-problems";
import {
  useWidgetForm,
  useWidgetLocale,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminFormSection } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { LanguageSelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/language-select-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TagsFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/tags-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { type JSX, type ReactNode, useEffect, useRef } from "react";

import { PartnerAddressType, PartnerKind } from "../../enum";
import { scopedTranslation } from "../../i18n";
import type createDefinition from "../create/definition";
import type {
  partnerEditableFields,
  partnerInvoiceAddressFields,
} from "./fields";

type PartnerFormChildren = Pick<
  (typeof createDefinition.POST)["fields"]["children"],
  | keyof typeof partnerEditableFields
  | keyof typeof partnerInvoiceAddressFields
  | "kind"
>;

const TERM_FIELDS = [
  "defaultCurrency",
  "customerPaymentTermsDays",
  "vendorPaymentTermsDays",
  "pricelistId",
  "customerPaymentTermsId",
  "vendorPaymentTermsId",
  "iban",
  "bic",
] as const;
const INVOICE_FIELDS = [
  "invoiceName",
  "invoiceEmail",
  "invoiceAddressLine1",
  "invoiceAddressLine2",
  "invoicePostalCode",
  "invoiceCity",
  "invoiceCountry",
] as const;
const MORE_FIELDS = [
  "code",
  "website",
  "language",
  "taxId",
  "registrationNumber",
  "eInvoiceReference",
  "tags",
  "notes",
] as const;

/** A person's name in its parts; the contact's name follows them. */
function PersonName({ fields }: { fields: PartnerFormChildren }): JSX.Element {
  const form = useWidgetForm<typeof createDefinition.POST>();
  const { setValue } = form;
  const firstName = form.watch("firstName");
  const lastName = form.watch("lastName");
  const name = form.watch("name");

  const isSplit = useRef(false);
  useEffect(() => {
    const whole = [firstName, lastName]
      .flatMap((part) => part?.trim() || [])
      .join(" ");
    if (!whole && name && !isSplit.current) {
      // A name known only as a whole: the last word is the likeliest last name.
      const words = name.trim().split(/\s+/);
      setValue("lastName", words.pop());
      setValue("firstName", words.join(" ") || undefined);
    } else if (whole || isSplit.current) {
      setValue("name", whole);
    }
    isSplit.current ||= Boolean(whole || name);
  }, [firstName, lastName, name, setValue]);

  return (
    <Div className="grid min-w-0 gap-4 @lg:col-span-2 @lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)_minmax(0,2fr)]">
      <SelectFieldWidget
        fieldName="salutation"
        field={withValue(fields.salutation, undefined, null)}
      />
      <TextFieldWidget
        fieldName="firstName"
        field={withValue(fields.firstName, undefined, null)}
      />
      {/* The name follows its parts, so what is wrong with it stands at one. */}
      <FieldProblemsProvider
        value={{ lastName: form.formState.errors.name?.message }}
      >
        <TextFieldWidget
          fieldName="lastName"
          field={withValue(fields.lastName, undefined, null)}
        />
      </FieldProblemsProvider>
    </Div>
  );
}

/** The one contact form: a new contact and an edit show the same fields. */
export function PartnerFormFields({
  fields,
  nameField,
  companyId,
  filled,
  compact = false,
}: {
  fields: PartnerFormChildren;
  /** Create requires a name, an edit may leave it unsent. */
  nameField: ReactNode;
  companyId: string | undefined;
  /** Which of the closed sections hold saved values. */
  filled?: { invoice: boolean; terms: boolean; more: boolean };
  compact?: boolean;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t } = scopedTranslation.scopedT(locale);
  const form = useWidgetForm<typeof createDefinition.POST>();
  const isChild = Boolean(form.watch("parentId"));
  const isChildAddress =
    isChild &&
    (form.watch("addressType") ?? PartnerAddressType.CONTACT) !==
      PartnerAddressType.CONTACT;
  const isPerson = form.watch("kind") === PartnerKind.PERSON && !isChildAddress;
  const isCustomer = form.watch("isCustomer") === true;
  const isVendor = form.watch("isVendor") === true;
  const addressTitle = !isChild
    ? t("widget.mainAddress")
    : form.watch("addressType") === PartnerAddressType.INVOICE
      ? t(PartnerAddressType.INVOICE)
      : t("widget.sectionAddress");
  const { errors } = form.formState;
  const ofCompany = companyId ? { companyId } : undefined;
  // Only the terms that can apply; with no role chosen yet, both.
  const showCustomerTerms = isCustomer || !isVendor;
  const showVendorTerms = isVendor || !isCustomer;

  const address = (
    <>
      {!isChild && isCustomer && (
        <P className="col-span-full text-sm text-muted-foreground">
          {t("widget.mainAddressHint")}
        </P>
      )}
      <TextFieldWidget
        fieldName="addressLine1"
        field={withValue(fields.addressLine1, undefined, null)}
      />
      <TextFieldWidget
        fieldName="addressLine2"
        field={withValue(fields.addressLine2, undefined, null)}
      />
      <TextFieldWidget
        fieldName="postalCode"
        field={withValue(fields.postalCode, undefined, null)}
      />
      <TextFieldWidget
        fieldName="city"
        field={withValue(fields.city, undefined, null)}
      />
      <CountrySelectFieldWidget
        fieldName="country"
        field={withValue(fields.country, undefined, null)}
      />
      <TextFieldWidget
        fieldName="region"
        field={withValue(fields.region, undefined, null)}
      />
    </>
  );

  return (
    <>
      <Div className="grid min-w-0 gap-4 @lg:grid-cols-2">
        {isPerson ? (
          <PersonName fields={fields} />
        ) : (
          <Div className="@lg:col-span-2">{nameField}</Div>
        )}
        <SelectFieldWidget fieldName="kind" field={fields.kind} />
        {isChild ? (
          <SelectFieldWidget
            fieldName="addressType"
            field={fields.addressType}
          />
        ) : (
          <Div className="flex min-w-0 flex-wrap items-end gap-x-6 gap-y-2 @lg:pb-2">
            <BooleanFieldWidget
              fieldName="isCustomer"
              field={withValue(fields.isCustomer, undefined, null)}
            />
            <BooleanFieldWidget
              fieldName="isVendor"
              field={withValue(fields.isVendor, undefined, null)}
            />
          </Div>
        )}
        <EmailFieldWidget
          fieldName="email"
          field={withValue(fields.email, undefined, null)}
        />
        <TextFieldWidget
          fieldName="phone"
          field={withValue(fields.phone, undefined, null)}
        />
        {isChildAddress ? null : isChild ? (
          <TextFieldWidget
            fieldName="jobTitle"
            field={withValue(fields.jobTitle, undefined, null)}
          />
        ) : !compact ? (
          <TextFieldWidget
            fieldName="vatNumber"
            field={withValue(fields.vatNumber, undefined, null)}
          />
        ) : null}
        {!compact || isChild ? (
          <EntityPickerFieldWidget
            fieldName="parentId"
            field={withValue(fields.parentId, undefined, null)}
            listData={ofCompany}
          />
        ) : null}
      </Div>

      {compact ? (
        <AdminFormMore
          title={addressTitle}
          expanded={Boolean(
            isChildAddress ||
            errors.addressLine1 ||
            errors.addressLine2 ||
            errors.postalCode ||
            errors.city ||
            errors.country ||
            errors.region,
          )}
        >
          {address}
        </AdminFormMore>
      ) : (
        <AdminFormSection title={addressTitle} columns={2}>
          {address}
        </AdminFormSection>
      )}

      {isChild || (!isCustomer && !filled?.invoice) ? null : (
        <AdminFormMore
          title={t("widget.invoiceAddress")}
          expanded={
            filled?.invoice === true ||
            INVOICE_FIELDS.some((name) => errors[name])
          }
        >
          <P className="col-span-full text-sm text-muted-foreground">
            {t("widget.invoiceAddressHint")}
          </P>
          <Div className="@lg:col-span-2">
            <TextFieldWidget
              fieldName="invoiceName"
              field={withValue(fields.invoiceName, undefined, null)}
            />
          </Div>
          <TextFieldWidget
            fieldName="invoiceAddressLine1"
            field={withValue(fields.invoiceAddressLine1, undefined, null)}
          />
          <TextFieldWidget
            fieldName="invoiceAddressLine2"
            field={withValue(fields.invoiceAddressLine2, undefined, null)}
          />
          <TextFieldWidget
            fieldName="invoicePostalCode"
            field={withValue(fields.invoicePostalCode, undefined, null)}
          />
          <TextFieldWidget
            fieldName="invoiceCity"
            field={withValue(fields.invoiceCity, undefined, null)}
          />
          <CountrySelectFieldWidget
            fieldName="invoiceCountry"
            field={withValue(fields.invoiceCountry, undefined, null)}
          />
          <EmailFieldWidget
            fieldName="invoiceEmail"
            field={withValue(fields.invoiceEmail, undefined, null)}
          />
        </AdminFormMore>
      )}

      {isChild ? null : (
        <AdminFormMore
          title={t("widget.sectionTerms")}
          expanded={
            filled?.terms === true || TERM_FIELDS.some((name) => errors[name])
          }
        >
          {showCustomerTerms ? (
            <>
              <NumberFieldWidget
                fieldName="customerPaymentTermsDays"
                presentation="quantity"
                field={withValue(
                  fields.customerPaymentTermsDays,
                  undefined,
                  null,
                )}
              />
              <EntityPickerFieldWidget
                fieldName="customerPaymentTermsId"
                field={withValue(
                  fields.customerPaymentTermsId,
                  undefined,
                  null,
                )}
                listData={ofCompany}
              />
            </>
          ) : null}
          {showVendorTerms ? (
            <>
              <NumberFieldWidget
                fieldName="vendorPaymentTermsDays"
                presentation="quantity"
                field={withValue(
                  fields.vendorPaymentTermsDays,
                  undefined,
                  null,
                )}
              />
              <EntityPickerFieldWidget
                fieldName="vendorPaymentTermsId"
                field={withValue(fields.vendorPaymentTermsId, undefined, null)}
                listData={ofCompany}
              />
            </>
          ) : null}
          <CurrencySelectFieldWidget
            fieldName="defaultCurrency"
            field={withValue(fields.defaultCurrency, undefined, null)}
          />
          {showCustomerTerms ? (
            <EntityPickerFieldWidget
              fieldName="pricelistId"
              field={withValue(fields.pricelistId, undefined, null)}
              listData={ofCompany}
            />
          ) : null}
          <TextFieldWidget
            fieldName="iban"
            field={withValue(fields.iban, undefined, null)}
          />
          <TextFieldWidget
            fieldName="bic"
            field={withValue(fields.bic, undefined, null)}
          />
        </AdminFormMore>
      )}

      <AdminFormMore
        title={t("widget.sectionMore")}
        expanded={
          filled?.more === true ||
          MORE_FIELDS.some((name) => errors[name]) ||
          (compact && Boolean(errors.vatNumber || errors.parentId))
        }
      >
        {isChild ? null : (
          <>
            {compact && (
              <>
                <EntityPickerFieldWidget
                  fieldName="parentId"
                  field={withValue(fields.parentId, undefined, null)}
                  listData={ofCompany}
                />
                <TextFieldWidget
                  fieldName="vatNumber"
                  field={withValue(fields.vatNumber, undefined, null)}
                />
              </>
            )}
            <TextFieldWidget
              fieldName="code"
              field={withValue(fields.code, undefined, null)}
            />
            <TextFieldWidget
              fieldName="website"
              field={withValue(fields.website, undefined, null)}
            />
            <TextFieldWidget
              fieldName="taxId"
              field={withValue(fields.taxId, undefined, null)}
            />
            <TextFieldWidget
              fieldName="registrationNumber"
              field={withValue(fields.registrationNumber, undefined, null)}
            />
            <TextFieldWidget
              fieldName="eInvoiceReference"
              field={withValue(fields.eInvoiceReference, undefined, null)}
            />
          </>
        )}
        <LanguageSelectFieldWidget
          fieldName="language"
          field={withValue(fields.language, undefined, null)}
        />
        <TagsFieldWidget
          fieldName="tags"
          field={withValue(fields.tags, undefined, null)}
        />
        <Div className="@lg:col-span-2">
          <TextareaFieldWidget
            fieldName="notes"
            field={withValue(fields.notes, undefined, null)}
          />
        </Div>
      </AdminFormMore>
    </>
  );
}

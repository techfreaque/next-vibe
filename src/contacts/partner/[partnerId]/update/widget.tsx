"use client";

import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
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
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { PartnerAddressType } from "../../../enum";
import { invoiceAddressOf } from "../../shared/addresses";
import { PartnerFormFields } from "../../shared/form-fields";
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
  const toInvoice = form?.watch("openSection") === "invoice";
  const filledFor = useRef<string | null>(null);
  useEffect(() => {
    if (!saved || !form || filledFor.current === saved.id) {
      return;
    }
    filledFor.current = saved.id;
    const opts = { shouldDirty: false } as const;
    form.setValue("name", saved.name, opts);
    form.setValue("kind", saved.kind, opts);
    form.setValue("salutation", saved.salutation ?? undefined, opts);
    form.setValue("firstName", saved.firstName ?? undefined, opts);
    form.setValue("lastName", saved.lastName ?? undefined, opts);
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
    form.setValue(
      "eInvoiceReference",
      saved.eInvoiceReference ?? undefined,
      opts,
    );
    form.setValue("addressLine1", saved.addressLine1 ?? undefined, opts);
    form.setValue("addressLine2", saved.addressLine2 ?? undefined, opts);
    form.setValue("postalCode", saved.postalCode ?? undefined, opts);
    form.setValue("city", saved.city ?? undefined, opts);
    form.setValue("region", saved.region ?? undefined, opts);
    form.setValue("country", saved.country ?? undefined, opts);
    const invoice = invoiceAddressOf(saved.children);
    form.setValue(
      "invoiceName",
      invoice && invoice.name !== saved.name ? invoice.name : undefined,
      opts,
    );
    form.setValue("invoiceEmail", invoice?.email ?? undefined, opts);
    form.setValue(
      "invoiceAddressLine1",
      invoice?.addressLine1 ?? undefined,
      opts,
    );
    form.setValue(
      "invoiceAddressLine2",
      invoice?.addressLine2 ?? undefined,
      opts,
    );
    form.setValue("invoicePostalCode", invoice?.postalCode ?? undefined, opts);
    form.setValue("invoiceCity", invoice?.city ?? undefined, opts);
    form.setValue("invoiceCountry", invoice?.country ?? undefined, opts);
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

  // Somebody who came to add the invoice address starts typing there.
  const filledId = saved?.id;
  useEffect(() => {
    if (toInvoice && filledId) {
      requestAnimationFrame(() => form.setFocus("invoiceAddressLine1"));
    }
  }, [toInvoice, filledId, form]);

  const openPartner = (): void => {
    if (navigation.canGoBack) {
      navigation.pop();
      return;
    }
    if (partnerId) {
      navigation.push(getDefinition.GET, { urlPathParams: { partnerId } });
    }
  };

  useOpenSaved(data?.partner.id, openPartner);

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
        <DetailGrid>
          {[
            [t("fields.email.label"), data.partner.email],
            [t("fields.phone.label"), data.savedPhone],
            [t("widget.sectionAddress"), data.savedAddress],
            [t(PartnerAddressType.INVOICE), data.savedInvoiceAddress],
          ].map(([label, value]) =>
            label && value ? (
              <DetailField key={label} label={label} value={value} />
            ) : null,
          )}
        </DetailGrid>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      title={saved?.name ?? t("update.title")}
      description={t("update.description")}
      backButton={backButton}
      stickyPrimaryAction
      className="@3xl/page:[&_[data-form-footer]]:sticky @3xl/page:[&_[data-form-footer]]:bg-card"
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
      <PartnerFormFields
        fields={field.children}
        nameField={
          <TextFieldWidget
            fieldName="name"
            field={withValue(field.children.name, undefined, null)}
          />
        }
        companyId={saved?.companyId}
        filled={
          saved && {
            invoice:
              toInvoice || invoiceAddressOf(saved.children) !== undefined,
            terms: Boolean(
              saved.defaultCurrency ||
              saved.customerPaymentTermsDays !== null ||
              saved.vendorPaymentTermsDays !== null ||
              saved.pricelistId ||
              saved.customerPaymentTermsId ||
              saved.vendorPaymentTermsId ||
              saved.iban ||
              saved.bic,
            ),
            more: Boolean(
              saved.code ||
              saved.website ||
              saved.language ||
              saved.taxId ||
              saved.registrationNumber ||
              saved.eInvoiceReference ||
              saved.notes ||
              saved.tags.length > 0,
            ),
          }
        }
      />
    </AdminForm>
  );
}

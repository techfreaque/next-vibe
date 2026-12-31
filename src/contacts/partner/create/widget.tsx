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
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CountrySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/country-select-field/widget";
import { EmailFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/email-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";

import { PartnerKind } from "../../enum";
import { PartnerFormFields } from "../shared/form-fields";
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
  const pickCompanyId = form.watch("companyId");

  const parentId = form.watch("parentId");
  const { getValues, setValue } = form;
  useEffect(() => {
    if (!getValues("kind")) {
      setValue("kind", PartnerKind.PERSON);
    }
    if (getValues("isCustomer") === undefined && !parentId) {
      setValue("isCustomer", getValues("isVendor") !== true);
    }
  }, [getValues, parentId, setValue]);

  // Most customers sit in the company's own country.
  const homeCountry = useWorkspaceCompany()?.companies.find(
    ({ id }) => id === pickCompanyId,
  )?.country;
  const suggestedFor = useRef<string | undefined>(undefined);
  useEffect(() => {
    // Once per company, so a cleared country stays empty.
    if (homeCountry && suggestedFor.current !== pickCompanyId) {
      suggestedFor.current = pickCompanyId;
      if (!getValues("country")) {
        setValue("country", homeCountry);
      }
    }
  }, [homeCountry, pickCompanyId, getValues, setValue]);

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
      navigation.replace(def.default.GET, { urlPathParams: { partnerId: id } }),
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

  useOpenSaved(created?.id, openPartner);

  if (data !== undefined) {
    return (
      <AdminForm
        title={data.partner.name}
        description={data.partner.email ?? undefined}
        backButton={backButton}
        secondaryActions={
          data.partner.parentId ? undefined : (
            <Button type="button" variant="outline" onClick={openList}>
              {t("widget.allContacts")}
            </Button>
          )
        }
        primaryAction={
          <Button
            type="button"
            // A person or address leads back to the contact it belongs to.
            onClick={
              data.partner.parentId && navigation.canGoBack
                ? (): void => navigation.pop()
                : openPartner
            }
          >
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
        <Div className="grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-x-3 gap-y-3 @lg:grid-cols-2">
          <Div className="col-span-2">
            <TextFieldWidget
              fieldName="name"
              field={withValue(field.children.name, undefined, null)}
            />
          </Div>
          <Div className="col-span-2">
            <EmailFieldWidget
              fieldName="email"
              field={withValue(field.children.email, undefined, null)}
            />
          </Div>
          <Div className="col-span-2">
            <AdminFormMore
              title={t("widget.sectionMore")}
              expanded={Boolean(
                form.formState.errors.addressLine1 ??
                form.formState.errors.postalCode ??
                form.formState.errors.city ??
                form.formState.errors.country ??
                form.formState.errors.vatNumber,
              )}
            >
              <Div className="col-span-full grid min-w-0 grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-3 @lg:grid-cols-2">
                <Div className="col-span-2">
                  <TextFieldWidget
                    fieldName="addressLine1"
                    field={withValue(
                      field.children.addressLine1,
                      undefined,
                      null,
                    )}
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
                <Div className="col-span-2 @lg:col-span-1">
                  <CountrySelectFieldWidget
                    fieldName="country"
                    field={withValue(field.children.country, undefined, null)}
                  />
                </Div>
                <Div className="col-span-2 @lg:col-span-1">
                  <TextFieldWidget
                    fieldName="vatNumber"
                    field={withValue(field.children.vatNumber, undefined, null)}
                  />
                </Div>
              </Div>
            </AdminFormMore>
          </Div>
        </Div>
      </AdminForm>
    );
  }

  return (
    <AdminForm
      stickyPrimaryAction
      title={t(parentId ? "widget.newForContact" : "create.title")}
      overrideTitle={Boolean(parentId)}
      description={parentId ? undefined : t("create.description")}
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
      <EntityPickerFieldWidget
        fieldName="companyId"
        field={field.children.companyId}
      />
      <PartnerFormFields
        fields={field.children}
        nameField={
          <TextFieldWidget
            fieldName="name"
            field={withValue(field.children.name, undefined, null)}
          />
        }
        companyId={pickCompanyId}
        compact
      />
    </AdminForm>
  );
}

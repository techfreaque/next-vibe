"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import {
  useWidgetForm,
  useWidgetIsInteractive,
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
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useRef } from "react";
import { z } from "zod";

import { PartnerRoleFilter } from "@/contacts/enum";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatRates,
} from "@/finance/document-vat-rates";

import type definition from "./definition";

const pickedCustomerSchema = z.object({
  name: z.string(),
  email: z.string().nullable(),
});

export function RecurringCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const companyId = form.watch("companyId");
  const currency = form.watch("currency");
  const taxRate = form.watch("lineTaxRate") ?? 0;
  const vatRates = useDocumentVatRates(companyId, interactive && !data);
  const usualRate = newLineVatRate(vatRates, []);
  const usualRateSet = useRef(false);
  useEffect(() => {
    if (usualRateSet.current || !vatRates.length) {
      return;
    }
    usualRateSet.current = true;
    if (!form.getFieldState("lineTaxRate").isDirty) {
      form.setValue("lineTaxRate", usualRate);
    }
  }, [form, usualRate, vatRates.length]);

  const pickCustomer = (): void => {
    void import("@/contacts/partner/list/definition").then((partners) =>
      navigation.push(partners.default.GET, {
        data: {
          ...(companyId ? { companyId } : {}),
          role: PartnerRoleFilter.CUSTOMER,
        },
        renderInModal: true,
        pickerCallback: (value) => {
          const picked = pickedCustomerSchema.safeParse(value);
          if (!picked.success) {
            return;
          }
          form.setValue("customerName", picked.data.name, {
            shouldDirty: true,
            shouldValidate: true,
          });
          form.setValue("customerEmail", picked.data.email ?? undefined, {
            shouldDirty: true,
          });
        },
      }),
    );
  };

  return (
    <AdminForm
      title={t("recurring.createTitle")}
      description={t("recurring.createDescription")}
      primaryAction={
        data ? null : (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "recurring.newSchedule" }}
          />
        )
      }
    >
      {data ? (
        <ResultBanner variant="success" title={t("recurring.createSuccess")}>
          {interactive && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                void import("../list/definition").then((list) =>
                  navigation.push(list.default.GET, {
                    data: companyId ? { companyId } : undefined,
                  }),
                );
              }}
            >
              {t("recurring.listTitle")}
            </Button>
          )}
        </ResultBanner>
      ) : (
        <>
          <AdminFormSection title={t("fields.customerName")} columns={2}>
            <EntityPickerFieldWidget
              fieldName="companyId"
              field={field.children.companyId}
            />
            {interactive && (
              <Div className="col-span-full">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={pickCustomer}
                >
                  {t("recurring.pickCustomer")}
                </Button>
              </Div>
            )}
            <TextFieldWidget
              fieldName="customerName"
              field={field.children.customerName}
            />
            <EmailFieldWidget
              fieldName="customerEmail"
              field={field.children.customerEmail}
            />
          </AdminFormSection>
          <AdminFormSection title={t("recurring.whatSection")} columns={2}>
            <TextFieldWidget fieldName="title" field={field.children.title} />
            <TextFieldWidget
              fieldName="lineDescription"
              field={field.children.lineDescription}
            />
            <NumberFieldWidget
              fieldName="lineQuantity"
              presentation="quantity"
              field={field.children.lineQuantity}
            />
            <NumberFieldWidget
              fieldName="lineUnitPrice"
              presentation="money"
              currency={currency}
              field={field.children.lineUnitPrice}
            />
            <Div className="flex min-w-0 flex-col gap-2">
              <Span className="text-sm font-medium">
                {t("fields.lineTaxRate")}
              </Span>
              <DocumentVatPicker
                rates={vatRates}
                value={taxRate}
                label={t("fields.lineTaxRate")}
                manualLabel={t("recurring.otherRate")}
                onChange={(rate) =>
                  form.setValue("lineTaxRate", rate, { shouldDirty: true })
                }
              />
            </Div>
            <CurrencySelectFieldWidget
              fieldName="currency"
              field={field.children.currency}
            />
          </AdminFormSection>
          <AdminFormSection title={t("recurring.whenSection")} columns={2}>
            <SelectFieldWidget
              fieldName="frequency"
              field={field.children.frequency}
            />
            <NumberFieldWidget
              fieldName="dueDays"
              presentation="quantity"
              field={field.children.dueDays}
            />
            <TextFieldWidget
              fieldName="nextRunDate"
              field={field.children.nextRunDate}
            />
            <TextFieldWidget
              fieldName="endDate"
              field={field.children.endDate}
            />
          </AdminFormSection>
          <AdminFormSection title={t("recurring.afterSection")}>
            <BooleanFieldWidget
              fieldName="isEnabled"
              field={field.children.isEnabled}
            />
            <BooleanFieldWidget
              fieldName="autoIssue"
              field={field.children.autoIssue}
            />
            <BooleanFieldWidget
              fieldName="autoSendEmail"
              field={field.children.autoSendEmail}
            />
            <TextareaFieldWidget
              fieldName="notes"
              field={field.children.notes}
            />
          </AdminFormSection>
        </>
      )}
    </AdminForm>
  );
}

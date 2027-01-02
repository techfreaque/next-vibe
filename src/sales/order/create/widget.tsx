"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { AdminRecordDetail } from "next-vibe/unified-ui/_shared/admin-record-detail";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import { PartnerIdPicker } from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { useListPrices } from "@/finance/list-prices";
import { ProductDocumentLines } from "@/finance/product-document-lines";

import {
  salesLine,
  salesLinePreview,
  SalesLinesTotalBar,
} from "../shared/lines-total";
import type definition from "./definition";

export function SalesOrderCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const t = useWidgetTranslation<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const form = useWidgetForm<typeof definition.POST>();
  const lines = form?.watch("lines") ?? [];
  const currency = form?.watch("currency");
  const partnerId = form?.watch("partnerId");
  const companyId = form?.watch("companyId");

  const errors = form?.formState.errors;
  const workspace = useWorkspaceCompany();
  const denomination =
    currency ??
    workspace?.companies.find((company) => company.id === companyId)?.currency;
  const listPrice = useListPrices({
    companyId,
    partnerId: partnerId,
    currency: denomination,
    lines,
  });
  const money = (amount: number): string =>
    denomination
      ? formatMoney(amount, denomination, locale)
      : formatMoneyAmount(amount, locale);
  const back = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("orderCreate.widget.back")}
    </Button>
  ) : undefined;

  const created = data?.order;
  const openOrder = (orderId: string): void => {
    void import("../[orderId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { orderId } }),
    );
  };
  useOpenSaved(created?.id, openOrder);

  if (created) {
    return (
      <AdminForm
        title={created.orderNumber}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={() => openOrder(created.id)}>
            {t("orderCreate.widget.openOrder")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("orderCreate.success.title")}
          message={`${t("response.total")}: ${formatMoney(created.total, created.currency, locale)}`}
        />
      </AdminForm>
    );
  }

  return (
    <AdminRecordDetail
      wideBody
      title={t("orderCreate.title")}
      subtitle={t("orderCreate.description")}
      backButton={back}
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        {interactive ? (
          <DocumentField
            label={t("fields.partnerId.label")}
            error={errors?.partnerId?.message}
          >
            <PartnerIdPicker
              companyId={companyId}
              partnerId={partnerId}
              disabled={disabled}
              invalid={Boolean(errors?.partnerId)}
              onSelect={(id) =>
                form?.setValue("partnerId", id, {
                  shouldDirty: true,
                  shouldValidate: true,
                })
              }
            />
          </DocumentField>
        ) : (
          <EntityPickerFieldWidget
            fieldName="partnerId"
            field={field.children.partnerId}
          />
        )}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-3">
          <DateFieldWidget
            fieldName="commitmentDate"
            utcCalendarDay
            field={withValue(field.children.commitmentDate, undefined, null)}
          />
          <TextFieldWidget
            fieldName="customerReference"
            field={withValue(field.children.customerReference, undefined, null)}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
        </Div>
        <ProductDocumentLines
          lines={lines}
          errors={Array.isArray(errors?.lines) ? errors.lines : undefined}
          companyId={companyId}
          disabled={disabled}
          selling
          listPrice={listPrice}
          shaped
          money={money}
          lineTotal={(line) =>
            salesLinePreview(line, denomination ?? undefined).lineTotal
          }
          onChange={(next, typed) =>
            form?.setValue("lines", next.map(salesLine), {
              shouldDirty: typed,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />
        <AdminFormMore
          title={t("orderCreate.widget.more")}
          expanded={Boolean(
            errors?.deliveryPartnerId ??
            errors?.warehouseId ??
            errors?.projectId ??
            errors?.paymentTermsDays ??
            errors?.notes,
          )}
        >
          <EntityPickerFieldWidget
            fieldName="deliveryPartnerId"
            field={field.children.deliveryPartnerId}
            listData={companyId ? { companyId } : undefined}
          />
          <EntityPickerFieldWidget
            fieldName="projectId"
            field={field.children.projectId}
            listData={companyId ? { companyId } : undefined}
          />
          <EntityPickerFieldWidget
            fieldName="warehouseId"
            field={field.children.warehouseId}
            listData={companyId ? { companyId } : undefined}
          />
          <NumberFieldWidget
            fieldName="paymentTermsDays"
            presentation="quantity"
            field={withValue(field.children.paymentTermsDays, undefined, null)}
          />
          <Div className="@lg:col-span-2">
            <TextareaFieldWidget
              fieldName="notes"
              field={withValue(field.children.notes, undefined, null)}
            />
          </Div>
        </AdminFormMore>
        <SalesLinesTotalBar
          lines={lines}
          currency={denomination ?? undefined}
          listPrice={listPrice}
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "orderCreate.widget.submit" }}
          />
        </SalesLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

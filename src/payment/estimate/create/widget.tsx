"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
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
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useState } from "react";
import { useWatch } from "react-hook-form";

import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { useListPrices } from "@/finance/list-prices";
import {
  type ProductDocumentLine,
  ProductDocumentLines,
} from "@/finance/product-document-lines";
import {
  salesLinePreview,
  SalesLinesTotalBar,
} from "@/sales/order/shared/lines-total";

import type definition from "./definition";

/** A quote line always carries its VAT rate, and no discount of its own. */
function quoteLine(line: ProductDocumentLine): {
  productId?: string;
  description: string;
  quantity: number;
  unitPrice?: number;
  taxRate: number;
} {
  return {
    productId: line.productId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate ?? 0,
  };
}

export function EstimateCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();

  const form = useWidgetForm<typeof definition.POST>();
  const lines = useWatch({ control: form.control, name: "lines" }) ?? [];
  const disabled = useWidgetDisabled();
  const locale = useWidgetLocale();
  const [currency, companyId, partnerId] = useWatch({
    control: form.control,
    name: ["currency", "companyId", "partnerId"],
  });
  const interactive = useWidgetIsInteractive();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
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
  const money = (n: number): string =>
    denomination
      ? formatMoney(n, denomination, locale)
      : formatMoneyAmount(n, locale);
  // Who the quote is for; a quote started elsewhere may only carry a name.
  const [picked, setPicked] = useState<PickedCustomer>();
  const [typedName, typedEmail] = useWatch({
    control: form.control,
    name: ["customerName", "customerEmail"],
  });
  const contact = useApiQuery({
    endpoint: partnerDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: interactive && Boolean(partnerId) },
    logger,
    user,
  }).data;
  const customer = partnerId
    ? contact?.id === partnerId
      ? { name: contact.name, email: contact.email }
      : picked?.id === partnerId
        ? picked
        : undefined
    : typedName
      ? { name: typedName, email: typedEmail ?? null }
      : undefined;

  const handleSend = (estimateId: string): void => {
    void import("../[estimateId]/send/definition").then((send) =>
      navigation.push(send.default.POST, {
        urlPathParams: { estimateId },
        renderInModal: true,
      }),
    );
  };
  const handleView = (estimateId: string): void => {
    void import("../[estimateId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { estimateId } }),
    );
  };
  useOpenSaved(data?.estimate.id, handleView);

  if (data?.estimate) {
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t("post.response.success")}
          message={`${data.estimate.estimateNumber} · ${formatMoney(data.estimate.total, data.estimate.currency, locale)}`}
        >
          <Div className="flex flex-wrap gap-2">
            <Button
              size="sm"
              type="button"
              onClick={() => handleSend(data.estimate.id)}
            >
              {t("post.widget.send")}
            </Button>
            <Button
              size="sm"
              type="button"
              variant="outline"
              onClick={() => handleView(data.estimate.id)}
            >
              {t("post.widget.viewButton")}
            </Button>
          </Div>
        </ResultBanner>
      </WidgetShell>
    );
  }
  return (
    <AdminRecordDetail
      wideBody
      title={t("post.title")}
      subtitle={t("post.description")}
      backButton={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
          >
            <ChevronLeft className="h-4 w-4" />
            {t("post.widget.back")}
          </Button>
        ) : undefined
      }
    >
      <FormAlertWidget field={{}} />
      <Div className="flex w-full min-w-0 flex-col gap-6">
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={withValue(field.children.companyId, undefined, null)}
        />
        {interactive ? (
          <DocumentField label={t("partnerId.label")}>
            <CustomerPicker
              companyId={companyId}
              selected={customer}
              disabled={disabled}
              onSelect={(choice) => {
                setPicked(choice);
                form.setValue("partnerId", choice.id, {
                  shouldDirty: true,
                  shouldValidate: true,
                });
              }}
            />
          </DocumentField>
        ) : (
          <EntityPickerFieldWidget
            fieldName="partnerId"
            field={withValue(field.children.partnerId, undefined, null)}
          />
        )}
        <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-[2fr_1fr_1fr]">
          <Div className="min-w-0 @md:col-span-2 @2xl:col-span-1">
            <DocumentField label={t("title.label")}>
              <TextFieldWidget
                fieldName="title"
                field={{
                  ...withValue(field.children.title, undefined, null),
                  label: undefined,
                  description: undefined,
                }}
              />
            </DocumentField>
          </Div>
          <DocumentField label={t("validUntil.label")}>
            <DateFieldWidget
              fieldName="validUntil"
              utcCalendarDay
              field={{
                ...withValue(field.children.validUntil, undefined, null),
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>
          <DocumentField label={t("currency.label")}>
            <SelectFieldWidget
              fieldName="currency"
              field={{
                ...field.children.currency,
                label: undefined,
                description: undefined,
              }}
            />
          </DocumentField>
        </Div>
        <ProductDocumentLines
          lines={lines}
          errors={
            Array.isArray(form.formState.errors.lines)
              ? form.formState.errors.lines
              : undefined
          }
          companyId={companyId}
          disabled={disabled}
          selling
          discounts={false}
          maxLines={500}
          listPrice={listPrice}
          money={money}
          lineTotal={(line) =>
            salesLinePreview(line, denomination ?? undefined).lineTotal
          }
          onChange={(next, typed) =>
            form.setValue("lines", next.map(quoteLine), {
              shouldDirty: typed,
              shouldValidate: form.formState.isSubmitted,
            })
          }
        />
        <SectionGroup
          title={t("post.widget.more")}
          collapsible
          defaultOpen={false}
        >
          <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
            <TextFieldWidget
              fieldName="notes"
              field={withValue(field.children.notes, undefined, null)}
            />
            <TextFieldWidget
              fieldName="terms"
              field={withValue(field.children.terms, undefined, null)}
            />
          </Div>
        </SectionGroup>
        <SalesLinesTotalBar
          lines={lines}
          currency={denomination ?? undefined}
          listPrice={listPrice}
        >
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "post.widget.submit" }}
          />
        </SalesLinesTotalBar>
      </Div>
    </AdminRecordDetail>
  );
}

"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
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
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, type ReactNode, useState } from "react";
import { useWatch } from "react-hook-form";

import partnerDefinition from "@/contacts/partner/[partnerId]/get/definition";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentField } from "@/finance/document-form";
import { type LineShape, lineShape } from "@/finance/line-shape";
import { useListPrices } from "@/finance/list-prices";
import {
  type ProductDocumentLine,
  ProductDocumentLines,
} from "@/finance/product-document-lines";
import {
  salesLinePreview,
  SalesLinesTotalBar,
} from "@/sales/order/shared/lines-total";

import type definition from "../create/definition";
import type { estimateDraftFields } from "./draft-fields";

/** A quote line always carries its VAT rate, and no discount of its own. */
function quoteLine(line: ProductDocumentLine): {
  productId?: string;
  description: string;
  quantity: number;
  unitPrice?: number;
  taxRate: number;
} & Required<LineShape> {
  return {
    productId: line.productId,
    description: line.description,
    quantity: line.quantity,
    unitPrice: line.unitPrice,
    taxRate: line.taxRate ?? 0,
    ...lineShape(line),
  };
}

/** The form behind "New quote" and "Edit quote". */
export function EstimateDraftForm({
  fields,
  companyId,
  companyCurrency,
  companyPicker,
  title,
  subtitle,
  children,
}: {
  fields: Pick<
    (typeof definition.POST)["fields"]["children"],
    keyof typeof estimateDraftFields
  >;
  companyId: string | undefined;
  companyCurrency: string | null | undefined;
  companyPicker?: ReactNode;
  title: string;
  subtitle: string;
  /** The save button. */
  children: ReactNode;
}): JSX.Element {
  const navigation = useWidgetNavigation();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const lines = useWatch({ control: form.control, name: "lines" }) ?? [];
  const disabled = useWidgetDisabled();
  const locale = useWidgetLocale();
  const [currency, partnerId, typedName, typedEmail] = useWatch({
    control: form.control,
    name: ["currency", "partnerId", "customerName", "customerEmail"],
  });
  const interactive = useWidgetIsInteractive();
  const denomination = currency ?? companyCurrency;
  const listPrice = useListPrices({
    companyId,
    partnerId,
    currency: denomination,
    lines,
  });
  const money = (n: number): string =>
    denomination
      ? formatMoney(n, denomination, locale)
      : formatMoneyAmount(n, locale);
  // Who the quote is for; a quote started elsewhere may only carry a name.
  const [picked, setPicked] = useState<PickedCustomer>();
  const contact = useApiQuery({
    endpoint: partnerDefinition.GET,
    urlPathParams: { partnerId: partnerId ?? "" },
    options: { enabled: interactive && Boolean(partnerId) },
    logger: useWidgetLogger(),
    user: useWidgetUser(),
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

  return (
    <AdminRecordDetail
      wideBody
      title={title}
      subtitle={subtitle}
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
      <Div className="flex w-full min-w-0 flex-col gap-4 [&_input]:scroll-mt-24">
        <SalesLinesTotalBar
          placement="before"
          lines={lines}
          currency={denomination ?? undefined}
          listPrice={listPrice}
        >
          {children}
        </SalesLinesTotalBar>
        {companyPicker}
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
            field={withValue(fields.partnerId, undefined, null)}
          />
        )}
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
          shaped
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
        <AdminFormMore title={t("post.widget.more")}>
          <Div className="col-span-full flex min-w-0 flex-col gap-4">
            <Div className="grid min-w-0 gap-4 @md:grid-cols-2 @2xl:grid-cols-[2fr_1fr_1fr]">
              <Div className="min-w-0 @md:col-span-2 @2xl:col-span-1">
                <DocumentField label={t("title.label")}>
                  <TextFieldWidget
                    fieldName="title"
                    field={{
                      ...withValue(fields.title, undefined, null),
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
                    ...withValue(fields.validUntil, undefined, null),
                    label: undefined,
                    description: undefined,
                  }}
                />
              </DocumentField>
              <DocumentField label={t("currency.label")}>
                <SelectFieldWidget
                  fieldName="currency"
                  field={{
                    ...fields.currency,
                    label: undefined,
                    description: undefined,
                  }}
                />
              </DocumentField>
            </Div>
            <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
              <EntityPickerFieldWidget
                fieldName="projectId"
                field={withValue(fields.projectId, undefined, null)}
                listData={companyId ? { companyId } : undefined}
              />
            </Div>
            <Div className="grid min-w-0 gap-4 @md:grid-cols-2">
              <TextFieldWidget
                fieldName="notes"
                field={withValue(fields.notes, undefined, null)}
              />
              <TextFieldWidget
                fieldName="terms"
                field={withValue(fields.terms, undefined, null)}
              />
            </Div>
          </Div>
        </AdminFormMore>
      </Div>
    </AdminRecordDetail>
  );
}

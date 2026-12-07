"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Input } from "next-vibe/ui/components/input";
import { NumberInput } from "next-vibe/ui/components/number-input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetLocale,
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
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useMemo } from "react";

import billGetDefinition from "@/payment/bill/[billId]/get/definition";
import { BillStatus } from "@/payment/enum";

import type definition from "./definition";

type Line = NonNullable<
  (typeof definition.POST)["types"]["RequestOutput"]["lines"]
>[number];

const EMPTY_FREE_LINE: Line = {
  description: "",
  quantity: 1,
  unitPrice: 0,
  taxRate: 0,
};

/** Gross of a line as the server settles it (net and VAT rounded to cents). */
function lineGross(
  quantity: number,
  unitPrice: number,
  taxRate: number,
): number {
  const net = Math.round(quantity * unitPrice * 100) / 100;
  const vat = Math.round(net * taxRate * 100) / 100;
  return Math.round((net + vat) * 100) / 100;
}

export function VendorCreditCreateWidget({
  field,
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const data = useWidgetValue<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const lines = form?.watch("lines") ?? [];
  const companyId = form?.watch("companyId");
  const billId = form?.watch("originalBillId") ?? "";
  const currency = form?.watch("currency") ?? "EUR";

  const billOptions = useMemo(
    () => ({
      read: {
        urlPathParams: { billId },
        queryOptions: { enabled: billId !== "" },
      },
    }),
    [billId],
  );
  const billRead = useEndpoint(
    billGetDefinition,
    billOptions,
    logger,
    user,
  ).read;
  const bill = billRead?.data?.id === billId ? billRead.data : undefined;
  const companyList = useMemo(
    () => (companyId ? { companyId } : undefined),
    [companyId],
  );
  const billList = useMemo(
    () => (companyId ? { companyId, status: BillStatus.APPROVED } : undefined),
    [companyId],
  );

  const setLines = (next: Line[]): void => {
    form?.setValue("lines", next, { shouldDirty: true });
  };
  const billQuantity = (billLineId: string): number =>
    lines.find((line) => line.originalBillLineId === billLineId)?.quantity ?? 0;
  const setBillQuantity = (billLineId: string, quantity: number): void => {
    const rest = lines.filter((line) => line.originalBillLineId !== billLineId);
    setLines(
      quantity > 0
        ? [...rest, { originalBillLineId: billLineId, quantity }]
        : rest,
    );
  };
  const freeLines = lines.filter((line) => !line.originalBillLineId);
  const patchFree = (index: number, patch: Partial<Line>): void => {
    let position = -1;
    setLines(
      lines.map((line) => {
        if (line.originalBillLineId) {
          return line;
        }
        position += 1;
        return position === index ? { ...line, ...patch } : line;
      }),
    );
  };
  const removeFree = (index: number): void => {
    let position = -1;
    setLines(
      lines.filter((line) => {
        if (line.originalBillLineId) {
          return true;
        }
        position += 1;
        return position !== index;
      }),
    );
  };

  const back = navigation.canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => navigation.pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("create.widget.back")}
    </Button>
  ) : undefined;

  const created = data?.note;
  if (created) {
    const openNote = (): void => {
      void import("../[creditNoteId]/get/definition").then((def) =>
        navigation.push(def.default.GET, {
          urlPathParams: { creditNoteId: created.id },
        }),
      );
    };
    return (
      <AdminForm
        title={created.creditNoteNumber}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={openNote}>
            {t("create.widget.openNote")}
          </Button>
        }
      >
        <ResultBanner
          variant="success"
          title={t("create.success.title")}
          message={`${t("response.total")}: ${formatMoney(created.total, created.currency, locale)}. ${t("create.success.description")}`}
        />
      </AdminForm>
    );
  }

  const noteCurrency = bill?.currency ?? currency;

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      backButton={back}
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: "create.widget.submit" }}
        />
      }
    >
      <FormAlertWidget field={{}} />
      <AdminFormSection title={t("get.widget.document")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <TextFieldWidget
          fieldName="creditNoteNumber"
          field={withValue(field.children.creditNoteNumber, undefined, null)}
        />
        <DateFieldWidget
          fieldName="issueDate"
          utcCalendarDay
          field={withValue(field.children.issueDate, undefined, null)}
        />
        <EntityPickerFieldWidget
          fieldName="originalBillId"
          field={field.children.originalBillId}
          listData={billList}
        />
      </AdminFormSection>

      {billId === "" ? (
        <AdminFormSection title={t("get.widget.supplier")} columns={2}>
          <EntityPickerFieldWidget
            fieldName="vendorId"
            field={field.children.vendorId}
            listData={companyList}
          />
          <TextFieldWidget
            fieldName="supplierName"
            field={withValue(field.children.supplierName, undefined, null)}
          />
          <TextFieldWidget
            fieldName="supplierVatNumber"
            field={withValue(field.children.supplierVatNumber, undefined, null)}
          />
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
        </AdminFormSection>
      ) : null}

      {bill ? (
        <AdminFormSection title={t("create.widget.billLines")}>
          <Span className="text-sm font-medium">{bill.supplierName}</Span>
          <Span className="text-sm text-muted-foreground">
            {t("create.widget.emptyLinesHint")}
          </Span>
          {bill.lines.map((billLine) => (
            <Div
              key={billLine.id}
              className="grid grid-cols-2 items-center gap-2 rounded-sm border p-3 @2xl:grid-cols-[minmax(0,3fr)_repeat(2,minmax(0,1fr))_minmax(0,1.2fr)]"
            >
              <Span className="col-span-2 [overflow-wrap:anywhere] @2xl:col-span-1">
                {billLine.description}
              </Span>
              <Span className="text-sm tabular-nums text-muted-foreground">
                {t("get.widget.colQuantity")}: {billLine.quantity}
              </Span>
              <Span className="text-sm tabular-nums text-muted-foreground">
                {formatMoney(billLine.unitPrice, bill.currency, locale)}
              </Span>
              <NumberInput
                aria-label={t("create.widget.creditQuantity")}
                min={0}
                max={billLine.quantity}
                step={0.0001}
                locale={locale}
                value={billQuantity(billLine.id)}
                onChange={(quantity) => setBillQuantity(billLine.id, quantity)}
              />
            </Div>
          ))}
        </AdminFormSection>
      ) : null}

      <AdminFormSection title={t("create.widget.free")}>
        <EntityPickerFieldWidget
          fieldName="accountId"
          field={field.children.accountId}
          listData={companyList}
        />
        {freeLines.map((line, index) => (
          <Div
            // Lines have no id until saved; position is the identity here.
            // eslint-disable-next-line react/no-array-index-key
            key={index}
            className="grid grid-cols-2 gap-2 rounded-sm border p-3 @2xl:grid-cols-[minmax(0,3fr)_repeat(3,minmax(0,1fr))_auto]"
          >
            <Div className="col-span-2 @2xl:col-span-1">
              <Input
                aria-label={t("fields.description.label")}
                placeholder={t("fields.description.placeholder")}
                value={line.description ?? ""}
                onChangeText={(description) =>
                  patchFree(index, { description })
                }
              />
            </Div>
            <NumberInput
              aria-label={t("fields.quantity.label")}
              min={0}
              step={0.0001}
              locale={locale}
              value={line.quantity}
              onChange={(quantity) => patchFree(index, { quantity })}
            />
            <NumberInput
              aria-label={t("fields.unitPrice.label")}
              min={0}
              step={0.01}
              locale={locale}
              value={line.unitPrice ?? 0}
              onChange={(unitPrice) => patchFree(index, { unitPrice })}
            />
            <NumberInput
              aria-label={t("fields.taxRate.label")}
              min={0}
              max={1}
              step={0.01}
              locale={locale}
              value={line.taxRate ?? 0}
              onChange={(taxRate) => patchFree(index, { taxRate })}
            />
            <Div className="col-span-2 flex items-center justify-between gap-2 @2xl:col-span-1 @2xl:flex-col @2xl:items-end">
              <Span className="text-sm tabular-nums">
                {formatMoney(
                  lineGross(
                    line.quantity,
                    line.unitPrice ?? 0,
                    line.taxRate ?? 0,
                  ),
                  noteCurrency,
                  locale,
                )}
              </Span>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="text-destructive"
                onClick={() => removeFree(index)}
              >
                {t("create.widget.removeLine")}
              </Button>
            </Div>
          </Div>
        ))}
        <Button
          type="button"
          variant="outline"
          className="self-start"
          onClick={() => setLines([...lines, EMPTY_FREE_LINE])}
        >
          {t("create.widget.addLine")}
        </Button>
      </AdminFormSection>
      <TextareaFieldWidget
        fieldName="reason"
        field={withValue(field.children.reason, undefined, null)}
      />
    </AdminForm>
  );
}

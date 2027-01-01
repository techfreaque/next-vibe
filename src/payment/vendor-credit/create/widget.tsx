"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { withValue } from "next-vibe/unified-ui/_shared/field-helpers";
import {
  formatMoney,
  formatQuantity,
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
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { useOpenSaved } from "next-vibe/unified-ui/hooks/use-open-saved";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { scopedTranslation as numberCopy } from "next-vibe/unified-ui/widgets/form-fields/i18n";
import { DecimalInput } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-input";
import { decimalInputText } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-value";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useState } from "react";
import { z } from "zod";

import { AccountFieldWidget } from "@/chart-of-accounts/account/account-field";
import {
  CustomerPicker,
  type PickedCustomer,
} from "@/contacts/partner/shared/customer-picker";
import { DocumentDraftLines } from "@/finance/document-draft-lines";
import { DocumentField } from "@/finance/document-form";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import {
  newLineVatRate,
  useDocumentVatRates,
} from "@/finance/document-vat-rates";
import billGetDefinition from "@/payment/bill/[billId]/get/definition";
import { billDateToday } from "@/payment/bill/create/dates";
import { BillRuns } from "@/payment/bill/payment-batch/bill-runs";
import { creditLinesForAmount } from "@/payment/credit-note/create/amount-lines";
import { scopedTranslation as customerCreditCopy } from "@/payment/credit-note/create/i18n";
import { BillStatus } from "@/payment/enum";
import {
  calculateSettledTaxLine,
  LINE_SETTLEMENT_V1,
} from "@/tax/line-settlement";

import type definition from "./definition";

type Line = NonNullable<
  (typeof definition.POST)["types"]["RequestOutput"]["lines"]
>[number];

const CREDIT_MODES = ["amount", "items", "full"] as const;
type CreditMode = (typeof CREDIT_MODES)[number];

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
  const interactive = useWidgetIsInteractive();
  const disabled = useWidgetDisabled();
  const lines = form?.watch("lines") ?? [];
  const companyId = form?.watch("companyId");
  const issueDate = form?.watch("issueDate");
  const supplierName = form?.watch("supplierName");
  const supplierVatNumber = form?.watch("supplierVatNumber");
  const vatRates = useDocumentVatRates(companyId, interactive && !disabled);
  // Lines carry no id until saved: removing one starts their inputs afresh.
  const [removals, setRemovals] = useState(0);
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
  // Goods from an order went through stock, so their credit names the lines.
  const [chosenMode, setChosenMode] = useState<CreditMode>();
  const [asked, setAsked] = useState<number>();
  const mode: CreditMode | undefined =
    interactive && bill
      ? (chosenMode ?? (bill.purchaseOrderId ? "items" : "amount"))
      : undefined;
  const { t: tCredit } = customerCreditCopy.scopedT(locale);
  const { t: numberT } = numberCopy.scopedT(locale);
  const companyList = useMemo(
    () => (companyId ? { companyId } : undefined),
    [companyId],
  );

  useEffect(() => {
    if (interactive && form && !data?.note && !issueDate) {
      form.setValue("issueDate", billDateToday());
    }
  }, [data?.note, form, interactive, issueDate]);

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
  // Without a bill the form opens with one empty line, ready to type.
  const emptyLine: Line = {
    description: "",
    quantity: 1,
    unitPrice: 0,
    taxRate: newLineVatRate(vatRates, []),
  };
  const entered = lines.filter((line) => !line.originalBillLineId);
  const freeLines =
    entered.length > 0 || billId !== "" || !interactive ? entered : [emptyLine];
  const setFreeLines = (next: Line[]): void => {
    setLines([...lines.filter((line) => line.originalBillLineId), ...next]);
  };
  const patchFree = (index: number, patch: Partial<Line>): void => {
    setFreeLines(
      freeLines.map((line, position) =>
        position === index ? { ...line, ...patch } : line,
      ),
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
  const openNote = (creditNoteId: string): void => {
    void import("../[creditNoteId]/get/definition").then((def) =>
      navigation.replace(def.default.GET, { urlPathParams: { creditNoteId } }),
    );
  };
  useOpenSaved(created?.id, openNote);

  if (created) {
    return (
      <AdminForm
        title={created.creditNoteNumber}
        backButton={back}
        primaryAction={
          <Button type="button" onClick={() => openNote(created.id)}>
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
  const money = (amount: number): string =>
    formatMoney(amount, noteCurrency, locale);
  const billGross = (bill?.lines ?? []).reduce(
    (sum, line) =>
      sum +
      calculateSettledTaxLine({
        quantity: billQuantity(line.id),
        unitPrice: line.unitPrice,
        taxRate: line.taxRate,
      }).lineTotal,
    0,
  );
  const rawTotal = freeLines.reduce(
    (sum, line) =>
      sum +
      calculateSettledTaxLine({
        quantity: line.quantity,
        unitPrice: line.unitPrice ?? 0,
        taxRate: line.taxRate ?? 0,
      }).lineTotal,
    billGross,
  );
  const total = Math.round(rawTotal * 100) / 100;
  const creditable = bill
    ? (bill.creditableAmount ??
      Math.max(0, Math.round((bill.total - bill.amountCredited) * 100) / 100))
    : 0;
  const switchMode = (next: CreditMode): void => {
    setChosenMode(next);
    setAsked(undefined);
    setLines([]);
  };
  const creditAmount = (value: number | undefined): void => {
    setAsked(value);
    setLines(
      bill && value !== undefined && value > 0
        ? creditLinesForAmount(
            value,
            { lines: bill.lines, lineSettlement: LINE_SETTLEMENT_V1 },
            tCredit("post.widget.amountLine", {
              reference: bill.billNumber ?? "",
            }),
          ).map((line) => ({ ...line, taxRate: line.taxRate / 100 }))
        : [],
    );
  };
  const billCreditable =
    !bill ||
    bill.status === BillStatus.APPROVED ||
    bill.status === BillStatus.PAID;
  const shownTotal = mode === "full" ? creditable : total;
  // No lines means the whole bill: only the chosen "full" may send that.
  const exceedsLineQuantity = bill?.lines.some(
    (line) => billQuantity(line.id) > line.quantity,
  );
  const ready =
    !interactive ||
    billId === "" ||
    (bill !== undefined &&
      billCreditable &&
      (mode === "full"
        ? creditable > 0
        : !exceedsLineQuantity && total > 0 && total <= creditable));
  const overLimit =
    mode !== undefined && mode !== "full" && total > creditable ? (
      <Span className="text-sm text-destructive" role="alert">
        {tCredit("post.widget.amountLimit", { amount: money(creditable) })}
      </Span>
    ) : undefined;

  const invalidCreditAmount = Number.isNaN(asked);

  const supplierMissing =
    form.formState.isSubmitted && billId === "" && !supplierName;
  const pickSupplier = (choice: PickedCustomer): void => {
    form?.setValue("vendorId", choice.id, { shouldDirty: true });
    form?.setValue("supplierName", choice.name, { shouldDirty: true });
    form?.setValue("supplierVatNumber", undefined);
  };
  const lineErrors = form?.formState.errors.lines;
  const showsError = (
    index: number,
    key: "description" | "quantity" | "unitPrice" | "taxRate",
  ): boolean => {
    const line = freeLines[index];
    return Boolean(line && lineErrors?.[lines.indexOf(line)]?.[key]);
  };

  return (
    <AdminForm
      title={t("create.title")}
      description={t("create.description")}
      backButton={back}
      primaryAction={
        ready ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "create.widget.submit" }}
          />
        ) : (
          <Div className="flex flex-wrap items-center gap-2">
            <Button type="button" disabled>
              {t("create.widget.submit")}
            </Button>
            {billCreditable && mode !== "full" && !(total > 0) ? (
              <Span className="text-sm text-muted-foreground">
                {t("create.widget.needsAmount")}
              </Span>
            ) : null}
          </Div>
        )
      }
    >
      <AdminFormSection title={t("get.widget.document")} columns={2}>
        <EntityPickerFieldWidget
          fieldName="companyId"
          field={field.children.companyId}
        />
        <EntityPickerFieldWidget
          fieldName="originalBillId"
          field={{
            ...field.children.originalBillId,
            description: bill
              ? undefined
              : field.children.originalBillId.description,
          }}
          listData={companyList}
          showPrefilled
          selectedLabel={
            bill
              ? [bill.billNumber, bill.supplierName].filter(Boolean).join(", ")
              : undefined
          }
        />
        {billId === "" &&
          (interactive ? (
            <DocumentField
              label={t("fields.vendorId.label")}
              error={supplierMissing ? t("errors.supplierRequired") : undefined}
            >
              <CustomerPicker
                partnerRole="supplier"
                companyId={companyId}
                selected={
                  supplierName
                    ? { name: supplierName, email: supplierVatNumber ?? null }
                    : undefined
                }
                disabled={disabled}
                invalid={supplierMissing}
                onSelect={pickSupplier}
              />
            </DocumentField>
          ) : (
            <TextFieldWidget
              fieldName="supplierName"
              field={withValue(field.children.supplierName, undefined, null)}
            />
          ))}
        <TextFieldWidget
          fieldName="creditNoteNumber"
          field={{
            ...withValue(field.children.creditNoteNumber, undefined, null),
            description: undefined,
          }}
        />
        <DateFieldWidget
          fieldName="issueDate"
          utcCalendarDay
          localizedDate
          field={{
            ...withValue(field.children.issueDate, undefined, null),
            description: undefined,
          }}
        />
      </AdminFormSection>

      <BillRuns companyId={companyId} billIds={[billId]} effect="credit" />
      {bill && !billCreditable ? (
        <ResultBanner variant="warning" title={t("errors.billNotCreditable")} />
      ) : null}
      {bill && mode ? (
        <Div className="flex flex-col gap-4">
          <Div className="flex flex-wrap gap-2">
            {CREDIT_MODES.filter(
              (option) => option !== "full" || creditable === bill.total,
            ).map((option) => (
              <Button
                key={option}
                type="button"
                size="sm"
                variant={mode === option ? "default" : "outline"}
                aria-pressed={mode === option}
                disabled={disabled}
                onClick={() => {
                  if (mode !== option) {
                    switchMode(option);
                  }
                }}
              >
                {tCredit(`post.widget.modes.${option}`)}
              </Button>
            ))}
          </Div>
          {mode === "amount" ? (
            <Div className="flex max-w-xs flex-col gap-2">
              <Label htmlFor="supplier-credit-amount">
                {t("create.widget.amountQuestion")}
              </Label>
              <DecimalInput
                id="supplier-credit-amount"
                value={asked}
                locale={locale}
                presentation="money"
                currency={noteCurrency}
                disabled={disabled}
                aria-invalid={invalidCreditAmount || total > creditable}
                aria-describedby="supplier-credit-amount-hint"
                onChange={(value) => creditAmount(value)}
                onClear={() => creditAmount(undefined)}
              />
              <Div id="supplier-credit-amount-hint">
                {invalidCreditAmount ? (
                  <Span className="text-sm text-destructive" role="alert">
                    {numberT("numberFormat", {
                      example: decimalInputText(23.8, locale, "money", true),
                    })}
                  </Span>
                ) : (
                  (overLimit ?? (
                    <Span className="text-sm text-muted-foreground">
                      {tCredit("post.widget.amountLabel", {
                        label: tCredit("post.widget.available"),
                        amount: money(creditable),
                      })}
                    </Span>
                  ))
                )}
              </Div>
            </Div>
          ) : null}
        </Div>
      ) : null}
      {bill && (mode === "items" || !mode) ? (
        <AdminFormSection title={t("create.widget.billLines")}>
          <Span className="text-sm text-muted-foreground">
            {t("create.widget.emptyLinesHint")}
          </Span>
          {bill.lines.map((billLine) => {
            const credit = billQuantity(billLine.id);
            const tooMany = credit > billLine.quantity;
            return (
              <Div
                key={billLine.id}
                className="grid grid-cols-[minmax(0,1fr)_7rem] items-end gap-x-3 gap-y-1 border-b pb-3 last:border-b-0 last:pb-0 @2xl:grid-cols-[minmax(0,3fr)_minmax(6rem,1fr)_minmax(5rem,1fr)]"
              >
                <Div className="flex min-w-0 flex-col">
                  <Span className="[overflow-wrap:anywhere]">
                    {billLine.description}
                  </Span>
                  <Span className="text-sm tabular-nums text-muted-foreground">
                    {`${formatQuantity(billLine.quantity, locale)} × ${money(billLine.unitPrice)}`}
                  </Span>
                </Div>
                <Div className="flex w-full max-w-36 min-w-0 flex-col gap-1">
                  <Span className="text-sm text-muted-foreground">
                    {t("create.widget.creditQuantity")}
                  </Span>
                  <DecimalInput
                    presentation="quantity"
                    aria-label={`${t("create.widget.creditQuantity")}: ${billLine.description}`}
                    aria-invalid={tooMany}
                    disabled={disabled}
                    locale={locale}
                    value={credit || undefined}
                    onChange={(quantity) =>
                      setBillQuantity(billLine.id, quantity)
                    }
                    onClear={() => setBillQuantity(billLine.id, 0)}
                  />
                </Div>
                {credit > 0 && !tooMany && (
                  <Span className="col-start-2 text-right text-sm font-medium tabular-nums @2xl:col-start-auto @2xl:pb-2">
                    {money(
                      calculateSettledTaxLine({
                        quantity: credit,
                        unitPrice: billLine.unitPrice,
                        taxRate: billLine.taxRate,
                      }).lineTotal,
                    )}
                  </Span>
                )}
                {tooMany ? (
                  <Span className="col-span-2 text-sm text-destructive @2xl:col-span-3">
                    {t("create.widget.quantityLimit", {
                      quantity: formatQuantity(billLine.quantity, locale),
                    })}
                  </Span>
                ) : null}
              </Div>
            );
          })}
        </AdminFormSection>
      ) : null}

      {billId === "" || mode === "items" ? (
        <AdminFormMore
          title={t(bill ? "create.widget.free" : "fields.lines.label")}
          expanded={!bill || freeLines.length > 0}
        >
          <DocumentDraftLines
            locale={locale}
            disabled={disabled}
            maxLines={200 - (lines.length - entered.length)}
            framed={false}
            labels={{
              title: "",
              description: t("fields.description.label"),
              descriptionPlaceholder: t("fields.description.placeholder"),
              quantity: t("fields.quantity.label"),
              unitPrice: t("fields.unitPrice.label"),
              taxRate: t("fields.taxRate.label"),
              total: t("response.total"),
              add: t("create.widget.addLine"),
              remove: t("create.widget.removeLine"),
              empty: "",
            }}
            rows={freeLines.map((line, index) => {
              const gross = calculateSettledTaxLine({
                quantity: line.quantity,
                unitPrice: line.unitPrice ?? 0,
                taxRate: line.taxRate ?? 0,
              }).lineTotal;
              const taxControl = (
                <DocumentVatPicker
                  rates={vatRates}
                  value={line.taxRate ?? 0}
                  label={t("fields.taxRate.label")}
                  manualLabel={t("create.widget.otherRate")}
                  disabled={disabled}
                  invalid={showsError(index, "taxRate")}
                  onChange={(taxRate) => patchFree(index, { taxRate })}
                />
              );
              return {
                id: `${removals}-${index}`,
                description: line.description ?? "",
                quantity: line.quantity,
                unitPrice: line.unitPrice ?? 0,
                taxRate: line.taxRate ?? 0,
                taxControl,
                formattedTotal: Number.isFinite(gross) ? money(gross) : "",
                errors: {
                  description: showsError(index, "description"),
                  quantity: showsError(index, "quantity"),
                  unitPrice: showsError(index, "unitPrice"),
                  taxRate: showsError(index, "taxRate"),
                },
              };
            })}
            onDescription={(index, description) =>
              patchFree(index, { description })
            }
            onNumber={(index, key, value) => patchFree(index, { [key]: value })}
            onAdd={() =>
              setFreeLines([
                ...freeLines,
                { ...emptyLine, taxRate: newLineVatRate(vatRates, freeLines) },
              ])
            }
            onRemove={(index) => {
              setRemovals(removals + 1);
              setFreeLines(freeLines.toSpliced(index, 1));
            }}
          />
          {freeLines.length > 0 || !interactive ? (
            <AccountFieldWidget
              fieldName="accountId"
              field={{ ...field.children.accountId, schema: z.uuid() }}
              prefer={["EXPENSE"]}
              presentation="cost"
            />
          ) : null}
        </AdminFormMore>
      ) : null}
      {shownTotal > 0 ? (
        <Div className="flex items-baseline justify-end gap-3 border-t pt-3">
          <Span className="text-sm text-muted-foreground">
            {t("response.total")}
          </Span>
          <Span className="text-lg font-semibold tabular-nums">
            {money(shownTotal)}
          </Span>
        </Div>
      ) : null}
      {mode === "items" ? overLimit : null}
      <AdminFormMore
        title={t("fields.reason.label")}
        expanded={Boolean(form.watch("reason") || form.formState.errors.reason)}
      >
        <TextareaFieldWidget
          fieldName="reason"
          field={{
            ...withValue(field.children.reason, undefined, null),
            label: undefined,
          }}
        />
      </AdminFormMore>
      {billId === "" ? (
        <AdminFormMore title={t("create.widget.more")}>
          <CurrencySelectFieldWidget
            fieldName="currency"
            field={withValue(field.children.currency, undefined, null)}
          />
          <TextFieldWidget
            fieldName="supplierVatNumber"
            field={withValue(field.children.supplierVatNumber, undefined, null)}
          />
        </AdminFormMore>
      ) : null}
    </AdminForm>
  );
}

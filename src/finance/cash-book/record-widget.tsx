"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
import { FormField } from "next-vibe/ui/components/form/form";
import { Label } from "next-vibe/ui/components/label";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { AdminFormMore } from "next-vibe/unified-ui/widgets/containers/admin-form/more";
import {
  AdminForm,
  AdminFormSection,
} from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { getTheme } from "next-vibe/unified-ui/widgets/form-fields/_shared/constants";
import { FieldFrame } from "next-vibe/unified-ui/widgets/form-fields/_shared/field-frame";
import { getFieldStyleClassName } from "next-vibe/unified-ui/widgets/form-fields/_shared/styling";
import { getFieldValidationState } from "next-vibe/unified-ui/widgets/form-fields/_shared/validation";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { CurrencySelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/currency-select-field/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { EntityPickerFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/entity-picker-field/widget";
import { DecimalTextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/decimal-text-widget";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useEffectEvent, useRef, useState } from "react";

import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import billDefinition from "@/payment/bill/[billId]/get/definition";
import { BillRuns, useBillRuns } from "@/payment/bill/payment-batch/bill-runs";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import invoiceDefinition from "@/payment/invoice/[invoiceId]/get/definition";
import { cashLimitOn } from "@/tax/compliance/profiles";

import definition from "./definition";
import { CashAction } from "./enum";
import { nextAccountCode } from "./model";
import { Opening, Voucher } from "./widget";

function deskKey(item: { code: string; currency: string }): string {
  return `${item.code}:${item.currency}`;
}

/** A choice out of the cash book that says under the box when it is missing. */
function CashChoice({
  name,
  label,
  value,
  placeholder,
  choices,
  onChoose,
}: {
  name: "code" | "accountCode";
  label: string;
  value: string;
  placeholder: string;
  choices: readonly { value: string; label: string }[];
  onChoose: (value: string) => void;
}): JSX.Element | null {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const theme = getTheme(undefined);
  if (!form) {
    return null;
  }
  return (
    <FormField
      control={form.control}
      name={name}
      render={({ fieldState }) => {
        const styles = getFieldStyleClassName(
          getFieldValidationState(value, fieldState.error, true),
          theme,
        );
        return (
          <FieldFrame
            label={label}
            required
            theme={theme}
            styles={styles}
            validationMessage={fieldState.error ? placeholder : undefined}
            t={t}
          >
            {(accessibility) => (
              <Select value={value} onValueChange={onChoose}>
                <SelectTrigger
                  {...accessibility}
                  className={cn(styles.inputClassName, "h-10")}
                >
                  <SelectValue placeholder={placeholder} />
                </SelectTrigger>
                <SelectContent>
                  {choices.map((choice) => (
                    <SelectItem key={choice.value} value={choice.value}>
                      {choice.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </FieldFrame>
        );
      }}
    />
  );
}

/** Open a cash desk, or write down one payment in or out. */
export function CashBookRecordWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const workspaceCompany = useToolCompanyId();
  const scope = form?.watch("companyId");
  const companyId = workspaceCompany ?? scope;
  const action = form?.watch("action");
  const opening = action === CashAction.OPEN;
  const accountCode = form?.watch("accountCode");
  const code = form?.watch("code");
  const currency = form?.watch("currency");
  const amount = form?.watch("amount");
  const evidence = form?.watch("evidence");
  const day = form?.watch("day");
  const billId = form?.watch("billId");
  const invoiceId = form?.watch("invoiceId");
  const [whole, setWhole] = useState(true);
  const result = useWidgetValue<typeof definition.POST>();
  const receipt =
    result && (!interactive || result.scopeCompanyId === companyId)
      ? result
      : undefined;
  const priorScope = useRef(companyId);
  const priorAction = useRef(action);
  // A value the form finds itself also takes back "missing" below the box.
  const fill = (
    name:
      | "accountCode"
      | "amount"
      | "code"
      | "counterparty"
      | "currency"
      | "evidence"
      | "reason",
    value: string,
  ): void => {
    form?.setValue(name, value, {
      shouldDirty: true,
      shouldValidate: form.formState.isSubmitted,
    });
  };
  const query = useApiQuery({
    endpoint: definition.GET,
    requestData: { companyId: companyId ?? "" },
    options: {
      enabled: interactive && Boolean(companyId) && !receipt,
      queryKey: `cash-book-accounts:${companyId ?? ""}`,
    },
    user,
    logger,
  });
  const book =
    query.data?.scopeCompanyId === companyId ? query.data : undefined;
  const desks = book?.desks ?? [];
  const accounts = book?.accounts.filter((account) =>
    opening
      ? account.cash && !desks.some((desk) => desk.accountCode === account.code)
      : !account.cash,
  );
  const limit = day
    ? cashLimitOn(
        book?.cashLimits ?? [],
        new Date(day).toISOString().slice(0, 10),
      )
    : undefined;
  // The limit is checked in euros: another currency needs the agreed total.
  const foreign = Boolean(currency) && currency !== "EUR";
  const paysWhole = !opening && whole && !foreign;

  const bill = useApiQuery({
    endpoint: billDefinition.GET,
    urlPathParams: { billId: billId ?? "" },
    options: { enabled: interactive && Boolean(billId) && !receipt },
    user,
    logger,
  }).data;
  const invoice = useApiQuery({
    endpoint: invoiceDefinition.GET,
    urlPathParams: { invoiceId: invoiceId ?? "" },
    options: { enabled: interactive && Boolean(invoiceId) && !receipt },
    user,
    logger,
  }).data;
  const picked =
    action === CashAction.OUT && bill && bill.id === billId
      ? {
          id: bill.id,
          number: bill.billNumber,
          partner: bill.supplierName,
          open: bill.openAmount,
        }
      : action === CashAction.IN && invoice && invoice.id === invoiceId
        ? {
            id: invoice.id,
            number: invoice.invoiceNumber,
            partner: invoice.customerName,
            open: invoice.amountDue,
          }
        : undefined;
  // The document already says who, what for and how much.
  const fillFromDocument = useEffectEvent(() => {
    if (!form || !picked) {
      return;
    }
    const account = accounts?.find(({ settles }) => settles === action);
    fill("counterparty", picked.partner ?? "");
    fill("reason", picked.number ?? "");
    fill("amount", picked.open?.toFixed(2) ?? "");
    if (account) {
      fill("accountCode", account.code);
    }
    if (!form.getValues("evidence") && picked.number) {
      fill("evidence", picked.number);
    }
  });
  const documentId = picked?.id;
  useEffect(() => {
    if (documentId) {
      fillFromDocument();
    }
  }, [documentId]);

  useEffect(() => {
    if (!interactive || !form || receipt) {
      return;
    }
    if (priorScope.current !== companyId) {
      priorScope.current = companyId;
      form.reset({ companyId, action });
    }
    if (workspaceCompany && scope !== workspaceCompany) {
      form.setValue("companyId", workspaceCompany);
    }
    if (priorAction.current !== action) {
      priorAction.current = action;
      form.setValue("confirmed", false);
      form.resetField("accountCode");
      form.resetField("billId");
      form.resetField("invoiceId");
    }
    if (action && !form.getValues("day")) {
      const now = new Date();
      form.setValue(
        "day",
        new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate())),
      );
    }
  }, [action, companyId, form, interactive, receipt, scope, workspaceCompany]);

  useEffect(() => {
    if (interactive && form && limit && paysWhole && !receipt) {
      form.setValue("relationship", evidence);
      form.setValue("relationshipTotalEur", amount);
    }
  }, [amount, evidence, form, interactive, limit, paysWhole, receipt]);

  const onlyDesk = desks.length === 1 ? desks[0] : undefined;
  const deskToFill =
    interactive && action && !opening && !code ? onlyDesk : undefined;
  const fillDesk = useEffectEvent(
    (desk: { code: string; currency: string }) => {
      fill("code", desk.code);
      fill("currency", desk.currency);
    },
  );
  useEffect(() => {
    if (deskToFill) {
      fillDesk(deskToFill);
    }
  }, [deskToFill]);

  const onlyAccount = accounts?.length === 1 ? accounts[0]?.code : undefined;
  const companyCurrency = book?.currency;
  const fillsOpening = interactive && opening && !receipt;
  const fillEmpty = useEffectEvent(
    (name: "accountCode" | "currency", value: string) => {
      if (!form?.getValues(name)) {
        fill(name, value);
      }
    },
  );
  useEffect(() => {
    if (fillsOpening && onlyAccount) {
      fillEmpty("accountCode", onlyAccount);
    }
  }, [fillsOpening, onlyAccount]);
  useEffect(() => {
    if (fillsOpening && companyCurrency) {
      fillEmpty("currency", companyCurrency);
    }
  }, [companyCurrency, fillsOpening]);

  // The count is its own receipt: nobody has to make up a number for it.
  const countDay = day ? new Date(day).toISOString().slice(0, 10) : undefined;
  useEffect(() => {
    if (form && interactive && opening && !receipt && code && countDay) {
      form.setValue("evidence", `${code}-${countDay}`);
    }
  }, [code, countDay, form, interactive, opening, receipt]);
  const inRun =
    useBillRuns(companyId, [action === CashAction.OUT ? billId : undefined])
      .length > 0;

  const createCashAccount = (): void => {
    void import("@/chart-of-accounts/account/create/definition").then((m) =>
      push(m.default.POST, {
        renderInModal: true,
        popNavigationOnSuccess: 1,
        onSuccessCallback: () => {
          void query.refetch();
        },
        data: {
          companyId,
          type: AccountType.ASSET,
          subtype: AccountSubtype.CASH,
          code: nextAccountCode(book?.accounts ?? []),
          name: code ? `${t("openingSection")} ${code}` : t("openingSection"),
        },
      }),
    );
  };

  const chosenDesk = desks.find(
    (item) => item.code === code && item.currency === currency,
  );

  return (
    <AdminForm
      title={t(opening ? "actions.open" : "record")}
      overrideTitle={opening}
      description={
        receipt ? undefined : t(opening ? "openHelp" : "recordDescription")
      }
      primaryAction={
        interactive && !receipt && action ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: opening ? "actions.open" : "submit" }}
            disabled={inRun}
          />
        ) : undefined
      }
      result={
        receipt ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant="success"
              title={
                receipt.replayed
                  ? t("replayed")
                  : receipt.voucher
                    ? t("saved")
                    : t("opened", { desk: receipt.desk.code })
              }
            >
              {interactive && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() =>
                    push(definition.GET, {
                      data: {
                        companyId: receipt.scopeCompanyId,
                        deskId: receipt.desk.id,
                      },
                    })
                  }
                >
                  {t("title")}
                </Button>
              )}
            </ResultBanner>
            {receipt.voucher ? (
              <Voucher voucher={receipt.voucher} desk={receipt.desk} />
            ) : (
              <Opening desk={receipt.desk} />
            )}
          </Div>
        ) : undefined
      }
    >
      {interactive && !receipt && (
        <>
          <AdminFormSection
            title={opening ? t("openingSection") : t("payment")}
            columns={2}
          >
            {!workspaceCompany && (
              <EntityPickerFieldWidget
                fieldName="companyId"
                field={children.companyId}
              />
            )}
            <SelectFieldWidget fieldName="action" field={children.action} />
            {action && opening && (
              <>
                <TextFieldWidget fieldName="code" field={children.code} />
                <CurrencySelectFieldWidget
                  fieldName="currency"
                  field={children.currency}
                />
              </>
            )}
            {action && !opening && (
              <CashChoice
                name="code"
                label={t("whichDesk")}
                value={chosenDesk ? deskKey(chosenDesk) : ""}
                placeholder={
                  desks.length > 0 ? t("chooseDesk") : t("emptyDesks")
                }
                choices={desks.map((desk) => ({
                  value: deskKey(desk),
                  label: `${desk.code} (${desk.currency})`,
                }))}
                onChoose={(value) => {
                  const desk = desks.find((item) => deskKey(item) === value);
                  if (desk) {
                    fill("code", desk.code);
                    fill("currency", desk.currency);
                  }
                }}
              />
            )}
            {action === CashAction.OUT && (
              <EntityPickerFieldWidget
                fieldName="billId"
                field={children.billId}
                listData={{ companyId, status: BillStatus.APPROVED }}
              />
            )}
            {action === CashAction.IN && (
              <EntityPickerFieldWidget
                fieldName="invoiceId"
                field={children.invoiceId}
                listData={{ companyId, status: InvoiceStatus.OPEN }}
              />
            )}
            {billId && companyId ? (
              <Div className="@lg:col-span-2">
                <BillRuns
                  companyId={companyId}
                  billIds={[billId]}
                  effect="refused"
                />
              </Div>
            ) : null}
            {action && (
              <>
                <DateFieldWidget
                  fieldName="day"
                  field={children.day}
                  utcCalendarDay
                />
                <DecimalTextFieldWidget
                  fieldName="amount"
                  field={
                    opening
                      ? { ...children.amount, label: "openingAmount" }
                      : children.amount
                  }
                  suffix={currency}
                />
                {!opening && (
                  <>
                    <TextFieldWidget
                      fieldName="counterparty"
                      field={children.counterparty}
                    />
                    <TextFieldWidget
                      fieldName="reason"
                      field={children.reason}
                    />
                  </>
                )}
                <CashChoice
                  name="accountCode"
                  label={opening ? t("cashAccount") : t("counterAccount")}
                  value={accountCode ?? ""}
                  placeholder={t("chooseAccount")}
                  choices={(accounts ?? []).map((account) => ({
                    value: account.code,
                    label: `${account.code} ${account.name}`,
                  }))}
                  onChoose={(value) => fill("accountCode", value)}
                />
                {!opening && (
                  <TextFieldWidget
                    fieldName="evidence"
                    field={children.evidence}
                  />
                )}
              </>
            )}
          </AdminFormSection>
          {opening && accounts?.length === 0 && (
            <ResultBanner variant="info" title={t("noCashAccount")}>
              <Button
                type="button"
                size="sm"
                variant="outline"
                className="mt-2 self-start"
                onClick={createCashAccount}
              >
                {t("addCashAccount")}
              </Button>
            </ResultBanner>
          )}
          {action && opening && (
            <AdminFormMore title={t("acceptanceTitle")}>
              <TextFieldWidget
                fieldName="accountant"
                field={children.accountant}
              />
              <DateFieldWidget
                fieldName="acceptedOn"
                field={children.acceptedOn}
                utcCalendarDay
              />
              <TextFieldWidget
                fieldName="acceptanceReference"
                field={children.acceptanceReference}
              />
            </AdminFormMore>
          )}
          {action && !opening && (
            <>
              {limit && !foreign && (
                <Div className="flex items-start gap-2">
                  <Checkbox
                    id="cash-whole-amount"
                    checked={whole}
                    onCheckedChange={(checked) => setWhole(checked)}
                  />
                  <Label
                    htmlFor="cash-whole-amount"
                    className="flex flex-col gap-1 leading-snug"
                  >
                    <Span>{t("wholeAmount")}</Span>
                    <Span className="font-normal text-muted-foreground">
                      {t("wholeHint", {
                        amount: formatMoney(limit.amountEur, "EUR", locale),
                      })}
                    </Span>
                  </Label>
                </Div>
              )}
              {limit && !paysWhole && (
                <Div className="grid gap-4 @lg:grid-cols-2">
                  <TextFieldWidget
                    fieldName="relationship"
                    field={children.relationship}
                  />
                  <DecimalTextFieldWidget
                    fieldName="relationshipTotalEur"
                    field={children.relationshipTotalEur}
                    suffix="EUR"
                  />
                </Div>
              )}
              {action === CashAction.IN && book?.fiscalReceipts && (
                <TextFieldWidget
                  fieldName="fiscalReceipt"
                  field={children.fiscalReceipt}
                />
              )}
            </>
          )}
          {action && (
            <BooleanFieldWidget
              fieldName="confirmed"
              field={
                opening
                  ? children.confirmed
                  : {
                      ...children.confirmed,
                      label:
                        action === CashAction.IN && book?.fiscalReceipts
                          ? "confirmFiscal"
                          : "confirmVoucher",
                    }
              }
            />
          )}
        </>
      )}
    </AdminForm>
  );
}

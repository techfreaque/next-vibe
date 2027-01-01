"use client";

import { Button } from "next-vibe/ui/components/button";
import { Checkbox } from "next-vibe/ui/components/checkbox";
import { Div } from "next-vibe/ui/components/div";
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
    form.setValue("counterparty", picked.partner ?? undefined);
    form.setValue("reason", picked.number ?? undefined);
    form.setValue("amount", picked.open?.toFixed(2) ?? "");
    if (account) {
      form.setValue("accountCode", account.code);
    }
    if (!form.getValues("evidence") && picked.number) {
      form.setValue("evidence", picked.number);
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
  useEffect(() => {
    if (form && interactive && action && !opening && onlyDesk && !code) {
      form.setValue("code", onlyDesk.code);
      form.setValue("currency", onlyDesk.currency);
    }
  }, [action, code, form, interactive, onlyDesk, opening]);

  const onlyAccount = accounts?.length === 1 ? accounts[0]?.code : undefined;
  const companyCurrency = book?.currency;
  useEffect(() => {
    if (!form || !interactive || !opening || receipt) {
      return;
    }
    if (onlyAccount && !form.getValues("accountCode")) {
      form.setValue("accountCode", onlyAccount);
    }
    if (companyCurrency && !form.getValues("currency")) {
      form.setValue("currency", companyCurrency);
    }
  }, [companyCurrency, form, interactive, onlyAccount, opening, receipt]);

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
              <Div className="flex flex-col gap-1.5">
                <Label
                  htmlFor="cash-desk"
                  className="flex min-h-6 items-center"
                >
                  {t("whichDesk")}
                </Label>
                <Select
                  value={chosenDesk ? deskKey(chosenDesk) : ""}
                  onValueChange={(value) => {
                    const desk = desks.find((item) => deskKey(item) === value);
                    if (desk) {
                      form?.setValue("code", desk.code, { shouldDirty: true });
                      form?.setValue("currency", desk.currency, {
                        shouldDirty: true,
                      });
                    }
                  }}
                >
                  <SelectTrigger id="cash-desk" className="h-10">
                    <SelectValue
                      placeholder={
                        desks.length > 0 ? t("chooseDesk") : t("emptyDesks")
                      }
                    />
                  </SelectTrigger>
                  <SelectContent>
                    {desks.map((desk) => (
                      <SelectItem key={desk.id} value={deskKey(desk)}>
                        {`${desk.code} (${desk.currency})`}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </Div>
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
                <Div className="flex flex-col gap-1.5">
                  <Label
                    htmlFor="cash-account"
                    className="flex min-h-6 items-center"
                  >
                    {opening ? t("cashAccount") : t("counterAccount")}
                  </Label>
                  <Select
                    value={accountCode ?? ""}
                    onValueChange={(value) =>
                      form?.setValue("accountCode", value, {
                        shouldDirty: true,
                        shouldValidate: true,
                      })
                    }
                  >
                    <SelectTrigger id="cash-account" className="h-10">
                      <SelectValue placeholder={t("chooseAccount")} />
                    </SelectTrigger>
                    <SelectContent>
                      {(accounts ?? []).map((account) => (
                        <SelectItem key={account.id} value={account.code}>
                          {`${account.code} ${account.name}`}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Div>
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

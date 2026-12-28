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
import {
  useWidgetForm,
  useWidgetIsInteractive,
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
import { type JSX, useEffect, useRef, useState } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";

import definition from "./definition";
import { CashAction } from "./enum";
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
  // The limit is checked in euros: another currency needs the agreed total.
  const foreign = Boolean(currency) && currency !== "EUR";
  const paysWhole = !opening && whole && !foreign;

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
    if (interactive && form && paysWhole && !receipt) {
      form.setValue("relationship", evidence);
      form.setValue("relationshipTotalEur", amount);
    }
  }, [amount, evidence, form, interactive, paysWhole, receipt]);

  const onlyDesk = desks.length === 1 ? desks[0] : undefined;
  useEffect(() => {
    if (form && interactive && action && !opening && onlyDesk && !code) {
      form.setValue("code", onlyDesk.code);
      form.setValue("currency", onlyDesk.currency);
    }
  }, [action, code, form, interactive, onlyDesk, opening]);

  const chosenDesk = desks.find(
    (item) => item.code === code && item.currency === currency,
  );

  return (
    <AdminForm
      title={t("record")}
      description={opening ? t("openHelp") : t("recordDescription")}
      primaryAction={
        interactive && !receipt && action ? (
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "submit" }}
          />
        ) : undefined
      }
      result={
        receipt ? (
          <Div className="flex flex-col gap-4">
            <ResultBanner
              variant="success"
              title={t(receipt.replayed ? "replayed" : "saved")}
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
              <Div className="flex flex-col gap-1">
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
                        desks.length > 0 ? t("whichDesk") : t("emptyDesks")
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
                <Div className="flex flex-col gap-1">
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
                <TextFieldWidget
                  fieldName="evidence"
                  field={children.evidence}
                />
              </>
            )}
          </AdminFormSection>
          {action && opening && (
            <AdminFormSection title={t("acceptanceTitle")} columns={2}>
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
            </AdminFormSection>
          )}
          {action && !opening && (
            <>
              {!foreign && (
                <Div className="flex items-start gap-2">
                  <Checkbox
                    id="cash-whole-amount"
                    checked={whole}
                    onCheckedChange={(checked) => setWhole(checked === true)}
                  />
                  <Label
                    htmlFor="cash-whole-amount"
                    className="flex flex-col gap-1 leading-snug"
                  >
                    <Span>{t("wholeAmount")}</Span>
                    <Span className="font-normal text-muted-foreground">
                      {t("wholeHint")}
                    </Span>
                  </Label>
                </Div>
              )}
              {!paysWhole && (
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
              <AdminFormMore title={t("moreSection")}>
                <TextFieldWidget
                  fieldName="documentNumber"
                  field={children.documentNumber}
                />
                {action === CashAction.IN && (
                  <TextFieldWidget
                    fieldName="fiscalReceipt"
                    field={children.fiscalReceipt}
                  />
                )}
              </AdminFormMore>
            </>
          )}
          {action && (
            <BooleanFieldWidget
              fieldName="confirmed"
              field={
                opening
                  ? children.confirmed
                  : { ...children.confirmed, label: "confirmVoucher" }
              }
            />
          )}
        </>
      )}
    </AdminForm>
  );
}

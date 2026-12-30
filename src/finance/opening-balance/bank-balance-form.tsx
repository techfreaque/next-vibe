"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Button } from "next-vibe/ui/components/button";
import { DatePicker } from "next-vibe/ui/components/date-picker";
import { Details } from "next-vibe/ui/components/details";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import {
  RadioGroup,
  RadioGroupItem,
} from "next-vibe/ui/components/radio-group";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Summary } from "next-vibe/ui/components/summary";
import { P } from "next-vibe/ui/components/typography";
import {
  formatMoney,
  formatMoneyAmount,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { utcDayFromPickerDate } from "next-vibe/unified-ui/widgets/form-fields/date-field/calendar-date";
import { type JSX, type ReactNode, useState } from "react";

import accountList from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype } from "@/chart-of-accounts/enum";
import {
  ownerFundingKind,
  pickOwnerContributionAccount,
} from "@/chart-of-accounts/shared/owner-equity";
import { useWorkspaceCompany } from "@/companies/_shared/workspace-company-context";
import companyDefinition from "@/companies/[companyId]/get/definition";

import { scopedTranslation } from "./i18n";
import { centsToAmount, parseCents } from "./parse";

interface OpeningBankBalanceProps {
  companyId: string;
  pending: boolean;
  error?: string;
  onSave: (date: Date, trialBalance: string, amount: number) => Promise<void>;
}

export function OpeningBankBalance({
  saved,
  pending,
  error,
  onSave,
  companyId,
}: OpeningBankBalanceProps & { saved: boolean }): JSX.Element {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const navigation = useWidgetNavigation();
  const { t } = scopedTranslation.scopedT(locale);

  return (
    <BankBalanceFields
      companyId={companyId}
      pending={pending}
      error={error}
      onSave={onSave}
      locale={locale}
      logger={logger}
      user={user}
      saved={saved}
      receiptAction={
        <Button
          type="button"
          onClick={() => {
            void import("@/inventory/dashboard/definition").then(
              ({ default: inventory }) =>
                navigation.push(inventory.GET, { data: { companyId } }),
            );
          }}
        >
          {t("bank.stock")}
        </Button>
      }
    />
  );
}

export function BankBalanceFields({
  companyId,
  pending,
  error,
  onSave,
  locale,
  logger,
  user,
  saved,
  receiptAction,
  more,
  zeroAmountHint,
}: OpeningBankBalanceProps & {
  locale: CountryLanguage;
  logger: EndpointLogger;
  user: JwtPayloadType;
  saved?: boolean;
  receiptAction?: ReactNode;
  more?: string;
  zeroAmountHint?: string;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const companyCurrency = useWorkspaceCompany()?.companies.find(
    ({ id }) => id === companyId,
  )?.currency;
  const query = useApiQuery({
    endpoint: accountList.GET,
    requestData: { companyId, postableOnly: true, pageSize: 2000 },
    options: {},
    logger,
    user,
  });
  const companyRead = useApiQuery({
    endpoint: companyDefinition.GET,
    urlPathParams: { companyId },
    options: { enabled: !companyCurrency },
    logger,
    user,
  });
  const accounts = query.data?.accounts ?? [];
  const bankAccounts = accounts.filter(
    ({ subtype }) => subtype === AccountSubtype.BANK,
  );
  const ownerContribution = pickOwnerContributionAccount(accounts);
  const fundingAccounts = accounts.filter(
    ({ id, subtype }) =>
      id === ownerContribution?.id || subtype === AccountSubtype.SHARE_CAPITAL,
  );
  const [fundingId, setFundingId] = useState<string>();
  const contribution =
    fundingAccounts.find(({ id }) => id === fundingId) ??
    (fundingAccounts.length === 1 ? fundingAccounts[0] : ownerContribution) ??
    (more
      ? fundingAccounts.find(
          (account) => ownerFundingKind(account) === "additionalMoney",
        )
      : undefined);
  const [pickedBankId, setPickedBankId] = useState<string>();
  const [date, setDate] = useState<Date | undefined>(() => new Date());
  const [amount, setAmount] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const bank =
    bankAccounts.find(({ id }) => id === pickedBankId) ??
    (bankAccounts.length === 1 ? bankAccounts[0] : undefined);
  const cents = parseCents(amount);
  const validAmount =
    cents !== null &&
    (cents > 0 || (cents === 0 && Boolean(zeroAmountHint && amount.trim())));
  const amountError = submitted && !validAmount;
  const dateError = submitted && !date;
  const bankError = submitted && !bank;
  const fundingError = submitted && !contribution;

  const save = (): void => {
    setSubmitted(true);
    const day = utcDayFromPickerDate(date);
    if (
      !bank ||
      !contribution ||
      !day ||
      !validAmount ||
      cents === null ||
      pending
    ) {
      return;
    }
    const balance = centsToAmount(cents);
    void onSave(
      day,
      JSON.stringify([
        { accountCode: bank.code, debit: balance, credit: 0 },
        { accountCode: contribution.code, debit: 0, credit: balance },
      ]),
      balance,
    );
  };

  if (saved) {
    const currency =
      bank?.balanceCurrency ?? companyCurrency ?? companyRead.data?.currency;
    const savedAmount = currency
      ? formatMoney(centsToAmount(cents ?? 0), currency, locale)
      : formatMoneyAmount(centsToAmount(cents ?? 0), locale);
    return (
      <ResultBanner
        variant="success"
        title={t("bank.saved", { amount: savedAmount })}
        message={t("bank.next")}
      >
        {receiptAction}
      </ResultBanner>
    );
  }
  if (query.isLoading || (query.isFetching && !query.data)) {
    return <LoadingBlock />;
  }
  if (query.error) {
    return (
      <ResultBanner variant="danger" title={t("bank.loadError")}>
        <Button type="button" onClick={() => void query.refetch()}>
          {t("bank.retry")}
        </Button>
      </ResultBanner>
    );
  }
  if (!fundingAccounts.length || !bankAccounts.length) {
    return (
      <ResultBanner
        variant="info"
        title={t("bank.unavailable")}
        message={t("bank.unavailableHint")}
      />
    );
  }
  const funding =
    fundingAccounts.length > 1 ? (
      <Div className="flex flex-col gap-1">
        <P id="opening-bank-funding-label" className="text-sm font-medium">
          {t("bank.funding")}
        </P>
        <P
          id="opening-bank-funding-help"
          className="text-sm text-muted-foreground"
        >
          {t("bank.fundingHelp")}
        </P>
        <RadioGroup
          name="opening-bank-funding"
          aria-labelledby="opening-bank-funding-label"
          aria-describedby={
            fundingError
              ? "opening-bank-funding-help opening-bank-funding-error"
              : "opening-bank-funding-help"
          }
          value={contribution?.id ?? ""}
          onValueChange={setFundingId}
          disabled={pending}
          required
        >
          {fundingAccounts.map((account) => {
            const optionId = `opening-bank-funding-${account.id}`;
            return (
              <Label
                key={account.id}
                htmlFor={optionId}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-md border px-3 py-2 leading-snug"
              >
                <RadioGroupItem
                  id={optionId}
                  value={account.id}
                  className="shrink-0"
                />
                {t(`bank.${ownerFundingKind(account)}`, {
                  account: account.name,
                })}
              </Label>
            );
          })}
        </RadioGroup>
        {fundingError && (
          <P
            id="opening-bank-funding-error"
            role="alert"
            className="text-sm text-destructive"
          >
            {t("bank.chooseFunding")}
          </P>
        )}
      </Div>
    ) : null;
  return (
    <Div className="flex flex-col gap-4">
      <P className="text-sm text-muted-foreground">{t("bank.help")}</P>
      {bankAccounts.length > 1 && (
        <Div className="flex flex-col gap-1">
          <Label htmlFor="opening-bank-account">{t("bank.account")}</Label>
          <Select
            value={bank?.id}
            onValueChange={setPickedBankId}
            disabled={pending}
          >
            <SelectTrigger id="opening-bank-account" aria-invalid={bankError}>
              <SelectValue placeholder={t("bank.chooseAccount")} />
            </SelectTrigger>
            <SelectContent>
              {bankAccounts.map(({ id, name }) => (
                <SelectItem key={id} value={id}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          {bankError && (
            <P role="alert" className="text-sm text-destructive">
              {t("bank.chooseAccount")}
            </P>
          )}
        </Div>
      )}
      {!more && funding}
      <Div className="grid gap-3 @sm:grid-cols-2">
        <Div className="flex flex-col gap-1">
          <Label htmlFor="opening-bank-amount">{t("bank.amount")}</Label>
          <Input
            id="opening-bank-amount"
            keyboardType="decimal-pad"
            value={amount}
            onChangeText={setAmount}
            disabled={pending}
            aria-invalid={amountError}
            aria-describedby={
              amountError ? "opening-bank-amount-error" : undefined
            }
          />
          {amountError && (
            <P
              id="opening-bank-amount-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {zeroAmountHint ?? t("bank.amountError")}
            </P>
          )}
        </Div>
        <Div className="flex flex-col gap-1">
          <Label htmlFor="opening-bank-date">{t("bank.date")}</Label>
          <DatePicker
            id="opening-bank-date"
            locale={locale}
            value={date}
            onChange={setDate}
            disabled={pending}
            aria-invalid={dateError}
            aria-describedby={dateError ? "opening-bank-date-error" : undefined}
          />
          {dateError && (
            <P
              id="opening-bank-date-error"
              role="alert"
              className="text-sm text-destructive"
            >
              {t("bank.dateError")}
            </P>
          )}
        </Div>
      </Div>
      {funding && more && (
        <Details open={fundingError || undefined}>
          <Summary className="cursor-pointer py-2 text-sm font-medium">
            {more}
          </Summary>
          {funding}
        </Details>
      )}
      {error && (
        <P role="alert" className="text-sm text-destructive">
          {error}
        </P>
      )}
      <Button
        type="button"
        onClick={save}
        disabled={pending}
        className="min-h-11 @sm:self-start"
      >
        {t("bank.save")}
      </Button>
    </Div>
  );
}

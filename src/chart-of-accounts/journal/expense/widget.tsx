"use client";

import { Button } from "next-vibe/ui/components/button";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "next-vibe/ui/components/collapsible";
import { Div } from "next-vibe/ui/components/div";
import { ChevronDown } from "next-vibe/ui/components/icons/ChevronDown";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { supportsTextFileDownload } from "next-vibe/ui/lib/download";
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
import { AdminForm } from "next-vibe/unified-ui/widgets/containers/admin-form/widget";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { FileBox } from "next-vibe/unified-ui/widgets/form-fields/file-field/file-box";
import { NumberFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/number-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, useEffect, useMemo, useRef } from "react";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import {
  ATTACHMENT_ACCEPT,
  formatFileSize,
  MAX_ATTACHMENT_BYTES,
} from "@/documents/attachment/shared/limits";
import { useFileReader } from "@/documents/attachment/shared/use-file-reader";
import { DocumentField } from "@/finance/document-form";
import { DocumentScopePicker } from "@/finance/document-list-ui";
import { DocumentVatPicker } from "@/finance/document-vat-picker";
import { useDocumentVatRates } from "@/finance/document-vat-rates";

import {
  AccountFieldWidget,
  usePostingAccounts,
} from "../../account/account-field";
import { everydayCosts } from "../../account/everyday-costs/everyday-costs";
import { AccountSubtype, LineType } from "../../enum";
import { scopedTranslation as chartText } from "../../i18n";
import { accountingCalendarDay } from "../../shared/calendar-date";
import journalDetails from "../[entryId]/get/definition";
import draftContext from "../create/context/definition";
import { scopedTranslation as journalText } from "../shared/i18n";
import type definition from "./definition";
import { isPaidFrom, splitGross } from "./expense-lines";

export function ExpenseRecordWidget({
  field: { children },
}: {
  field: (typeof definition.POST)["fields"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const { t: chartT } = chartText.scopedT(locale);
  const { t: journalT } = journalText.scopedT(locale);
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const navigation = useWidgetNavigation();
  const form = useWidgetForm<typeof definition.POST>();
  const result = useWidgetValue<typeof definition.POST>();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const editing = interactive && !responseOnly;
  const toolCompanyId = useToolCompanyId();
  const [
    companyId,
    amount,
    purpose,
    accountId,
    paidFromAccountId,
    taxRate = 0,
    correctsEntryId,
  ] = form.watch([
    "companyId",
    "amount",
    "purpose",
    "accountId",
    "paidFromAccountId",
    "taxRate",
    "correctsEntryId",
  ]);
  const errors = form.formState.errors;

  const accounts = usePostingAccounts(companyId, editing);
  const costs = useMemo(
    () => everydayCosts(accounts ?? [], locale),
    [accounts, locale],
  );
  // Cash first: what the bank paid usually comes with the statement.
  const sources = (accounts ?? [])
    .filter(({ subtype }) => isPaidFrom(subtype))
    .toSorted(
      (a, b) =>
        Number(b.subtype === AccountSubtype.CASH) -
        Number(a.subtype === AccountSubtype.CASH),
    );
  const vatRates = useDocumentVatRates(companyId, editing);
  const expenseVatRates = [
    { rate: 0, name: t("fields.taxUnclaimed") },
    ...vatRates.filter(({ rate }) => rate !== 0),
  ];
  const currency =
    useApiQuery({
      endpoint: draftContext.GET,
      requestData: { companyId },
      options: { enabled: editing && Boolean(companyId) },
      logger,
      user,
    }).data?.currency ?? undefined;
  const wrong = useApiQuery({
    endpoint: journalDetails.GET,
    urlPathParams: { entryId: correctsEntryId ?? "" },
    options: { enabled: editing && Boolean(correctsEntryId) },
    logger,
    user,
  }).data?.result;

  const filledFrom = useRef<string | null>(null);
  useEffect(() => {
    if (!editing || form.getValues("date")) {
      return;
    }
    form.setValue("date", accountingCalendarDay(new Date()));
  }, [editing, form]);
  useEffect(() => {
    if (!wrong?.expense || filledFrom.current === wrong.id) {
      return;
    }
    filledFrom.current = wrong.id;
    form.setValue("companyId", wrong.companyId);
    form.setValue("purpose", wrong.description);
    form.setValue("date", accountingCalendarDay(new Date(wrong.date)));
    form.setValue("amount", wrong.expense.amount);
    form.setValue("accountId", wrong.expense.accountId);
    form.setValue("paidFromAccountId", wrong.expense.paidFromAccountId);
    form.setValue("taxRate", wrong.expense.taxRate);
  }, [form, wrong]);

  // The words choose the account until a person does.
  const suggested = useRef<string | undefined>(undefined);
  const words = purpose?.trim() ?? "";
  const byWords = costs.accountFor(words);
  const fitting = words ? (byWords ?? costs.generalAccount) : undefined;
  useEffect(() => {
    const current = form.getValues("accountId");
    if (correctsEntryId || (current && current !== suggested.current)) {
      return;
    }
    suggested.current = fitting;
    if (current !== fitting) {
      form.setValue("accountId", fitting);
    }
  }, [correctsEntryId, fitting, form]);

  const usualSource = sources[0];
  useEffect(() => {
    if (usualSource && !form.getValues("paidFromAccountId")) {
      form.setValue("paidFromAccountId", usualSource.id);
    }
  }, [form, usualSource]);

  const receipt = useFileReader((file) => {
    form.setValue("receiptBase64", file?.contentBase64);
    form.setValue("receiptName", file?.filename);
    form.setValue("receiptType", file?.mimeType);
  });

  const cost = accounts?.find(({ id }) => id === accountId);
  const paidFrom = sources.find(({ id }) => id === paidFromAccountId);
  const { net, tax } = splitGross(amount || 0, taxRate);
  const money = (value: number): string => formatMoney(value, currency, locale);

  const openEntry = (entryId: string): void =>
    navigation.push(journalDetails.GET, { urlPathParams: { entryId } });
  const openBank = (): void => {
    void import("@/finance/bank/list/definition").then(({ default: lines }) =>
      navigation.push(lines.GET, { data: { companyId } }),
    );
  };
  const openFullEntry = (): void => {
    void import("../create/definition").then(({ default: create }) =>
      navigation.push(create.POST, { data: { companyId, correctsEntryId } }),
    );
  };
  const enterAnother = (): void => {
    void import("./definition").then(({ default: record }) =>
      navigation.push(record.POST, { data: { companyId } }),
    );
  };

  const saved = result?.entryId ? result : undefined;
  const savedAmount = saved
    ? formatMoney(saved.bookedAmount, saved.currency, locale)
    : "";
  const correcting = Boolean(correctsEntryId);
  const submitText = correcting ? "correct.submit" : "submit";

  return (
    <AdminForm
      title={t(correcting ? "correct.title" : "title")}
      overrideTitle={correcting}
      about={!saved && wrong?.expense ? money(wrong.expense.amount) : undefined}
      description={
        saved
          ? undefined
          : t(correcting ? "correct.description" : "description")
      }
      backButton={
        navigation.canGoBack ? (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => navigation.pop()}
          >
            <ChevronLeft className="h-4 w-4" />
            {chartT("journalCreate.widget.back")}
          </Button>
        ) : undefined
      }
      saved={Boolean(saved)}
      result={
        saved ? (
          <ResultBanner
            variant="success"
            title={
              saved.correctedNumber
                ? t("correct.saved", { amount: savedAmount })
                : t("saved")
            }
            message={
              saved.correctedNumber
                ? t("correct.savedMessage")
                : t("savedMessage", {
                    amount: savedAmount,
                    purpose: words,
                    account: saved.paidFrom,
                  })
            }
          >
            {saved.receiptProblem && (
              <P className="text-sm text-destructive">
                {`${t("result.receiptProblem")}: ${saved.receiptProblem}`}
              </P>
            )}
            {editing && (
              <Div className="flex flex-wrap gap-2 pt-2">
                <Button
                  type="button"
                  size="sm"
                  onClick={() => openEntry(saved.entryId)}
                >
                  {t("view")}
                </Button>
                {!saved.correctedNumber && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={enterAnother}
                  >
                    {t("another")}
                  </Button>
                )}
              </Div>
            )}
          </ResultBanner>
        ) : undefined
      }
      stickyPrimaryAction
      primaryAction={
        <SubmitButtonWidget<typeof definition.POST>
          field={{ text: submitText }}
          disabled={receipt.pending}
        />
      }
    >
      {!toolCompanyId && !correcting && (
        <DocumentField label={t("fields.company")}>
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(next) => {
              form.setValue("companyId", next, { shouldValidate: true });
              form.setValue("accountId", undefined);
              form.setValue("paidFromAccountId", undefined);
            }}
          />
        </DocumentField>
      )}
      <Div className="grid min-w-0 grid-cols-2 items-start gap-4 @lg:grid-cols-[2fr_1fr_1fr]">
        <Div className="col-span-2 min-w-0 @lg:col-span-1">
          <TextFieldWidget fieldName="purpose" field={children.purpose} />
        </Div>
        <NumberFieldWidget
          presentation="money"
          currency={currency}
          fieldName="amount"
          field={children.amount}
        />
        <DateFieldWidget
          utcCalendarDay
          localizedDate
          fieldName="date"
          field={{ ...children.date, description: undefined }}
        />
      </Div>
      <DocumentField
        label={t("fields.taxRate")}
        error={errors.taxRate && t("fields.taxRateHelp")}
      >
        <DocumentVatPicker
          rates={expenseVatRates}
          value={taxRate}
          label={t("fields.taxRate")}
          invalid={Boolean(errors.taxRate)}
          manualLabel={t("fields.taxOther")}
          onChange={(rate) =>
            form.setValue("taxRate", rate, { shouldDirty: true })
          }
        />
      </DocumentField>
      <Div className="flex min-w-0 flex-col gap-1.5">
        <AccountFieldWidget
          presentation="cost"
          types={["EXPENSE"]}
          companyId={companyId}
          fieldName="accountId"
          field={children.accountId}
        />
        {words && accountId && accountId === fitting && (
          <Span className="text-xs text-muted-foreground">
            {byWords
              ? t("account.fits", { purpose: words })
              : t("account.general")}
          </Span>
        )}
      </Div>
      <DocumentField
        label={t("fields.paidFrom")}
        error={errors.paidFromAccountId && t("errors.paidFrom")}
      >
        {accounts && sources.length === 0 ? (
          <P className="text-sm text-destructive">{t("errors.noCash")}</P>
        ) : (
          <Div className="flex flex-wrap gap-2">
            {sources.map((source) => {
              const sameKind = sources.filter(
                ({ subtype }) => subtype === source.subtype,
              );
              return (
                <Button
                  key={source.id}
                  type="button"
                  variant={
                    source.id === paidFromAccountId ? "default" : "outline"
                  }
                  aria-pressed={source.id === paidFromAccountId}
                  className="min-h-10 max-w-full whitespace-normal"
                  onClick={() =>
                    form.setValue("paidFromAccountId", source.id, {
                      shouldDirty: true,
                    })
                  }
                >
                  {sameKind.length > 1
                    ? source.name
                    : t(
                        source.subtype === AccountSubtype.CASH
                          ? "paidFrom.cash"
                          : "paidFrom.bank",
                      )}
                </Button>
              );
            })}
          </Div>
        )}
      </DocumentField>
      {paidFrom?.subtype === AccountSubtype.BANK && (
        <ResultBanner
          variant="info"
          title={t("paidFrom.bankTitle")}
          message={t("paidFrom.bankHint")}
        >
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="self-start"
            onClick={openBank}
          >
            {t("paidFrom.openBank")}
          </Button>
        </ResultBanner>
      )}
      {supportsTextFileDownload && (
        <DocumentField
          label={t("fields.receipt")}
          help={correcting ? t("correct.oldReceipt") : undefined}
          error={
            receipt.problem
              ? receipt.problem === "tooLarge"
                ? t("receipt.tooLarge", {
                    size: formatFileSize(MAX_ATTACHMENT_BYTES, locale),
                  })
                : t("receipt.unreadable")
              : undefined
          }
        >
          <FileBox
            aria-label={t("fields.receipt")}
            accept={ATTACHMENT_ACCEPT}
            onFiles={([file]) => receipt.pick(file)}
          />
        </DocumentField>
      )}
      <Collapsible className="rounded-md border">
        <CollapsibleTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            className="w-full justify-between px-3"
          >
            {t("booking.title")}
            <ChevronDown className="h-4 w-4" />
          </Button>
        </CollapsibleTrigger>
        <CollapsibleContent>
          <Div className="flex flex-col gap-3 border-t p-3">
            <BookingSide
              label={journalT("leftSide")}
              term={chartT(LineType.DEBIT)}
              account={cost?.name}
              amount={money(net)}
            />
            {tax > 0 && (
              <BookingSide
                label={t("booking.tax")}
                term={chartT(LineType.DEBIT)}
                account={
                  accounts?.find(
                    ({ subtype }) => subtype === AccountSubtype.VAT_RECEIVABLE,
                  )?.name
                }
                amount={money(tax)}
              />
            )}
            <BookingSide
              label={journalT("rightSide")}
              term={chartT(LineType.CREDIT)}
              account={paidFrom?.name}
              amount={money(net + tax)}
            />
            <Button
              type="button"
              variant="link"
              className="h-auto justify-start whitespace-normal p-0 text-start"
              onClick={openFullEntry}
            >
              {t("booking.full")}
            </Button>
          </Div>
        </CollapsibleContent>
      </Collapsible>
    </AdminForm>
  );
}

/** One side of the booking in plain words, the bookkeeping term in small print. */
function BookingSide({
  label,
  term,
  account,
  amount,
}: {
  label: string;
  term: string;
  account: string | undefined;
  amount: string;
}): JSX.Element {
  return (
    <Div className="flex min-w-0 items-start justify-between gap-3 text-sm">
      <Div className="flex min-w-0 flex-col">
        <Span>{account ?? "…"}</Span>
        <Span className="text-xs text-muted-foreground">
          {`${label} (${term})`}
        </Span>
      </Div>
      <Span className="shrink-0 tabular-nums">{amount}</Span>
    </Div>
  );
}

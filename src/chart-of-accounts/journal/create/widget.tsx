"use client";

import {
  stableIntlLocale,
  toIntlLocale,
} from "next-vibe/core/i18n/core/language-utils";
import { permissionsRegistry } from "next-vibe/core/permissions/registry";
import { AutocompleteField } from "next-vibe/ui/components/autocomplete-field";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { Plus } from "next-vibe/ui/components/icons/Plus";
import { Trash2 } from "next-vibe/ui/components/icons/Trash2";
import { Input } from "next-vibe/ui/components/input";
import { ResultBanner } from "next-vibe/ui/components/result-banner";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetDisabled,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiQuery } from "next-vibe/unified-ui/hooks/use-api-query";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { DateFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/date-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { TextareaFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/textarea-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useMemo, useRef, useState } from "react";
import { useFieldArray } from "react-hook-form";

import { useToolCompanyId } from "@/companies/_shared/workspace-company-context";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import { accountOptions } from "../../account/account-field";
import { LineType, type LineTypeValue } from "../../enum";
import periodCreate from "../../period/create/definition";
import chartSetup from "../../setup/definition";
import { accountingCalendarDay } from "../../shared/calendar-date";
import { formatJournalCurrency } from "../../shared/journal-presentation";
import {
  accountingDay,
  journalAmountUnits,
  journalLineType,
} from "../../shared/journal-validation";
import journalDetails from "../[entryId]/get/definition";
import journalPosting from "../[entryId]/post/definition";
import { scopedTranslation as correctionText } from "../correction/i18n";
import { scopedTranslation as journalText } from "../shared/i18n";
import { scopedTranslation as templatesTranslation } from "../templates/i18n";
import draftContext from "./context/definition";
import type definition from "./definition";

export function CoaJournalCreateWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element | null {
  const data = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const widgetLocale = useWidgetLocale();
  const locale = toIntlLocale(widgetLocale);
  const { t: journalT } = journalText.scopedT(widgetLocale);
  const { t: templateT } = templatesTranslation.scopedT(widgetLocale);
  const { t: correctionT } = correctionText.scopedT(widgetLocale);
  const form = useWidgetForm<typeof definition.POST>();
  const navigation = useWidgetNavigation();
  const user = useWidgetUser();
  const platform = useWidgetPlatform();
  const logger = useWidgetLogger();
  const disabled = useWidgetDisabled();
  const interactive = useWidgetIsInteractive();
  const responseOnly = useWidgetResponseOnly();
  const editing = interactive && !responseOnly && !data?.id;
  const lineEditor = useFieldArray({ control: form.control, name: "lines" });
  const lines = form.watch("lines") ?? [];
  const toolCompanyId = useToolCompanyId();
  const companyId = form.watch("companyId");
  const [fixedCompanyId] = useState(() => companyId);
  const periodId = form.watch("periodId");
  const pickedDate = form.watch("date");
  const [amountEdits, setAmountEdits] = useState<Record<string, string>>({});
  // With two lines the second amount is the first one, until somebody types it.
  const [filledLine, setFilledLine] = useState<string>();
  const correctsEntryId = form.watch("correctsEntryId");
  const purpose = form.watch("description");
  const onSubmit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting();
  const enabled = editing && !!companyId;

  const draftOptions = useMemo(
    () => ({
      read: {
        initialState: { companyId },
        queryOptions: { enabled },
      },
    }),
    [companyId, enabled],
  );
  const scopeRead = useEndpoint(draftContext, draftOptions, logger, user).read;
  const scope = scopeRead?.response?.success
    ? scopeRead.response.data
    : undefined;
  const scopeError =
    scopeRead?.response?.success === false
      ? scopeRead.response.message
      : undefined;
  const wrong = useApiQuery({
    endpoint: journalDetails.GET,
    urlPathParams: { entryId: correctsEntryId ?? "" },
    options: { enabled: editing && Boolean(correctsEntryId) },
    logger,
    user,
  }).data?.result;
  const company = scope?.scopeCompanyId === companyId ? scope : undefined;
  const accounts = company?.accounts;
  const periods = company?.periods;
  const currency = company?.currency;
  const canWrite = Boolean(company?.canWrite);
  const activePeriod = periods?.find((period) => period.id === periodId);
  const dateStart = activePeriod
    ? accountingDay(new Date(activePeriod.startDate))
    : undefined;
  const dateEnd = activePeriod
    ? accountingDay(new Date(activePeriod.endDate))
    : undefined;
  const selectedCalendarDay =
    pickedDate === undefined ? undefined : accountingCalendarDay(pickedDate);
  const dateInPeriod = Boolean(
    selectedCalendarDay &&
    dateStart &&
    dateEnd &&
    selectedCalendarDay >= dateStart &&
    selectedCalendarDay <= dateEnd,
  );

  useEffect(() => {
    if (!editing || !periods?.length) {
      return;
    }
    const today = accountingDay(new Date());
    const given = form.getValues("date");
    const givenDay =
      given === undefined ? undefined : accountingCalendarDay(given);
    const target =
      activePeriod ??
      // A form opened with a date keeps it: its period wins over today's.
      periods.find(
        (period) =>
          givenDay &&
          accountingDay(new Date(period.startDate)) <= givenDay &&
          accountingDay(new Date(period.endDate)) >= givenDay,
      ) ??
      periods.find(
        (period) =>
          accountingDay(new Date(period.startDate)) <= today &&
          accountingDay(new Date(period.endDate)) >= today,
      ) ??
      periods.find(
        (period) => accountingDay(new Date(period.endDate)) < today,
      ) ??
      periods.at(-1);
    if (!target) {
      return;
    }
    if (periodId !== target.id) {
      form.setValue("periodId", target.id, { shouldValidate: true });
    }
    const start = accountingDay(new Date(target.startDate));
    const end = accountingDay(new Date(target.endDate));
    const date = form.getValues("date");
    const selectedDay =
      date === undefined ? undefined : accountingCalendarDay(date);
    if (!selectedDay || !(selectedDay >= start && selectedDay <= end)) {
      const suggestedDay = today < start ? start : today > end ? end : today;
      form.setValue("date", suggestedDay, { shouldValidate: true });
    }
  }, [activePeriod, editing, form, periodId, periods]);

  // An entry has at least two sides, so the form starts with both.
  const canStartLines =
    editing && canWrite && Boolean(accounts?.length) && !correctsEntryId;
  const { append, replace } = lineEditor;
  const filledFrom = useRef<string | null>(null);
  useEffect(() => {
    if (!wrong || !periods || filledFrom.current === wrong.id) {
      return;
    }
    filledFrom.current = wrong.id;
    if (periods.some(({ id }) => id === wrong.periodId)) {
      form.setValue("periodId", wrong.periodId);
      form.setValue("date", accountingCalendarDay(new Date(wrong.date)));
    }
    form.setValue("description", wrong.description);
    form.setValue("memo", wrong.memo ?? undefined);
    replace(
      wrong.lines.map((line) => ({
        accountId: line.accountId,
        type: journalLineType(line.lineType) ?? LineType.DEBIT,
        amount: line.amount,
        currency: line.currency,
        description: line.lineDescription ?? undefined,
      })),
    );
  }, [form, periods, replace, wrong]);
  useEffect(() => {
    if (canStartLines && !form.getValues("lines")?.length) {
      append(
        [LineType.DEBIT, LineType.CREDIT].map((type) => ({
          accountId: "",
          type,
          amount: 0,
        })),
        { shouldFocus: false },
      );
    }
  }, [append, canStartLines, form]);

  const pickCompany = (nextCompanyId: string): void => {
    if (companyId === nextCompanyId) {
      return;
    }

    form.setValue("companyId", nextCompanyId, {
      shouldDirty: true,
      shouldValidate: true,
    });
    form.setValue("periodId", "", { shouldDirty: true });
    setAmountEdits({});
    lineEditor.replace(
      lines.map((line) => ({ ...line, accountId: "", currency: undefined })),
    );
  };

  const pickPeriod = (nextPeriodId: string): void => {
    form.setValue("periodId", nextPeriodId, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  let debitUnits = BigInt(0);
  let creditUnits = BigInt(0);
  let invalidAmounts = false;
  let hasEmptyAmount = false;
  for (const line of lines) {
    const units = journalAmountUnits(line.amount);
    const side = journalLineType(line.type);
    if (line.amount === 0 && side !== null) {
      hasEmptyAmount = true;
    } else if (units === null || side === null) {
      invalidAmounts = true;
    } else if (side === LineType.DEBIT) {
      debitUnits += units;
    } else {
      creditUnits += units;
    }
  }
  const difference =
    debitUnits >= creditUnits
      ? debitUnits - creditUnits
      : creditUnits - debitUnits;
  const money = (units: bigint): string =>
    formatJournalCurrency(units, currency, locale);
  const cent = BigInt(100);
  const subcentDifference = difference > BigInt(0) && difference < cent;
  const residual = subcentDifference ? `< ${money(cent)}` : money(difference);
  const missingSide =
    debitUnits > creditUnits ? LineType.CREDIT : LineType.DEBIT;
  const amountNumber = new Intl.NumberFormat(stableIntlLocale(locale), {
    useGrouping: false,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const exactAmountNumber = new Intl.NumberFormat(stableIntlLocale(locale), {
    useGrouping: false,
    minimumFractionDigits: 2,
    maximumFractionDigits: 4,
  });
  const emptyAmount = amountNumber.format(0);
  const previewLines = lineEditor.fields.flatMap(({ id }, index) => {
    const line = lines[index];
    if (!line || journalAmountUnits(line.amount) === null) {
      return [];
    }
    const account = accounts?.find(
      ({ id: accountId }) => accountId === line.accountId,
    );
    const side = journalLineType(line.type);
    return account && side
      ? [{ id, account, side, amount: exactAmountNumber.format(line.amount) }]
      : [];
  });
  const accountChoices = useMemo(
    () => accountOptions(accounts ?? [], [], widgetLocale, true),
    [accounts, widgetLocale],
  );
  const clearAmountEdit = (lineId: string): void => {
    setAmountEdits((edits) => {
      if (!(lineId in edits)) {
        return edits;
      }
      const remaining = { ...edits };
      delete remaining[lineId];
      return remaining;
    });
  };
  const changeAmount = (
    index: number,
    lineId: string,
    side: typeof LineTypeValue,
    raw: string,
  ): void => {
    setAmountEdits((edits) => ({ ...edits, [lineId]: raw }));
    const decimal = raw.trim().replace(",", ".");
    const amount = /^\d*(?:\.\d*)?$/.test(decimal)
      ? Number(decimal)
      : Number.NaN;
    form.setValue(`lines.${index}.type`, side, { shouldDirty: true });
    form.setValue(`lines.${index}.amount`, amount, {
      shouldDirty: true,
      shouldValidate: true,
    });
    const other = 1 - index;
    const otherId = lineEditor.fields[other]?.id;
    if (lineId === filledLine) {
      setFilledLine(undefined);
    } else if (
      lines.length === 2 &&
      otherId &&
      journalAmountUnits(amount) !== null &&
      (lines[other]?.amount === 0 || filledLine === otherId)
    ) {
      setFilledLine(otherId);
      form.setValue(
        `lines.${other}.type`,
        side === LineType.DEBIT ? LineType.CREDIT : LineType.DEBIT,
        { shouldDirty: true },
      );
      form.setValue(`lines.${other}.amount`, amount, {
        shouldDirty: true,
        shouldValidate: true,
      });
    }
  };
  const balanced =
    lines.length >= 2 &&
    !hasEmptyAmount &&
    !invalidAmounts &&
    difference === BigInt(0);

  const lineToFix = lines.findIndex(
    ({ accountId, amount }) =>
      !accountId || amount === 0 || journalAmountUnits(amount) === null,
  );
  const firstNeed = !purpose?.trim()
    ? t("journalCreate.widget.needsDescription")
    : lineToFix < 0
      ? undefined
      : t(
          lines[lineToFix]?.accountId
            ? "journalCreate.widget.needsAmount"
            : "journalCreate.widget.needsAccount",
          { line: lineToFix + 1 },
        );
  const save = (post: boolean): void => {
    form.setValue("post", post);
    onSubmit?.();
  };
  const openExpense = (): void => {
    void import("../expense/definition").then(({ default: expense }) =>
      navigation.push(expense.POST, { data: { companyId } }),
    );
  };

  const browseTemplates = (): void => {
    void import("../templates/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.GET, { data: { companyId } }),
    );
  };
  const saveTemplate = (): void => {
    const { description, memo, lines: defaults } = form.getValues();
    void import("../templates/definition").then(({ default: endpoint }) =>
      navigation.push(endpoint.POST, {
        data: { companyId, description, memo, lines: defaults },
        renderInModal: true,
      }),
    );
  };

  const openEntry = (entryId: string): void => {
    navigation.push(journalDetails.GET, { urlPathParams: { entryId } });
  };
  const postEntry = (entryId: string): void => {
    navigation.push(journalPosting.POST, {
      urlPathParams: { entryId },
      replaceOnSuccess: {
        endpoint: journalDetails.GET,
        getUrlPathParams: () => ({ entryId }),
      },
    });
  };

  if (data?.id) {
    const entryId = data.id;
    return (
      <WidgetShell layout="page">
        <ResultBanner
          variant="success"
          title={t(
            data.posted
              ? "journalCreate.widget.posted"
              : "journalCreate.widget.savedAsDraft",
          )}
          message={data.entryNumber}
        >
          {interactive && !responseOnly ? (
            <>
              {!data.posted &&
                permissionsRegistry.validateEndpointAccess(
                  journalPosting.POST,
                  user,
                  platform,
                ).allowed && (
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => postEntry(entryId)}
                  >
                    {t("journalCreate.widget.postNowButton")}
                  </Button>
                )}
              {permissionsRegistry.validateEndpointAccess(
                journalDetails.GET,
                user,
                platform,
              ).allowed && (
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => openEntry(entryId)}
                >
                  {t("journalCreate.widget.viewEntryButton")}
                </Button>
              )}
            </>
          ) : null}
        </ResultBanner>
      </WidgetShell>
    );
  }
  if (!editing) {
    return null;
  }

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={
          wrong
            ? `${correctionT("corrects")} ${wrong.entryNumber}`
            : t("journalCreate.title")
        }
        subtitle={
          correctsEntryId ? correctionT("hint") : t("journalCreate.description")
        }
        backButton={
          navigation.canGoBack && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigation.pop()}
            >
              <ChevronLeft className="h-4 w-4" />
              {t("journalCreate.widget.back")}
            </Button>
          )
        }
        actions={
          <>
            {company && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={disabled}
                onClick={browseTemplates}
              >
                {templateT("loadTemplate")}
              </Button>
            )}
            {canWrite &&
              balanced &&
              lines.every(({ accountId }) =>
                accounts?.some(({ id }) => id === accountId),
              ) && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  disabled={disabled}
                  onClick={saveTemplate}
                >
                  {templateT("saveTitle")}
                </Button>
              )}
          </>
        }
      />
      <FormAlertWidget field={{}} />
      {!correctsEntryId && (
        <Div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <Span className="text-sm text-muted-foreground">
            {t("journalCreate.widget.expenseHint")}
          </Span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={openExpense}
          >
            {t("journalCreate.widget.expenseAction")}
          </Button>
        </Div>
      )}
      {scopeError && companyId && (
        <ResultBanner variant="danger" title={scopeError} />
      )}
      <SectionGroup title={t("journalCreate.widget.details")}>
        <Div className="grid min-w-0 gap-3 @md:grid-cols-2 @xl:grid-cols-3">
          {!toolCompanyId && (
            <Div className="flex flex-col gap-1">
              <Span className="text-sm font-medium">
                {t("journalCreate.companyId.label")}
              </Span>
              {fixedCompanyId && company?.name ? (
                <Span className="min-h-9 py-1.5 text-sm">{company.name}</Span>
              ) : (
                <DocumentScopePicker
                  kind="company"
                  required
                  value={companyId}
                  appliedLabel={company?.name}
                  onSelect={pickCompany}
                />
              )}
            </Div>
          )}
          <Div className="flex flex-col gap-1">
            <Span className="text-sm font-medium">
              {t("journalCreate.periodId.label")}
            </Span>
            <Select
              value={periodId}
              disabled={disabled || !periods?.length}
              onValueChange={pickPeriod}
            >
              <SelectTrigger
                aria-label={t("journalCreate.periodId.label")}
                aria-invalid={Boolean(form.formState.errors.periodId)}
              >
                <SelectValue placeholder={t("journalCreate.periodId.label")} />
              </SelectTrigger>
              <SelectContent>
                {periods?.map((period) => (
                  <SelectItem key={period.id} value={period.id}>
                    {period.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {periods?.length === 0 && (
              <Div className="flex flex-wrap items-center gap-2 pt-1">
                <Span className="text-sm text-muted-foreground">
                  {t("journalCreate.widget.noPeriods")}
                </Span>
                {permissionsRegistry.validateEndpointAccess(
                  periodCreate.POST,
                  user,
                  platform,
                ).allowed && (
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      navigation.push(periodCreate.POST, {
                        data: companyId ? { companyId } : undefined,
                      })
                    }
                  >
                    {t("dashboard.widget.createPeriod")}
                  </Button>
                )}
              </Div>
            )}
          </Div>
          <DateFieldWidget
            utcCalendarDay
            localizedDate
            key={`${periodId}:${dateInPeriod}`}
            fieldName="date"
            field={{
              ...children.date,
              description: undefined,
              placeholder: undefined,
              minDate: dateStart,
              maxDate: dateEnd,
            }}
          />
          <TextFieldWidget
            fieldName="description"
            field={{ ...children.description, description: undefined }}
          />
          <TextareaFieldWidget
            fieldName="memo"
            field={{ ...children.memo, description: undefined }}
          />
        </Div>
      </SectionGroup>
      <SectionGroup title={t("journalCreate.lines.label")}>
        {!companyId && (
          <Span className="text-sm text-muted-foreground">
            {t("journalCreate.widget.missingScope")}
          </Span>
        )}
        {accounts?.length === 0 && (
          <Div className="flex flex-wrap items-center gap-2">
            <Span className="text-sm text-muted-foreground">
              {t("journalCreate.widget.noAccounts")}
            </Span>
            {permissionsRegistry.validateEndpointAccess(
              chartSetup.POST,
              user,
              platform,
            ).allowed && (
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() =>
                  navigation.push(chartSetup.POST, {
                    data: companyId ? { companyId } : undefined,
                  })
                }
              >
                {t("dashboard.widget.runSetup")}
              </Button>
            )}
          </Div>
        )}
        {lineEditor.fields.length > 0 && (
          <Div className="hidden min-w-0 grid-cols-[minmax(12rem,2fr)_minmax(8rem,1fr)_minmax(6rem,0.8fr)_minmax(6rem,0.8fr)_2.25rem] gap-3 px-2 text-sm font-medium text-muted-foreground @xl:grid">
            <Span>{t("journalCreate.widget.account")}</Span>
            <Span>{t("journalCreate.widget.lineDescription")}</Span>
            <SideHeading side={LineType.DEBIT} />
            <SideHeading side={LineType.CREDIT} />
          </Div>
        )}
        {lineEditor.fields.map((line, index) => {
          const current = lines[index] ?? line;
          return (
            <Div
              key={line.id}
              className="grid min-w-0 grid-cols-2 gap-3 rounded-md border p-3 @xl:grid-cols-[minmax(12rem,2fr)_minmax(8rem,1fr)_minmax(6rem,0.8fr)_minmax(6rem,0.8fr)_2.25rem] @xl:rounded-none @xl:border-0 @xl:border-b @xl:px-2 @xl:py-2"
            >
              <Div className="col-span-2 flex min-w-0 flex-col gap-1 @xl:col-span-1">
                <Span className="text-sm font-medium @xl:hidden">
                  {t("journalCreate.widget.account")}
                </Span>
                <AutocompleteField
                  aria-label={t("journalCreate.widget.account")}
                  value={current.accountId}
                  options={accountChoices}
                  allowCustom={false}
                  disabled={disabled || !accounts?.length}
                  placeholder={t("accountField.choose")}
                  searchPlaceholder={t("accountField.search")}
                  onChange={(value) =>
                    form.setValue(`lines.${index}.accountId`, value, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                />
              </Div>
              <Div className="col-span-2 flex min-w-0 flex-col gap-1 @xl:col-span-1">
                <Span className="text-sm font-medium @xl:hidden">
                  {t("journalCreate.widget.lineDescription")}
                </Span>
                <Input
                  aria-label={t("journalCreate.widget.lineDescription")}
                  value={current.description ?? ""}
                  disabled={disabled}
                  onChangeText={(value) =>
                    form.setValue(`lines.${index}.description`, value, {
                      shouldDirty: true,
                    })
                  }
                />
              </Div>
              {[LineType.DEBIT, LineType.CREDIT].map((side) => {
                const amount = current.amount;
                const ownsAmount = journalLineType(current.type) === side;
                const raw = ownsAmount ? amountEdits[line.id] : undefined;
                const hasAmount =
                  ownsAmount && amount !== 0 && Number.isFinite(amount);
                const valid = journalAmountUnits(amount) !== null;
                const display = hasAmount
                  ? valid
                    ? exactAmountNumber.format(amount)
                    : String(amount)
                  : "";

                return (
                  <Div key={side} className="flex min-w-0 flex-col gap-1">
                    <Div className="text-sm font-medium @xl:hidden">
                      <SideHeading side={side} />
                    </Div>
                    <Input
                      aria-label={t(side)}
                      aria-invalid={Boolean(
                        ownsAmount &&
                        (form.formState.errors.lines?.[index]?.amount ||
                          ((hasAmount || Boolean(raw?.trim())) && !valid)),
                      )}
                      value={raw ?? display}
                      placeholder={emptyAmount}
                      keyboardType="decimal-pad"
                      className="text-right tabular-nums"
                      disabled={disabled}
                      onFocus={() => {
                        if (hasAmount && valid && raw === undefined) {
                          setAmountEdits((edits) => ({
                            ...edits,
                            [line.id]: exactAmountNumber.format(amount),
                          }));
                        }
                      }}
                      onBlur={() => {
                        if (ownsAmount && (valid || !raw?.trim())) {
                          clearAmountEdit(line.id);
                        }
                      }}
                      onChangeText={(value) =>
                        changeAmount(index, line.id, side, value)
                      }
                    />
                  </Div>
                );
              })}
              <Button
                type="button"
                variant="ghost"
                size="icon"
                className="col-span-2 justify-self-end @xl:col-span-1"
                disabled={disabled}
                aria-label={t("journalCreate.widget.removeLine")}
                onClick={() => {
                  clearAmountEdit(line.id);
                  lineEditor.remove(index);
                }}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </Div>
          );
        })}
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="self-start"
          disabled={disabled || !accounts?.length}
          onClick={() =>
            lineEditor.append({
              accountId: "",
              // The new line takes what is missing to balance the entry.
              type: missingSide,
              amount: invalidAmounts ? 0 : Number(difference) / 10_000,
            })
          }
        >
          <Plus className="h-4 w-4" />
          {t("journalCreate.widget.addLine")}
        </Button>
      </SectionGroup>
      <SectionGroup title={t("journalCreate.widget.entryTotals")}>
        <DetailGrid columns={3} className="grid-cols-3 gap-x-2">
          <DetailField label={journalT("leftSide")} value={money(debitUnits)} />
          <DetailField
            label={journalT("rightSide")}
            value={money(creditUnits)}
          />
          <DetailField
            label={t("journalCreate.widget.difference")}
            value={residual}
          />
        </DetailGrid>
        {previewLines.length > 0 && (
          <Div
            data-testid="journal-balance-preview"
            className="flex min-w-0 flex-col gap-1 border-t pt-2 @md:hidden"
          >
            <Div className="grid grid-cols-[minmax(0,1fr)_5.25rem_5.25rem] gap-2 text-xs font-medium text-muted-foreground">
              <Span>{t("journalCreate.widget.account")}</Span>
              <SideHeading side={LineType.DEBIT} />
              <SideHeading side={LineType.CREDIT} />
            </Div>
            {previewLines.map(({ id, account, side, amount }) => (
              <Div
                key={id}
                data-testid="journal-balance-preview-line"
                className="grid grid-cols-[minmax(0,1fr)_5.25rem_5.25rem] items-start gap-2 text-xs"
              >
                <Span className="[overflow-wrap:anywhere]">
                  {account.code} {account.name}
                </Span>
                <Span className="text-right tabular-nums [overflow-wrap:anywhere]">
                  {side === LineType.DEBIT ? amount : emptyAmount}
                </Span>
                <Span className="text-right tabular-nums [overflow-wrap:anywhere]">
                  {side === LineType.CREDIT ? amount : emptyAmount}
                </Span>
              </Div>
            ))}
          </Div>
        )}
        {!balanced && (
          <Div aria-live="polite">
            {!firstNeed && !invalidAmounts && difference !== BigInt(0) ? (
              <Span className="text-sm font-medium text-destructive">
                {t(missingSide)}:{" "}
                {subcentDifference
                  ? t("journalCreate.widget.offByLessThan", {
                      amount: money(cent),
                    })
                  : t("journalCreate.widget.offBy", { amount: residual })}
              </Span>
            ) : (
              <Span
                className={
                  form.formState.submitCount > 0
                    ? "text-sm font-medium text-destructive"
                    : "text-sm text-muted-foreground"
                }
              >
                {firstNeed ?? t("journalCreate.widget.incomplete")}
              </Span>
            )}
          </Div>
        )}
        <Div className="flex flex-wrap items-center justify-between gap-2">
          {balanced && (
            <StatusPill
              status="balanced"
              label={t("journalCreate.widget.balanced")}
              variant="success"
            />
          )}
          {canWrite && lineEditor.fields.length >= 2 && (
            <Div className="ml-auto flex flex-wrap items-center gap-2">
              {!correctsEntryId && (
                <Button
                  type="button"
                  variant="outline"
                  disabled={disabled || isSubmitting}
                  onClick={() => save(false)}
                >
                  {t("journalCreate.widget.saveDraft")}
                </Button>
              )}
              <Button
                type="button"
                disabled={disabled || isSubmitting}
                onClick={() => save(true)}
              >
                {t("journalCreate.widget.post")}
              </Button>
            </Div>
          )}
        </Div>
      </SectionGroup>
    </WidgetShell>
  );
}

/** Which way the money goes, with the bookkeeping term beneath. */
function SideHeading({
  side,
}: {
  side: typeof LineType.DEBIT | typeof LineType.CREDIT;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const { t: journalT } = journalText.scopedT(useWidgetLocale());
  return (
    <Div className="flex flex-col text-right">
      <Span>
        {journalT(side === LineType.DEBIT ? "leftSide" : "rightSide")}
      </Span>
      <Span className="text-xs font-normal text-muted-foreground">
        {t(side)}
      </Span>
    </Div>
  );
}

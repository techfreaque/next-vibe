"use client";

import { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { DetailField, DetailGrid } from "next-vibe/ui/components/detail-grid";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ExternalLink } from "next-vibe/ui/components/link";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetOnSubmit,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import {
  type EndpointReturn,
  useEndpoint,
} from "next-vibe/unified-ui/hooks/use-endpoint";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { type JSX, useEffect, useId, useMemo, useRef, useState } from "react";

import createAccountDefinition from "@/chart-of-accounts/account/create/definition";
import accountsDefinition from "@/chart-of-accounts/account/list/definition";
import { AccountSubtype, AccountType } from "@/chart-of-accounts/enum";
import { DocumentScopePicker } from "@/finance/document-list-ui";

import feedDefinition from "../../definition";
import type definition from "./definition";
import { nextLedgerCode, suggestLedgerAccount } from "./ledger-suggestion";

function useDirectory(
  companyId: string,
  country: string,
  personal: boolean,
  enabled: boolean,
): EndpointReturn<{ GET: typeof feedDefinition.GET }>["read"] {
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const options = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          directoryCountry: country,
          directoryPersonal: personal,
        },
        formOptions: { persistForm: false },
        queryOptions: { enabled: enabled && Boolean(companyId && country) },
      },
    }),
    [companyId, country, personal, enabled],
  );
  return useEndpoint({ GET: feedDefinition.GET }, options, logger, user).read;
}

function BankSelection({
  companyId,
  onNext,
}: {
  companyId: string;
  onNext: () => void;
}): JSX.Element {
  const form = useWidgetForm<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const locale = useWidgetLocale();
  const region = useMemo(
    () => new Intl.DisplayNames([locale.split("-")[0]], { type: "region" }),
    [locale],
  );
  const id = useId();
  const [search, setSearch] = useState("");
  const country = form.watch("bankCountry") ?? "";
  const personal = form.watch("personal") ?? true;
  const bank = form.watch("bankName");
  const countryRead = useDirectory(companyId, "countries", true, true);
  const countries = countryRead?.data?.directory;
  // Start with the viewer's own country when the bank directory covers it.
  const localeCountry = locale.split("-")[1] ?? "";
  useEffect(() => {
    if (!country && countries?.choices.includes(localeCountry)) {
      form.setValue("bankCountry", localeCountry);
    }
  }, [country, countries, localeCountry, form]);
  const bankRead = useDirectory(
    companyId,
    country,
    personal,
    countries?.choices.includes(country) ?? false,
  );
  const result = bankRead?.data?.directory;
  const banks =
    result?.country === country && result.personal === personal
      ? result
      : undefined;
  const query = search.trim().toLocaleLowerCase();
  const options =
    banks?.choices
      .filter(
        (name) =>
          name.toLocaleLowerCase().includes(query) ||
          name.toLocaleLowerCase() === query.replace(/\s+bank$/u, ""),
      )
      .slice(0, 20) ?? [];
  const failed =
    !countryRead?.isLoading &&
    (countryRead?.error || (countries && countries.status !== "ready"))
      ? countryRead
      : country &&
          !bankRead?.isLoading &&
          (bankRead?.error || (banks && banks.status !== "ready"))
        ? bankRead
        : undefined;
  return (
    <Div className="flex flex-col gap-4">
      <Div className="grid gap-4 @2xl:grid-cols-2">
        <Div className="min-w-0 space-y-2">
          <Label htmlFor={id}>{t("bankCountry")}</Label>
          <Select
            value={country}
            onValueChange={(value) => {
              form.setValue("bankCountry", value);
              form.setValue("bankName", "");
              setSearch("");
            }}
          >
            <SelectTrigger
              id={id}
              className="min-h-11"
              disabled={!countries?.choices.length}
            >
              <SelectValue placeholder={t("bankCountry")} />
            </SelectTrigger>
            <SelectContent>
              {countries?.choices
                .map((code) => ({ code, label: region.of(code) ?? code }))
                .toSorted((a, b) =>
                  a.label.localeCompare(b.label, locale.split("-")[0]),
                )
                .map(({ code, label }) => (
                  <SelectItem key={code} value={code}>
                    {label}
                  </SelectItem>
                ))}
            </SelectContent>
          </Select>
        </Div>
        <Div className="min-w-0 space-y-2">
          <Label htmlFor={`${id}-type`}>{t("psu")}</Label>
          <Select
            value={personal ? "personal" : "business"}
            onValueChange={(value) => {
              form.setValue("personal", value === "personal");
              form.setValue("bankName", "");
              setSearch("");
            }}
          >
            <SelectTrigger id={`${id}-type`} className="min-h-11">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="personal">{t("personal")}</SelectItem>
              <SelectItem value="business">{t("business")}</SelectItem>
            </SelectContent>
          </Select>
        </Div>
      </Div>
      {failed ? (
        <Div className="space-y-2">
          <P>
            {t(
              failed.data?.directory?.status === "unconfigured"
                ? "unconfigured"
                : "directoryUnavailable",
            )}
          </P>
          <Button
            type="button"
            variant="outline"
            onClick={() => void failed.refetch()}
          >
            {t("retry")}
          </Button>
        </Div>
      ) : (!countries || (country && !banks)) && companyId ? (
        <P>{t("loading")}</P>
      ) : null}
      {banks?.status === "ready" && (
        <Div className="space-y-2">
          <Label htmlFor={`${id}-search`}>{t("search")}</Label>
          <Input
            id={`${id}-search`}
            className="min-h-11"
            value={search}
            onChangeText={(value) => {
              setSearch(value);
              form.setValue("bankName", "");
            }}
          />
          <Div className="flex max-h-52 flex-col gap-1 overflow-y-auto">
            {options.map((name) => (
              <Button
                key={name}
                type="button"
                variant={name === bank ? "secondary" : "ghost"}
                aria-pressed={name === bank}
                className="min-h-11 justify-start whitespace-normal text-start"
                onClick={() => {
                  form.setValue("bankName", name);
                  setSearch(name);
                }}
              >
                {name}
              </Button>
            ))}
            {!options.length && (
              <P className="text-sm text-muted-foreground">{t("noBanks")}</P>
            )}
          </Div>
        </Div>
      )}
      <Button
        type="button"
        className="min-h-11 w-full @md:w-auto @md:self-start"
        disabled={!banks?.choices.includes(bank)}
        onClick={onNext}
      >
        {t("next")}
      </Button>
    </Div>
  );
}

function LedgerStep({
  companyId,
  bankName,
  enabled,
}: {
  companyId: string;
  bankName: string;
  enabled: boolean;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const controlId = useId();
  const accountId = form.watch("ledgerAccountId");
  const accountOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          postableOnly: true,
          subtypes: [AccountSubtype.BANK],
          page: 1,
          pageSize: 200,
        },
        queryOptions: { enabled: Boolean(companyId) && enabled },
      },
    }),
    [companyId, enabled],
  );
  const read = useEndpoint(
    accountsDefinition,
    accountOptions,
    logger,
    user,
  ).read;
  const accounts = useMemo(
    () =>
      read?.data?.accounts?.filter(
        (row) =>
          row.companyId === companyId &&
          row.isPostable &&
          row.isActive &&
          row.subtype === AccountSubtype.BANK,
      ) ?? [],
    [read?.data?.accounts, companyId],
  );
  const loaded = Boolean(read?.data);
  const suggested = suggestLedgerAccount(accounts, bankName);
  // Preselect the account that already carries the bank's name; the owner only confirms.
  // A bank picked again after going back gets its own suggestion, not the last bank's account.
  const suggestedOnce = useRef(false);
  useEffect(() => {
    if (!loaded || !suggested) {
      return;
    }
    if (!accountId || (!suggestedOnce.current && suggested !== accountId)) {
      form.setValue("ledgerAccountId", suggested, { shouldValidate: true });
    }
    suggestedOnce.current = true;
  }, [loaded, accountId, suggested, form]);
  const create = useApiMutation(createAccountDefinition.POST, logger, user);
  const [draft, setDraft] = useState<{ name: string; code: string }>();
  const proposal = {
    name: draft?.name ?? t("newLedgerName", { bank: bankName }),
    code: draft?.code ?? nextLedgerCode(accounts.map(({ code }) => code)),
  };
  const creating = draft !== undefined || (loaded && !accounts.length);
  const createLedger = async (): Promise<void> => {
    const result = await create.mutateAsync({
      requestData: {
        companyId,
        code: proposal.code.trim(),
        name: proposal.name.trim(),
        type: AccountType.ASSET,
        subtype: AccountSubtype.BANK,
      },
    });
    if (result.success) {
      setDraft(undefined);
      await read?.refetch();
      form.setValue("ledgerAccountId", result.data.id, {
        shouldValidate: true,
      });
    }
  };
  return (
    <Div className="space-y-3" data-field="ledgerAccountId">
      <Div className="space-y-1">
        <Label htmlFor={controlId}>{t("ledgerAccount")}</Label>
        <P className="text-sm text-muted-foreground">{t("ledgerHint")}</P>
      </Div>
      {accounts.length > 0 && (
        <Select
          value={accountId ?? ""}
          onValueChange={(value) =>
            form.setValue("ledgerAccountId", value, { shouldValidate: true })
          }
        >
          <SelectTrigger id={controlId} className="min-h-11">
            <SelectValue placeholder={t("ledgerAccount")} />
          </SelectTrigger>
          <SelectContent>
            {accounts.map((row) => (
              <SelectItem key={row.id} value={row.id}>
                {`${row.code} · ${row.name}`}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      )}
      {suggested && suggested === accountId && (
        <P className="text-sm text-success">{t("ledgerSuggested")}</P>
      )}
      {!loaded && <P className="text-sm">{t("loading")}</P>}
      {creating ? (
        <Div className="space-y-3 rounded-lg border border-dashed p-3">
          <P className="text-sm font-medium">
            {accounts.length ? t("createAccount") : t("noLedger")}
          </P>
          <Div className="grid gap-3 @md:grid-cols-[8rem_1fr]">
            <Div className="space-y-1">
              <Label htmlFor={`${controlId}-code`}>{t("ledgerCode")}</Label>
              <Input
                id={`${controlId}-code`}
                className="min-h-11"
                value={proposal.code}
                onChangeText={(code) => setDraft({ ...proposal, code })}
              />
            </Div>
            <Div className="space-y-1">
              <Label htmlFor={`${controlId}-name`}>{t("ledgerName")}</Label>
              <Input
                id={`${controlId}-name`}
                className="min-h-11"
                value={proposal.name}
                onChangeText={(name) => setDraft({ ...proposal, name })}
              />
            </Div>
          </Div>
          {create.data?.success === false && (
            <P className="text-sm text-destructive">{create.data.message}</P>
          )}
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              variant={accounts.length ? "outline" : "default"}
              className="min-h-11"
              disabled={
                create.isPending ||
                !proposal.code.trim() ||
                !proposal.name.trim()
              }
              onClick={() => void createLedger()}
            >
              {t(create.isPending ? "creatingLedger" : "createLedgerAction")}
            </Button>
            {accounts.length > 0 && (
              <Button
                type="button"
                variant="ghost"
                className="min-h-11"
                onClick={() => setDraft(undefined)}
              >
                {t("cancel")}
              </Button>
            )}
          </Div>
        </Div>
      ) : (
        loaded && (
          <Button
            type="button"
            variant="link"
            className="h-auto min-h-11 px-0"
            onClick={() => setDraft(proposal)}
          >
            {t("createAccount")}
          </Button>
        )
      )}
    </Div>
  );
}

export function ConnectBankWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const data = useWidgetValue<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const companyId = form.watch("companyId");
  const bankName = form.watch("bankName");
  const accountId = form.watch("ledgerAccountId");
  const [ledgerStep, setLedgerStep] = useState(false);
  const onSubmit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting();
  const platform = useWidgetPlatform();
  const isCli = platform === Platform.CLI || platform === Platform.MCP;
  const step = data?.url
    ? "authorizeStep"
    : ledgerStep
      ? "ledgerStep"
      : "bankStep";
  return (
    <WidgetShell layout="page">
      <Div className="mx-auto flex w-full min-w-0 max-w-2xl flex-col gap-5">
        <WidgetHeader
          size="page"
          title={t("title")}
          subtitle={t("description")}
        />
        <Div
          data-action-surface
          className="flex flex-col gap-4 rounded-xl border bg-card p-4 @md:p-6"
        >
          <P className="text-sm font-semibold text-muted-foreground">
            {t(step)}
          </P>
          {data?.url ? (
            <>
              <DetailGrid columns={2}>
                <DetailField
                  label={t("bankName")}
                  value={data.authorizedBank}
                />
                <DetailField
                  label={t("ledgerAccount")}
                  value={data.authorizedLedgerAccount}
                />
              </DetailGrid>
              <P className="text-sm text-muted-foreground">
                {t("authorizeHint")}
              </P>
              <ExternalLink
                href={data.url}
                rel="noreferrer"
                target="_self"
                className="rounded-md bg-primary px-4 py-3 text-center text-primary-foreground @md:self-start"
              >
                {t("authorize")}
              </ExternalLink>
            </>
          ) : ledgerStep ? (
            <>
              <DetailField label={t("bankName")} value={bankName} />
              <LedgerStep
                companyId={companyId}
                bankName={bankName}
                enabled={ledgerStep && !data?.url}
              />
              <Div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="ghost"
                  className="min-h-11"
                  onClick={() => setLedgerStep(false)}
                >
                  {t("back")}
                </Button>
                <Button
                  data-testid="endpoint-submit"
                  type="submit"
                  className="min-h-11"
                  disabled={submitting || !accountId}
                  onClick={isCli && onSubmit ? () => onSubmit() : undefined}
                >
                  {t(submitting ? "starting" : "start")}
                </Button>
              </Div>
            </>
          ) : (
            <>
              <DocumentScopePicker
                kind="company"
                required
                value={companyId}
                onSelect={(value) =>
                  form.reset({ companyId: value, personal: true })
                }
              />
              <BankSelection
                key={companyId}
                companyId={companyId}
                onNext={() => setLedgerStep(true)}
              />
            </>
          )}
          <FormAlertWidget field={{}} />
        </Div>
      </Div>
    </WidgetShell>
  );
}

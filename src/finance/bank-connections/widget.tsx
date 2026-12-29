"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { EmptyBlock } from "next-vibe/ui/components/empty-block";
import { Input } from "next-vibe/ui/components/input";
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
import { H2, P } from "next-vibe/ui/components/typography";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useSearchParams } from "next-vibe/ui/hooks/use-navigation";
import {
  formatDocDate,
  formatMoney,
} from "next-vibe/unified-ui/_shared/format-money";
import {
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetIsInteractive,
  useWidgetIsSubmitting,
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { BooleanFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/boolean-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import {
  type JSX,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

import { DocumentScopePicker } from "@/finance/document-list-ui";

import { BankAccountPicker } from "../bank/shared/account-picker";
import { BankPageHeader } from "../bank/shared/page-header";
import definition, {
  type BankConnectionsOutput,
  type BankSyncOutput,
} from "./definition";
import {
  consentFailureParam,
  parseConsentFailureReason,
} from "./enable-banking/consent/failure";

type Feed = NonNullable<BankConnectionsOutput["feeds"]>[number];
type SyncResult = BankSyncOutput["result"];
type ImportState =
  | { kind: "running"; from?: string }
  | { kind: "done"; result: SyncResult }
  | { kind: "failed"; message: string };

/** What one import did, in the order the owner acts on it: booked, matched, waiting, private. */
function ImportSummary({
  result,
  feedId,
  companyId,
}: {
  result: SyncResult;
  feedId: string;
  companyId: string;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const { push } = useWidgetNavigation();
  const interactive = useWidgetIsInteractive();
  const saved = result.preview ? 0 : result.imported;
  const open = Math.max(0, saved - result.autoMatched);
  const rows = [
    { key: "savedBookings", count: saved },
    { key: "autoMatched", count: result.autoMatched },
    { key: "held", count: result.held },
    { key: "privateCount", count: result.privateCount },
    { key: "skipped", count: result.skipped },
    { key: "discardedCount", count: result.discardedCount },
  ] as const;
  return (
    <Div className="space-y-3">
      <P className="text-sm text-muted-foreground">
        {result.from === result.to
          ? t("bookingDay", { date: formatDocDate(result.from, locale) })
          : t("bookingWindow", {
              from: formatDocDate(result.from, locale),
              to: formatDocDate(result.to, locale),
            })}
      </P>
      <Div className="grid grid-cols-2 gap-2 @md:grid-cols-4">
        {rows.map(({ key, count }) =>
          count > 0 || key === "savedBookings" ? (
            <Div key={key} className="rounded-lg border bg-background p-3">
              <P className="text-xl font-semibold tabular-nums">{count}</P>
              <P className="text-xs text-muted-foreground">{t(key)}</P>
            </Div>
          ) : null,
        )}
      </Div>
      <P className="text-sm">
        {result.held > 0
          ? t("nextReview", { count: result.held })
          : open > 0
            ? t("nextMatch", { count: open })
            : t("nextDone")}
      </P>
      {interactive && (
        <Div className="flex flex-wrap gap-2">
          {result.held > 0 && (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                void import("./privacy/definition").then((m) =>
                  push(m.default.GET, { data: { connectionId: feedId } }),
                )
              }
            >
              {t("reviewAction", { count: result.held })}
            </Button>
          )}
          {saved > 0 && (
            <Button
              type="button"
              size="sm"
              variant={result.held > 0 ? "outline" : "default"}
              onClick={() =>
                void import("../bank/list/definition").then((m) =>
                  push(m.default.GET, {
                    data: {
                      companyId,
                      status: open > 0 ? "open" : "all",
                    },
                  }),
                )
              }
            >
              {t(open > 0 ? "matchAction" : "viewTransactions", {
                count: open,
              })}
            </Button>
          )}
        </Div>
      )}
    </Div>
  );
}

function FeedCard({
  feed,
  companyId,
  autoImport,
  onChanged,
}: {
  feed: Feed;
  companyId: string;
  autoImport: boolean;
  onChanged: () => Promise<void>;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const user = useWidgetUser();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const sync = useApiMutation(definition.POST, logger, user);
  const [state, setState] = useState<ImportState>();
  const [ledger, setLedger] = useState(feed.suggestedAccountId);
  const started = useRef(false);
  const runImport = useCallback(
    async (accountId: string, setupOnly: boolean): Promise<void> => {
      started.current = true;
      setState({ kind: "running", from: feed.startDay });
      const request = {
        companyId,
        feedId: feed.id,
        accountId,
        dryRun: false,
        matchedOnly: false,
      };
      if (setupOnly) {
        const setup = await sync.mutateAsync({
          requestData: { ...request, setupOnly: true },
        });
        if (!setup.success) {
          setState({ kind: "failed", message: setup.message });
          return;
        }
      }
      const result = await sync.mutateAsync({ requestData: request });
      setState(
        result.success
          ? { kind: "done", result: result.data.result }
          : { kind: "failed", message: result.message },
      );
      await onChanged();
    },
    [companyId, feed.id, feed.startDay, onChanged, sync],
  );
  // Banks serve the full year only for about an hour after the login: start right away.
  useEffect(() => {
    if (
      autoImport &&
      interactive &&
      !started.current &&
      feed.accountId &&
      feed.privacyConfigured &&
      !feed.through
    ) {
      started.current = true;
      void runImport(feed.accountId, false);
    }
  }, [autoImport, interactive, feed, runImport]);
  const running = state?.kind === "running";
  return (
    <Div
      data-bank-feed={feed.id}
      className="flex min-w-0 flex-col gap-4 rounded-xl border bg-card p-4"
    >
      <Div className="flex min-w-0 flex-wrap items-start justify-between gap-3">
        <Div className="min-w-0 space-y-1">
          <P className="font-semibold">
            {feed.name}
            {feed.currency && !feed.name.includes(feed.currency)
              ? ` · ${feed.currency}`
              : ""}
          </P>
          <P className="text-sm text-muted-foreground">
            {feed.accountId && feed.ledgerLabel
              ? t("bookedInto", { account: feed.ledgerLabel })
              : t("notInBooks")}
          </P>
          <P className="text-xs text-muted-foreground">
            {[
              feed.through
                ? `${t("through")} ${formatDocDate(feed.through, locale)}`
                : undefined,
              `${t("consentUntil")} ${formatDocDate(feed.consentUntil, locale)}`,
            ]
              .filter(Boolean)
              .join(" · ")}
          </P>
        </Div>
        {interactive && feed.accountId && feed.privacyConfigured && (
          <Div className="flex flex-wrap gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() =>
                void import("./privacy/definition").then((m) =>
                  push(m.default.GET, { data: { connectionId: feed.id } }),
                )
              }
            >
              {t("review")}
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={running}
              onClick={() => {
                if (feed.accountId) {
                  void runImport(feed.accountId, false);
                }
              }}
            >
              {t(feed.through ? "importNew" : "importFirst")}
            </Button>
          </Div>
        )}
      </Div>
      {interactive && !feed.accountId && (
        <Div className="flex flex-col gap-3 rounded-lg border border-dashed p-3">
          <P className="text-sm">{t("mapHint")}</P>
          <Div className="flex flex-wrap items-center gap-2">
            <BankAccountPicker
              companyId={companyId}
              accountId={ledger}
              accountName={
                feed.suggestedAccountId === ledger
                  ? feed.ledgerLabel
                  : undefined
              }
              onSelect={setLedger}
            />
            <Button
              type="button"
              size="sm"
              disabled={!ledger || running}
              onClick={() => {
                if (ledger) {
                  void runImport(ledger, true);
                }
              }}
            >
              {t("mapAction")}
            </Button>
          </Div>
        </Div>
      )}
      {interactive && feed.accountId && !feed.privacyConfigured && (
        <Div className="flex flex-wrap items-center gap-2">
          <P className="text-sm">{t("privacyBeforeImport")}</P>
          <Button
            type="button"
            size="sm"
            onClick={() =>
              void import("./privacy/definition").then(({ default: privacy }) =>
                push(privacy.PATCH, {
                  data: {
                    connectionId: feed.id,
                    firstSetup: true,
                    mode: "mixed",
                    operation: "policy",
                  },
                }),
              )
            }
          >
            {t("privacyAction")}
          </Button>
        </Div>
      )}
      {state?.kind === "running" && (
        <Div
          aria-live="polite"
          aria-busy
          className="flex flex-col gap-2 rounded-lg bg-muted/50 p-3"
        >
          <P className="text-sm font-medium">
            {state.from
              ? t("importRunning", {
                  date: formatDocDate(state.from, locale),
                })
              : t("importRunningNew")}
          </P>
          <P className="text-xs text-muted-foreground">
            {t("importRunningHint")}
          </P>
          <Div className="h-1.5 w-full overflow-hidden rounded-full bg-muted">
            <Div className="h-full w-1/3 animate-pulse rounded-full bg-primary" />
          </Div>
        </Div>
      )}
      {state?.kind === "failed" && (
        <ResultBanner
          variant="danger"
          title={t("importFailed")}
          message={state.message}
        />
      )}
      {state?.kind === "done" && (
        <ImportSummary
          result={state.result}
          feedId={feed.id}
          companyId={companyId}
        />
      )}
    </Div>
  );
}

export function BankFeedListWidget(): JSX.Element {
  const t = useWidgetTranslation<typeof definition.GET>();
  const data = useWidgetValue<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const submit = useWidgetOnSubmit();
  const { push } = useWidgetNavigation();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const read = useWidgetEndpointMutations()?.read;
  const companyId = form.watch("companyId");
  const params = useSearchParams();
  const notice = params.get("bankConsent");
  const failure = parseConsentFailureReason(params.get(consentFailureParam));
  const accounts = data?.feeds ?? [];
  const refresh = useCallback(async (): Promise<void> => {
    await read?.refetch();
  }, [read]);
  const connect = (): void =>
    void import("./enable-banking/connect/definition").then((m) =>
      push(m.default.POST, { data: { companyId } }),
    );
  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t("title")}
        subtitle={t("description")}
        actions={
          interactive && companyId ? (
            <>
              {accounts.some(({ accountId }) => accountId) && (
                <Button
                  variant="outline"
                  type="button"
                  size="sm"
                  onClick={() =>
                    void import("./balances/definition").then((m) =>
                      push(m.default.GET, { data: { companyId } }),
                    )
                  }
                >
                  {t("balances.openCheck")}
                </Button>
              )}
              {accounts.length > 0 && (
                <Button
                  variant="outline"
                  type="button"
                  size="sm"
                  onClick={connect}
                >
                  {t("connect")}
                </Button>
              )}
            </>
          ) : undefined
        }
      />
      {notice === "connected" && (
        <ResultBanner
          variant="success"
          title={t("connectedTitle")}
          message={t("connected")}
        />
      )}
      {notice === "failed" && (
        <ResultBanner
          variant="danger"
          title={t("failedTitle")}
          message={failure ? t(`consentFailure.${failure}`) : t("failed")}
        >
          {interactive && companyId && (
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2 self-start"
              onClick={connect}
            >
              {t("connectAgain")}
            </Button>
          )}
        </ResultBanner>
      )}
      {interactive && (
        <Div className="flex flex-wrap items-center gap-3">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(id) => {
              form.reset({ companyId: id, checkApplication: false });
              submit?.();
            }}
          />
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {data && !accounts.length && (
        <EmptyBlock
          className="rounded-lg border bg-card"
          title={t("empty")}
          message={t("linking")}
          action={
            interactive && companyId
              ? { label: t("connect"), onClick: connect }
              : undefined
          }
          secondaryAction={
            interactive && companyId
              ? {
                  label: t("importFile"),
                  variant: "outline",
                  onClick: () =>
                    void import("../bank/import/definition").then((m) =>
                      push(m.default.POST, { data: { companyId } }),
                    ),
                }
              : undefined
          }
        />
      )}
      {companyId &&
        accounts.map((feed) => (
          <FeedCard
            key={feed.id}
            feed={feed}
            companyId={companyId}
            autoImport={notice === "connected"}
            onChanged={refresh}
          />
        ))}
      {interactive && (
        <Div className="flex flex-wrap items-center gap-3">
          {companyId && notice !== "connected" && (
            <Button
              type="button"
              variant="link"
              size="sm"
              className="px-0 text-muted-foreground"
              onClick={() => {
                form.setValue("checkApplication", true);
                submit?.();
              }}
            >
              {t("check")}
            </Button>
          )}
        </Div>
      )}
      {data?.application && (
        <P className="text-sm">
          {t(
            data.application === "unavailable"
              ? "appUnavailable"
              : data.application,
          )}
        </P>
      )}
    </WidgetShell>
  );
}

export function BankFeedSyncWidget({
  field: { children },
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const locale = useWidgetLocale();
  const data = useWidgetValue<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const interactive = useWidgetIsInteractive() && !responseOnly;
  const companyId = form.watch("companyId");
  const startDayId = useId();
  const feedId = form.watch("feedId");
  const accountId = form.watch("accountId");
  const readOptions = useMemo(
    () => ({
      read: {
        initialState: {
          companyId,
          directoryCountry: undefined,
          directoryPersonal: undefined,
        },
        queryOptions: { enabled: interactive && Boolean(companyId) },
        formOptions: { persistForm: false },
      },
    }),
    [companyId, interactive],
  );
  const feedRead = useEndpoint(
    { GET: definition.GET },
    readOptions,
    useWidgetLogger(),
    useWidgetUser(),
  ).read;
  const feeds = feedRead?.data?.feeds;
  const feed = feeds?.find((row) => row.id === feedId);
  const setup = feed ? !feed.accountId : form.watch("setupOnly");
  const submit = useWidgetOnSubmit();
  const submitting = useWidgetIsSubmitting();
  const start = (dryRun: boolean): void => {
    form.setValue("dryRun", dryRun);
    form.setValue("matchedOnly", false);
    form.setValue("setupOnly", Boolean(setup));
    submit?.();
  };
  const navigation = useWidgetNavigation();
  const result = data?.result;
  return (
    <WidgetShell layout="page">
      <BankPageHeader
        title={t(setup || result?.setupFeedId ? "setup" : "sync")}
        subtitle={t(setup || result?.setupFeedId ? "setupHint" : "dailyHint")}
      />
      {result && !result.setupFeedId && (
        <Div className="space-y-4 rounded-lg border bg-card p-4">
          <Div className="space-y-1">
            <H2 className="text-base font-semibold">
              {t(result.preview ? "previewResult" : "importResult")}
            </H2>
            {result.bankAccountName && (
              <P className="text-sm break-words">{result.bankAccountName}</P>
            )}
          </Div>
          <ImportSummary
            result={result}
            feedId={feedId}
            companyId={companyId}
          />
          {result.suppliers?.length > 0 && (
            <Div className="space-y-2 border-t pt-3">
              <P className="font-medium">{t("supplierTotals")}</P>
              {result.suppliers.map((row) => (
                <Div
                  key={(row.supplierId ?? row.name) + row.currency}
                  className="flex justify-between gap-3 text-sm"
                >
                  <Span className="min-w-0 break-words">{row.name}</Span>
                  <Span className="whitespace-nowrap tabular-nums">
                    {formatMoney(row.amount, row.currency, locale)}
                  </Span>
                </Div>
              ))}
            </Div>
          )}
        </Div>
      )}
      {interactive && !result && (
        <Div className="flex max-w-xl flex-col gap-4 rounded-xl border bg-card p-4">
          <DocumentScopePicker
            kind="company"
            required
            value={companyId}
            onSelect={(id) =>
              form.reset({ companyId: id, dryRun: true, matchedOnly: false })
            }
          />
          {feed ? (
            <P className="font-semibold">
              {feed.name} {feed.currency}
            </P>
          ) : (
            <Select
              value={feedId ?? ""}
              onValueChange={(id) => {
                const selected = feeds?.find((row) => row.id === id);
                form.reset({
                  companyId,
                  feedId: id,
                  accountId:
                    selected?.accountId ?? selected?.suggestedAccountId,
                  startDay:
                    selected?.startDay ?? new Date().toISOString().slice(0, 10),
                  dryRun: true,
                  matchedOnly: false,
                  setupOnly: !selected?.accountId,
                });
              }}
            >
              <SelectTrigger aria-label={t("select")}>
                <SelectValue placeholder={t("select")} />
              </SelectTrigger>
              <SelectContent>
                {feeds?.map((row) => (
                  <SelectItem value={row.id} key={row.id}>
                    {row.name} {row.currency}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          {setup ? (
            <>
              <BankAccountPicker
                companyId={companyId}
                accountId={accountId}
                accountName={
                  feed?.suggestedAccountId === accountId
                    ? feed?.ledgerLabel
                    : undefined
                }
                onSelect={(id) => form.setValue("accountId", id)}
              />
              <Div className="space-y-1">
                <Label htmlFor={startDayId}>{t(children.startDay.label)}</Label>
                <Input
                  id={startDayId}
                  type="date"
                  value={form.watch("startDay") ?? ""}
                  onChangeText={(value) =>
                    form.setValue("startDay", value || undefined, {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                />
              </Div>
            </>
          ) : (
            feed && (
              <>
                <P>{feed.ledgerLabel}</P>
                {feed.through && (
                  <BooleanFieldWidget
                    fieldName="daily"
                    field={children.daily}
                  />
                )}
              </>
            )
          )}
          <Button
            data-testid="endpoint-submit"
            type="button"
            disabled={submitting || !feed || !accountId}
            onClick={() => start(true)}
          >
            {t(setup ? "setup" : "previewAction")}
          </Button>
        </Div>
      )}
      {interactive && result && !result.setupFeedId && (
        <Div className="flex flex-wrap gap-2">
          {result.preview && (
            <Button
              type="button"
              disabled={submitting}
              onClick={() => start(false)}
            >
              {t(
                (result.eligibleBookings ?? result.imported) > result.skipped
                  ? "apply"
                  : "finishPeriod",
              )}
            </Button>
          )}
          {result.preview && (
            <Button
              variant="outline"
              type="button"
              onClick={() =>
                void import("./privacy/definition").then((m) =>
                  navigation.push(m.default.GET, {
                    data: { connectionId: feedId },
                  }),
                )
              }
            >
              {t("privacyAction")}
            </Button>
          )}
        </Div>
      )}
      <FormAlertWidget field={{}} />
      {result?.setupFeedId && (
        <Div className="flex flex-wrap items-center gap-3 rounded-lg border bg-card p-4">
          <P>{t("setupSaved")}</P>
          {interactive && (
            <Button
              type="button"
              size="sm"
              onClick={() =>
                void import("./privacy/definition").then((m) =>
                  navigation.push(m.default.PATCH, {
                    data: {
                      connectionId: result.setupFeedId,
                      companyId,
                      firstSetup: true,
                      mode: "mixed",
                      operation: "policy",
                    },
                  }),
                )
              }
            >
              {t("privacyAction")}
            </Button>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}

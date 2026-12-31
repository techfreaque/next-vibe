"use client";

import {
  formatCurrency,
  formatTimestamp,
} from "next-vibe/core/i18n/core/localization-utils";
import { useWebsiteOn } from "next-vibe/core/installation-modules/client-modules";
import { findProviderKey } from "next-vibe/env/providers/catalog";
import { scopedTranslation as providerTranslation } from "next-vibe/env/providers/i18n";
import { PROVIDER_GROUPS } from "next-vibe/env/providers/types";
import { isUnlocksKey } from "next-vibe/env/providers/unlocks";
import { SetupStepContext } from "next-vibe/env/settings/setup/step-context";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "next-vibe/ui/components/dropdown-menu";
import { MoreHorizontal } from "next-vibe/ui/components/icons/MoreHorizontal";
import { Input } from "next-vibe/ui/components/input";
import { ExternalLink } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import {
  StatusPill,
  type StatusPillVariant,
} from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetEndpointMutations,
  useWidgetForm,
  useWidgetLocale,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { PasswordFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/password-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useContext, useState } from "react";

import type { Subscription } from "../ai-stream/providers/native-agent/accounts/schema";
import {
  claudeAccountName,
  ClaudeAccountQuota,
  ClaudeAccountStatus,
} from "./accounts/widget";
import { BackButton } from "./back-button";
import type definition from "./definition";
import type { AiProvidersResponse } from "./definition";
import type { ProviderFacts } from "./facts/schema";
import { ProviderFactsLine } from "./facts/widget";
import type { AiProvidersT } from "./i18n";
import { modelsOfKey } from "./key-models";
import { OwnServerList } from "./own-servers/widget";
import {
  PROVIDER_KEY_PROBLEMS,
  PROVIDER_KEY_STATES,
  type ProviderKeyState,
  type ProviderKeyStatus,
} from "./schema";
import { QuotaWindowBar } from "./usage/quota-window";

type Quota = AiProvidersResponse["quotas"][number];
type Locale = ReturnType<typeof useWidgetLocale>;

/** Models the key form names before it only counts them. */
const NAMED_MODELS = 6;

const KEY_VARIANTS: Record<ProviderKeyState, StatusPillVariant> = {
  rejected: "danger",
  empty: "danger",
  paused: "warning",
  low: "warning",
  unreachable: "warning",
  restart: "info",
  removed: "muted",
  working: "success",
  saved: "muted",
  missing: "muted",
};

function formatAmount(
  amount: number,
  unit: "usd" | "credits",
  locale: Locale,
  t: AiProvidersT,
): string {
  return unit === "usd"
    ? formatCurrency(amount, "USD", locale)
    : t("list.credits", { amount: Math.round(amount).toLocaleString(locale) });
}

/** What a person needs to know about a key besides its state. */
function keyFacts(
  status: ProviderKeyStatus,
  locale: Locale,
  t: AiProvidersT,
): string {
  const { balance, pausedUntil, detail } = status;
  return [
    balance
      ? t("list.balance", {
          amount: formatAmount(balance.amount, balance.unit, locale, t),
        })
      : null,
    balance && balance.lowBelow !== null
      ? t("list.lowBelow", {
          amount: formatAmount(balance.lowBelow, balance.unit, locale, t),
        })
      : null,
    balance && Date.now() - Date.parse(balance.readAt) > 3_600_000
      ? t("list.asOf", { time: formatTimestamp(balance.readAt, locale) })
      : null,
    pausedUntil
      ? t("list.pausedUntil", { time: formatTimestamp(pausedUntil, locale) })
      : null,
    detail,
  ]
    .filter((fact) => fact !== null)
    .join(" · ");
}

function ProviderRow({
  title,
  description,
  facts,
  entries,
  pill,
  children,
}: {
  title: string;
  description?: string;
  facts?: string;
  /** What the administrator noted about the provider. */
  entries?: ProviderFacts;
  pill?: ReactNode;
  children?: ReactNode;
}): JSX.Element {
  return (
    <Div className="flex flex-wrap items-center gap-x-4 gap-y-2 py-3">
      <Div className="flex min-w-0 grow basis-64 flex-col gap-0.5">
        <Div className="flex flex-wrap items-center gap-2">
          <Span className="text-sm font-medium">{title}</Span>
          {pill}
        </Div>
        {facts && <Span className="text-sm">{facts}</Span>}
        {description && (
          <Span className="text-xs text-muted-foreground">{description}</Span>
        )}
        <ProviderFactsLine facts={entries} />
      </Div>
      {children && (
        <Div className="flex flex-wrap items-center gap-2">{children}</Div>
      )}
    </Div>
  );
}

function KeyRow({
  status,
  writable,
  entries,
  onEdit,
  onEditFacts,
  onRemove,
  t,
}: {
  status: ProviderKeyStatus;
  writable: boolean;
  entries?: ProviderFacts;
  onEdit: (envKey: string) => void;
  onEditFacts: (provider: string) => void;
  onRemove: (envKey: string) => void;
  t: AiProvidersT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t: tProvider } = providerTranslation.scopedT(locale);
  const hasKey = status.state !== "missing";
  const models = modelsOfKey(status.envKey);
  const needsMoney = status.state === "empty" || status.state === "low";
  return (
    <ProviderRow
      title={status.name}
      description={
        models.length > 0 && models.length <= NAMED_MODELS
          ? t("key.brings", { models: models.join(", ") })
          : [
              isUnlocksKey(status.envKey)
                ? tProvider(`keys.${status.envKey}`)
                : "",
              models.length > 0
                ? t("list.models", { count: models.length })
                : "",
            ]
              .filter(Boolean)
              .join(" ")
      }
      facts={keyFacts(status, locale, t)}
      entries={entries}
      pill={
        <StatusPill
          status={status.state}
          variant={KEY_VARIANTS[status.state]}
          label={t(`list.states.${status.state}`)}
        />
      }
    >
      {hasKey && (
        <ExternalLink
          href={status.accountUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-primary underline-offset-4 hover:underline"
        >
          {t(needsMoney ? "list.topUp" : "list.openAccount")}
        </ExternalLink>
      )}
      {writable && (
        <Button
          type="button"
          variant={status.state === "rejected" ? "default" : "outline"}
          size="sm"
          onClick={() => onEdit(status.envKey)}
        >
          {t(hasKey ? "list.replaceKey" : "list.addKey")}
        </Button>
      )}
      {hasKey && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("list.moreActions", { name: status.name })}
            >
              <MoreHorizontal className="h-4 w-4" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuItem onSelect={() => onEditFacts(status.envKey)}>
              {t("list.editFacts")}
            </DropdownMenuItem>
            {writable && status.state !== "removed" && (
              <DropdownMenuItem onSelect={() => onRemove(status.envKey)}>
                {t("list.removeKey")}
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </ProviderRow>
  );
}

const byState = (left: ProviderKeyStatus, right: ProviderKeyStatus): number =>
  PROVIDER_KEY_STATES.indexOf(left.state) -
  PROVIDER_KEY_STATES.indexOf(right.state);

function QuotaStatus({
  quota,
  t,
}: {
  quota: Quota | undefined;
  t: AiProvidersT;
}): JSX.Element | null {
  if (!quota?.policy) {
    return null;
  }
  const reason = quota.policy.reason ?? "eligible";
  return (
    <StatusPill
      status={reason}
      variant={
        reason === "exhausted"
          ? "danger"
          : reason === "eligible"
            ? "success"
            : "muted"
      }
      label={t(`usage.reasons.${reason}`)}
    />
  );
}

function SubscriptionSection({
  subscription,
  quotas,
  onSignIn,
  onRemove,
  t,
}: {
  subscription: AiProvidersResponse["subscriptions"][number];
  quotas: Quota[];
  onSignIn: (provider: Subscription, account?: string) => void;
  onRemove: (account: string) => void;
  t: AiProvidersT;
}): JSX.Element {
  const { provider, signedIn, email } = subscription;
  const title = t(`accounts.providers.${provider}`);
  const accounts =
    provider === "claude-code"
      ? (quotas.find((quota) => quota.accounts)?.accounts ?? [])
      : [];

  if (provider === "claude-code") {
    return (
      <SectionGroup title={title}>
        <Div className="flex flex-col gap-5">
          {accounts.map((account) => (
            <Div key={account.id} className="flex flex-col gap-3">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <Div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Span className="min-w-0 break-all text-sm font-medium">
                    {claudeAccountName(account, t)}
                  </Span>
                  <ClaudeAccountStatus account={account} t={t} />
                </Div>
                {(account.id !== "main" || !account.signedIn) && (
                  <Div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      variant={account.signedIn ? "outline" : "default"}
                      size="sm"
                      onClick={() => onSignIn(provider, account.id)}
                    >
                      {t(account.signedIn ? "list.signInAgain" : "list.signIn")}
                    </Button>
                    {account.id !== "main" && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => onRemove(account.id)}
                      >
                        {t("accounts.remove.submit")}
                      </Button>
                    )}
                  </Div>
                )}
              </Div>
              <ClaudeAccountQuota account={account} withStatus={false} t={t} />
            </Div>
          ))}
          <Div className="flex">
            <Button
              type="button"
              variant={signedIn ? "outline" : "default"}
              size="sm"
              onClick={() => onSignIn(provider, signedIn ? undefined : "main")}
            >
              {t(signedIn ? "list.addAccount" : "list.signIn")}
            </Button>
          </Div>
        </Div>
      </SectionGroup>
    );
  }
  return (
    <SectionGroup title={title}>
      <Div className="flex flex-col gap-4">
        <Div className="flex flex-wrap items-center justify-between gap-2">
          <Div className="flex min-w-0 flex-wrap items-center gap-2">
            {email && (
              <Span className="min-w-0 break-all text-sm font-medium">
                {email}
              </Span>
            )}
            <StatusPill
              status={signedIn ? "signed-in" : "signed-out"}
              variant={signedIn ? "success" : "danger"}
              label={t(signedIn ? "list.signedIn" : "list.signedOut")}
            />
            {signedIn && quotas.length === 1 && (
              <QuotaStatus quota={quotas[0]} t={t} />
            )}
          </Div>
          <Button
            type="button"
            variant={signedIn ? "outline" : "default"}
            size="sm"
            onClick={() => onSignIn(provider)}
          >
            {t(signedIn ? "list.signInAgain" : "list.signIn")}
          </Button>
        </Div>
        {signedIn &&
          quotas.map((quota) => (
            <Div key={quota.provider} className="flex flex-col gap-3">
              {quotas.length > 1 && (
                <Div className="flex flex-wrap items-center gap-2">
                  <Span className="text-sm font-medium">
                    {t(quota.provider)}
                  </Span>
                  <QuotaStatus quota={quota} t={t} />
                </Div>
              )}
              {quota.weekly && (
                <QuotaWindowBar
                  title={t("usage.weekly")}
                  quota={quota.weekly}
                  t={t}
                />
              )}
              {quota.fiveHour && (
                <QuotaWindowBar
                  title={t("usage.fiveHour")}
                  quota={quota.fiveHour}
                  t={t}
                />
              )}
              {quota.probeError && (
                <Span
                  className="text-xs text-destructive"
                  title={quota.probeError.detail ?? quota.probeError.reason}
                >
                  {t("usage.probeError")}
                </Span>
              )}
            </Div>
          ))}
      </Div>
    </SectionGroup>
  );
}

const QUOTAS_OF: Record<Subscription, readonly Quota["provider"][]> = {
  "claude-code": ["claude-code"],
  codex: ["codex"],
  antigravity: ["antigravity-google", "antigravity-claude"],
};

export function AiProvidersWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const form = useWidgetForm<typeof definition.GET>();
  const locale = useWidgetLocale();
  const isMcp = useIsMcp();
  const responseOnly = useWidgetResponseOnly();
  const mutations = useWidgetEndpointMutations();
  const { push } = useWidgetNavigation();
  const [checking, setChecking] = useState(false);
  const [query, setQuery] = useState("");
  const { t: tProvider } = providerTranslation.scopedT(locale);
  const websiteOn = useWebsiteOn();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (!value) {
    return <LoadingBlock />;
  }

  const refresh = (): void => {
    void (async (): Promise<void> => {
      setChecking(true);
      form.setValue("refresh", true);
      await mutations?.read?.refetch();
      setChecking(false);
    })();
  };
  const openKey = (envKey: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.PATCH, { data: { envKey } });
    })();
  };
  const openRemoveKey = (envKey: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.DELETE, { data: { envKey } });
    })();
  };
  const openSignIn = (provider: Subscription, account?: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./accounts/definition");
      push(def.default.POST, { data: { provider, account } });
    })();
  };
  const signInFirst = (provider: Subscription): void =>
    openSignIn(provider, provider === "claude-code" ? "main" : undefined);
  const openRemove = (account: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./accounts/definition");
      push(def.default.DELETE, {
        data: { account },
        popNavigationOnSuccess: 1,
      });
    })();
  };
  const factsOf = (provider: string): ProviderFacts | undefined =>
    value.facts.find((entry) => entry.provider === provider);
  const openFacts = (provider: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./facts/definition");
      push(def.default.PATCH, { data: factsOf(provider) ?? { provider } });
    })();
  };
  const openRules = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../usage-policy/settings/definition");
      push(def.default.GET);
    })();
  };

  // A private installation sees these providers once it holds a key for one.
  const showsGroup = (group: (typeof PROVIDER_GROUPS)[number]): boolean =>
    group !== "uncensored" ||
    websiteOn ||
    value.keys.some(
      (status) => status.group === group && status.state !== "missing",
    );
  const searched = query.trim().toLocaleLowerCase(locale);
  const found = value.keys
    .filter(
      (status) =>
        showsGroup(status.group) &&
        [
          status.name,
          isUnlocksKey(status.envKey) ? tProvider(`keys.${status.envKey}`) : "",
          ...(searched ? modelsOfKey(status.envKey) : []),
        ].some((text) => text.toLocaleLowerCase(locale).includes(searched)),
    )
    .toSorted(byState);
  const problems = value.keys
    .filter(({ state }) => PROVIDER_KEY_PROBLEMS.has(state))
    .toSorted(byState);
  // What works here comes first, then what else there is, by what it is for.
  const sections = [
    {
      key: "connected",
      title: t("list.connected"),
      // A problem has its row at the top, a search shows every match here.
      keys: found.filter(
        (status) =>
          status.state !== "missing" &&
          (searched !== "" || !problems.includes(status)),
      ),
    },
    ...PROVIDER_GROUPS.map((group) => ({
      key: group,
      title: t("list.more", { group: tProvider(`groups.${group}.title`) }),
      keys: found.filter(
        (status) => status.group === group && status.state === "missing",
      ),
    })),
  ].filter(({ keys }) => keys.length > 0);
  const installed = value.subscriptions.filter((entry) => entry.installed);
  // Where nobody connected one, they are an offer at the end and no problem.
  const subscribed = installed.some(({ signedIn }) => signedIn);
  const signedOut = subscribed
    ? installed.filter(({ signedIn }) => !signedIn)
    : [];

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        actions={
          responseOnly ? undefined : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={checking}
              onClick={refresh}
            >
              {t("list.refresh")}
            </Button>
          )
        }
      />
      {signedOut.length + problems.length > 0 && (
        <SectionGroup title={t("list.attention")}>
          <Div className="-my-3 flex flex-col divide-y">
            {signedOut.map(({ provider }) => (
              <ProviderRow
                key={provider}
                title={t(`accounts.providers.${provider}`)}
                pill={
                  <StatusPill
                    status="signed-out"
                    variant="danger"
                    label={t("list.signedOut")}
                  />
                }
              >
                <Button
                  type="button"
                  size="sm"
                  onClick={() => signInFirst(provider)}
                >
                  {t("list.signIn")}
                </Button>
              </ProviderRow>
            ))}
            {problems.map((status) => (
              <KeyRow
                key={status.envKey}
                status={status}
                writable={value.writable}
                entries={factsOf(status.envKey)}
                onEdit={openKey}
                onEditFacts={openFacts}
                onRemove={openRemoveKey}
                t={t}
              />
            ))}
          </Div>
        </SectionGroup>
      )}
      <OwnServerList
        servers={value.servers}
        renderDetails={(server) => (
          <ProviderFactsLine facts={factsOf(server.id)} />
        )}
        renderActions={(server) => (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => openFacts(server.id)}
          >
            {t("list.editFacts")}
          </Button>
        )}
      />
      {!value.writable && (
        <P className="text-sm text-muted-foreground">{t("list.readOnly")}</P>
      )}
      {!responseOnly && (
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={t("list.search")}
          aria-label={t("list.search")}
        />
      )}
      {sections.length === 0 && (
        <P className="py-6 text-center text-sm text-muted-foreground">
          {t("list.noMatch")}
        </P>
      )}
      {sections.map(({ key, title, keys }) => (
        <SectionGroup key={key} title={title} wrapTitle>
          <Div className="-my-3 flex flex-col divide-y">
            {keys.map((status) => (
              <KeyRow
                key={status.envKey}
                status={status}
                writable={value.writable}
                entries={factsOf(status.envKey)}
                onEdit={openKey}
                onEditFacts={openFacts}
                onRemove={openRemoveKey}
                t={t}
              />
            ))}
          </Div>
        </SectionGroup>
      ))}
      {!subscribed && installed.length > 0 && !responseOnly && (
        <SectionGroup title={t("list.subscriptions")}>
          <Div className="-my-3 flex flex-col divide-y">
            {installed.map(({ provider }) => (
              <ProviderRow
                key={provider}
                title={t(`accounts.providers.${provider}`)}
              >
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => signInFirst(provider)}
                >
                  {t("list.signIn")}
                </Button>
              </ProviderRow>
            ))}
          </Div>
        </SectionGroup>
      )}
      {subscribed && (
        <Div className="flex flex-wrap items-center justify-between gap-2 pt-4">
          <Div className="flex min-w-0 flex-col gap-1">
            <Span className="text-base font-semibold">
              {t("list.subscriptions")}
            </Span>
            <P className="text-sm text-muted-foreground">
              {t("list.subscriptionsHint")}
            </P>
          </Div>
          {!responseOnly && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={openRules}
            >
              {t("list.rules")}
            </Button>
          )}
        </Div>
      )}
      {(subscribed ? installed : []).map((subscription) => (
        <SubscriptionSection
          key={subscription.provider}
          subscription={subscription}
          quotas={value.quotas.filter(({ provider }) =>
            QUOTAS_OF[subscription.provider].includes(provider),
          )}
          onSignIn={openSignIn}
          onRemove={openRemove}
          t={t}
        />
      ))}
    </WidgetShell>
  );
}
AiProvidersWidget.cliWidget = true;

/** What somebody gets for this key, before they pay for one. */
function KeyBrings({
  envKey,
  t,
}: {
  envKey: string;
  t: AiProvidersT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t: tProvider } = providerTranslation.scopedT(locale);
  const models = modelsOfKey(envKey);
  return (
    <Div className="flex flex-col gap-1">
      {models.length === 0 && isUnlocksKey(envKey) && (
        <P className="text-sm">{tProvider(`keys.${envKey}`)}</P>
      )}
      {models.length > 0 && (
        <P className="text-sm text-muted-foreground">
          {models.length > NAMED_MODELS
            ? t("key.bringsSome", {
                count: models.length,
                models: models.slice(0, NAMED_MODELS).join(", "),
              })
            : t("key.brings", { models: models.join(", ") })}
        </P>
      )}
    </Div>
  );
}

export function AiProviderKeyWidget({
  field,
}: {
  field: typeof definition.PATCH.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.PATCH>();
  const t = useWidgetTranslation<typeof definition.PATCH>();
  const form = useWidgetForm<typeof definition.PATCH>();
  const locale = useWidgetLocale();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const inSetup = useContext(SetupStepContext) !== null;
  const key = findProviderKey(form.watch("envKey") ?? "");

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  if (value) {
    return (
      <WidgetShell>
        <WidgetHeader
          size="page"
          backButton={<BackButton label={t("list.back")} />}
          title={t("key.title")}
          about={value.name}
        />
        <P className="text-sm">
          {t(value.checked ? "key.savedWorks" : "key.savedUnchecked", {
            provider: value.name,
          })}
        </P>
        {value.balance && (
          <P className="text-sm">
            {t("list.balance", {
              amount: formatAmount(
                value.balance.amount,
                value.balance.unit,
                locale,
                t,
              ),
            })}
          </P>
        )}
        <P className="text-sm text-muted-foreground">
          {t(inSetup ? "key.restartInSetup" : "key.restart")}
        </P>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        backButton={<BackButton label={t("list.back")} />}
        title={t("key.title")}
        about={key?.name}
      />
      {!responseOnly && (
        <Div className="flex max-w-2xl flex-col gap-4">
          <FormAlertWidget field={{}} />
          {key ? (
            <ExternalLink
              href={key.keyUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="self-start text-sm text-primary underline underline-offset-4"
            >
              {t("key.getKey", { provider: key.name })}
            </ExternalLink>
          ) : (
            <TextFieldWidget fieldName="envKey" field={field.children.envKey} />
          )}
          {key && <KeyBrings envKey={key.envKey} t={t} />}
          <PasswordFieldWidget
            fieldName="apiKey"
            field={field.children.apiKey}
          />
          <Div className="flex">
            <SubmitButtonWidget<typeof definition.PATCH>
              field={{
                text: "key.submit",
                loadingText: "key.checking",
                icon: "key",
              }}
            />
          </Div>
        </Div>
      )}
    </WidgetShell>
  );
}
AiProviderKeyWidget.cliWidget = true;

export function AiProviderKeyRemoveWidget({
  field,
}: {
  field: typeof definition.DELETE.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const form = useWidgetForm<typeof definition.DELETE>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();
  const key = findProviderKey(form.watch("envKey") ?? "");

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  return (
    <WidgetShell>
      <WidgetHeader
        size="page"
        backButton={<BackButton label={t("list.back")} />}
        title={t("key.remove.title")}
        about={value?.name ?? key?.name}
      />
      {value ? (
        <P className="text-sm">{t("key.remove.done")}</P>
      ) : (
        !responseOnly && (
          <Div className="flex max-w-2xl flex-col gap-4">
            <P className="text-sm">{t("key.remove.description")}</P>
            <FormAlertWidget field={{}} />
            {!key && (
              <TextFieldWidget
                fieldName="envKey"
                field={field.children.envKey}
              />
            )}
            <Div className="flex">
              <SubmitButtonWidget<typeof definition.DELETE>
                field={{ text: "key.remove.submit", icon: "trash" }}
              />
            </Div>
          </Div>
        )
      )}
    </WidgetShell>
  );
}
AiProviderKeyRemoveWidget.cliWidget = true;

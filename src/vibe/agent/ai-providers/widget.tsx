"use client";

import {
  formatCurrency,
  formatTimestamp,
} from "next-vibe/core/i18n/core/localization-utils";
import { findProviderKey } from "next-vibe/env/providers/catalog";
import { scopedTranslation as providerTranslation } from "next-vibe/env/providers/i18n";
import { PROVIDER_GROUPS } from "next-vibe/env/providers/types";
import { isUnlocksKey } from "next-vibe/env/providers/unlocks";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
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
import { type JSX, type ReactNode, useState } from "react";

import type { Subscription } from "../ai-stream/providers/native-agent/accounts/schema";
import {
  claudeAccountName,
  ClaudeAccountQuota,
  ClaudeAccountStatus,
} from "../coding-agent/accounts/widget";
import {
  type CodingAgentT,
  scopedTranslation as codingAgentTranslation,
} from "../coding-agent/i18n";
import { QuotaWindowBar } from "../coding-agent/usage/quota-window";
import type definition from "./definition";
import type { AiProvidersResponse } from "./definition";
import type { AiProvidersT } from "./i18n";
import {
  PROVIDER_KEY_PROBLEMS,
  PROVIDER_KEY_STATES,
  type ProviderKeyState,
  type ProviderKeyStatus,
} from "./schema";

type Quota = AiProvidersResponse["quotas"][number];
type Locale = ReturnType<typeof useWidgetLocale>;

const KEY_VARIANTS: Record<ProviderKeyState, StatusPillVariant> = {
  rejected: "danger",
  empty: "danger",
  paused: "warning",
  low: "warning",
  unreachable: "warning",
  restart: "info",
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
  pill,
  children,
}: {
  title: string;
  description?: string;
  facts?: string;
  pill: ReactNode;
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
  withDescription,
  onEdit,
  t,
}: {
  status: ProviderKeyStatus;
  writable: boolean;
  withDescription: boolean;
  onEdit: (envKey: string) => void;
  t: AiProvidersT;
}): JSX.Element {
  const locale = useWidgetLocale();
  const { t: tProvider } = providerTranslation.scopedT(locale);
  const hasKey = status.state !== "missing";
  return (
    <ProviderRow
      title={status.name}
      description={
        withDescription && isUnlocksKey(status.envKey)
          ? tProvider(`keys.${status.envKey}`)
          : undefined
      }
      facts={keyFacts(status, locale, t)}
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
          {t("list.openAccount")}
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
  t: CodingAgentT;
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
      label={t(`codingAgent.usage.reasons.${reason}`)}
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
  const locale = useWidgetLocale();
  const { t: tAgent } = codingAgentTranslation.scopedT(locale);
  const { provider, installed, signedIn, email } = subscription;
  const title = tAgent(`codingAgent.accounts.providers.${provider}`);
  const accounts =
    provider === "claude-code"
      ? (quotas.find((quota) => quota.accounts)?.accounts ?? [])
      : [];

  if (!installed) {
    return (
      <SectionGroup title={title}>
        <Span className="text-sm text-muted-foreground">
          {t("list.notInstalled")}
        </Span>
      </SectionGroup>
    );
  }
  if (provider === "claude-code") {
    return (
      <SectionGroup title={title}>
        <Div className="flex flex-col gap-5">
          {accounts.map((account) => (
            <Div key={account.id} className="flex flex-col gap-3">
              <Div className="flex flex-wrap items-center justify-between gap-2">
                <Div className="flex min-w-0 flex-wrap items-center gap-2">
                  <Span className="min-w-0 break-all text-sm font-medium">
                    {claudeAccountName(account, tAgent)}
                  </Span>
                  <ClaudeAccountStatus account={account} t={tAgent} />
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
                        {tAgent("codingAgent.accounts.remove.submit")}
                      </Button>
                    )}
                  </Div>
                )}
              </Div>
              <ClaudeAccountQuota
                account={account}
                withStatus={false}
                t={tAgent}
              />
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
              <QuotaStatus quota={quotas[0]} t={tAgent} />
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
                    {tAgent(quota.provider)}
                  </Span>
                  <QuotaStatus quota={quota} t={tAgent} />
                </Div>
              )}
              {quota.weekly && (
                <QuotaWindowBar
                  title={tAgent("codingAgent.usage.weekly")}
                  quota={quota.weekly}
                  t={tAgent}
                />
              )}
              {quota.fiveHour && (
                <QuotaWindowBar
                  title={tAgent("codingAgent.usage.fiveHour")}
                  quota={quota.fiveHour}
                  t={tAgent}
                />
              )}
              {quota.probeError && (
                <Span className="text-xs text-destructive">
                  {tAgent("codingAgent.usage.probeErrorSummary", {
                    error: quota.probeError.detail ?? quota.probeError.reason,
                  })}
                </Span>
              )}
            </Div>
          ))}
      </Div>
    </SectionGroup>
  );
}

function BackButton({ label }: { label: string }): JSX.Element | null {
  const { pop, canGoBack } = useWidgetNavigation();
  return canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="-ml-1 gap-1.5 self-start"
    >
      <ChevronLeft className="h-4 w-4" />
      {label}
    </Button>
  ) : null;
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
  const { t: tAgent } = codingAgentTranslation.scopedT(locale);
  const { t: tProvider } = providerTranslation.scopedT(locale);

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
  const openSignIn = (provider: Subscription, account?: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../coding-agent/accounts/definition");
      push(def.default.POST, { data: { provider, account } });
    })();
  };
  const openRemove = (account: string): void => {
    void (async (): Promise<void> => {
      const def = await import("../coding-agent/accounts/definition");
      push(def.default.DELETE, {
        data: { account },
        popNavigationOnSuccess: 1,
      });
    })();
  };
  const openRules = (): void => {
    void (async (): Promise<void> => {
      const def = await import("../usage-policy/settings/definition");
      push(def.default.GET);
    })();
  };

  const signedOut = value.subscriptions.filter(
    ({ installed, signedIn }) => installed && !signedIn,
  );
  const problems = value.keys
    .filter(({ state }) => PROVIDER_KEY_PROBLEMS.has(state))
    .toSorted(byState);

  return (
    <WidgetShell layout="page">
      <WidgetHeader
        size="page"
        title={t("list.title")}
        actions={
          responseOnly ? undefined : (
            <Div className="flex flex-wrap items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={openRules}
              >
                {t("list.rules")}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={checking}
                onClick={refresh}
              >
                {t("list.refresh")}
              </Button>
            </Div>
          )
        }
      />
      {signedOut.length + problems.length > 0 && (
        <SectionGroup title={t("list.attention")}>
          <Div className="-my-3 flex flex-col divide-y">
            {signedOut.map(({ provider }) => (
              <ProviderRow
                key={provider}
                title={tAgent(`codingAgent.accounts.providers.${provider}`)}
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
                  onClick={() =>
                    openSignIn(
                      provider,
                      provider === "claude-code" ? "main" : undefined,
                    )
                  }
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
                withDescription={false}
                onEdit={openKey}
                t={t}
              />
            ))}
          </Div>
        </SectionGroup>
      )}
      {value.subscriptions.map((subscription) => (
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
      {!value.writable && (
        <P className="text-sm text-muted-foreground">{t("list.readOnly")}</P>
      )}
      {PROVIDER_GROUPS.map((group) => (
        <SectionGroup key={group} title={tProvider(`groups.${group}.title`)}>
          <Div className="-my-3 flex flex-col divide-y">
            {value.keys
              .filter((status) => status.group === group)
              .toSorted(byState)
              .map((status) => (
                <KeyRow
                  key={status.envKey}
                  status={status}
                  writable={value.writable}
                  withDescription
                  onEdit={openKey}
                  t={t}
                />
              ))}
          </Div>
        </SectionGroup>
      ))}
    </WidgetShell>
  );
}
AiProvidersWidget.cliWidget = true;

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
  const key = findProviderKey(form.watch("envKey") ?? "");

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  if (value) {
    return (
      <WidgetShell>
        <BackButton label={t("list.back")} />
        <WidgetHeader title={value.name} />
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
        <P className="text-sm text-muted-foreground">{t("key.restart")}</P>
      </WidgetShell>
    );
  }

  return (
    <WidgetShell>
      <BackButton label={t("list.back")} />
      <WidgetHeader title={key?.name ?? t("key.title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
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
          <PasswordFieldWidget
            fieldName="apiKey"
            field={field.children.apiKey}
          />
          <SubmitButtonWidget<typeof definition.PATCH>
            field={{ text: "key.submit", icon: "key" }}
          />
        </Div>
      )}
    </WidgetShell>
  );
}
AiProviderKeyWidget.cliWidget = true;

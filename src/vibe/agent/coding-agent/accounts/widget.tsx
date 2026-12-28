"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { ChevronLeft } from "next-vibe/ui/components/icons/ChevronLeft";
import { ExternalLink } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { SectionGroup } from "next-vibe/ui/components/section-group";
import { Span } from "next-vibe/ui/components/span";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useIsMcp,
  useWidgetForm,
  useWidgetIsSubmitting,
  useWidgetNavigation,
  useWidgetOnSubmit,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import type { JSX } from "react";

import type { ClaudeAccountUsage } from "../../ai-stream/providers/native-agent/quota/schema";
import type { CodingAgentT } from "../i18n";
import { QuotaWindowBar } from "../usage/quota-window";
import type definition from "./definition";

export function claudeAccountName(
  account: Pick<ClaudeAccountUsage, "id" | "email">,
  t: CodingAgentT,
): string {
  return (
    account.email ??
    (account.id === "main"
      ? t("codingAgent.accounts.main")
      : t("codingAgent.accounts.numbered", { number: account.id }))
  );
}

export function ClaudeAccountStatus({
  account,
  t,
}: {
  account: ClaudeAccountUsage;
  t: CodingAgentT;
}): JSX.Element {
  if (!account.signedIn) {
    return (
      <StatusPill
        status="signed-out"
        variant="muted"
        label={t("codingAgent.accounts.signedOut")}
      />
    );
  }
  if (account.next) {
    return (
      <StatusPill
        status="next"
        variant="success"
        label={t("codingAgent.accounts.next")}
      />
    );
  }
  return (
    <StatusPill
      status={account.reason ?? "eligible"}
      variant={account.reason === "exhausted" ? "danger" : "muted"}
      label={t(`codingAgent.usage.reasons.${account.reason ?? "eligible"}`)}
    />
  );
}

/** One account's quota. Also shown inside the Claude row of the usage page. */
export function ClaudeAccountQuota({
  account,
  withStatus = true,
  t,
}: {
  account: ClaudeAccountUsage;
  withStatus?: boolean;
  t: CodingAgentT;
}): JSX.Element {
  return (
    <Div className="flex flex-col gap-3">
      {withStatus && (
        <Div className="flex">
          <ClaudeAccountStatus account={account} t={t} />
        </Div>
      )}
      {account.weekly && (
        <QuotaWindowBar
          title={t("codingAgent.usage.weekly")}
          quota={account.weekly}
          t={t}
        />
      )}
      {account.fiveHour && (
        <QuotaWindowBar
          title={t("codingAgent.usage.fiveHour")}
          quota={account.fiveHour}
          t={t}
        />
      )}
      {account.signedIn && account.stale && (
        <Span className="text-xs text-muted-foreground">
          {t("codingAgent.accounts.unmeasured")}
        </Span>
      )}
      {account.probeError && (
        <Span className="text-xs text-destructive">
          {t("codingAgent.usage.probeErrorSummary", {
            error: account.probeError.detail ?? account.probeError.reason,
          })}
        </Span>
      )}
    </Div>
  );
}

function BackButton({ t }: { t: CodingAgentT }): JSX.Element | null {
  const { pop, canGoBack } = useWidgetNavigation();
  return canGoBack ? (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={() => pop()}
      className="self-start gap-1.5 -ml-1"
    >
      <ChevronLeft className="h-4 w-4" />
      {t("codingAgent.accounts.back")}
    </Button>
  ) : null;
}

export function ClaudeAccountsWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const isMcp = useIsMcp();
  const { push } = useWidgetNavigation();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }
  if (!value) {
    return <LoadingBlock />;
  }

  const handleSignIn = (account?: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.POST, { data: { account } });
    })();
  };
  const handleRemove = (account: string): void => {
    void (async (): Promise<void> => {
      const def = await import("./definition");
      push(def.default.DELETE, {
        data: { account },
        popNavigationOnSuccess: 1,
      });
    })();
  };

  return (
    <WidgetShell>
      <BackButton t={t} />
      <WidgetHeader
        title={t("codingAgent.accounts.title")}
        actions={
          <Button type="button" size="sm" onClick={() => handleSignIn()}>
            {t("codingAgent.accounts.add")}
          </Button>
        }
      />
      <P className="text-sm text-muted-foreground">
        {t("codingAgent.accounts.intro")}
      </P>
      {value.accounts.map((account) => (
        <SectionGroup key={account.id} title={claudeAccountName(account, t)}>
          <ClaudeAccountQuota account={account} t={t} />
          {account.id !== "main" && (
            <Div className="mt-3 flex flex-wrap gap-2">
              <Button
                type="button"
                variant={account.signedIn ? "outline" : "default"}
                size="sm"
                onClick={() => handleSignIn(account.id)}
              >
                {t(
                  account.signedIn
                    ? "codingAgent.accounts.signInAgain"
                    : "codingAgent.accounts.signIn.title",
                )}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => handleRemove(account.id)}
              >
                {t("codingAgent.accounts.remove.submit")}
              </Button>
            </Div>
          )}
        </SectionGroup>
      ))}
    </WidgetShell>
  );
}
ClaudeAccountsWidget.cliWidget = true;

export function ClaudeAccountSignInWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const form = useWidgetForm<typeof definition.POST>();
  const onSubmit = useWidgetOnSubmit();
  const isSubmitting = useWidgetIsSubmitting() ?? false;
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  const provider = form.watch("provider") ?? "claude-code";
  const providerName = t(`codingAgent.accounts.providers.${provider}`);
  const title = t("codingAgent.accounts.signIn.titleFor", {
    provider: providerName,
  });
  const isClaude = provider === "claude-code";

  const newLink = (): void => {
    // A code belongs to the link it came from.
    form.setValue("code", undefined);
    form.setValue("finish", undefined);
    onSubmit?.();
  };
  const finish = (): void => {
    form.setValue("finish", true);
    onSubmit?.();
  };

  if (value && !value.url) {
    return (
      <WidgetShell>
        <BackButton t={t} />
        <WidgetHeader title={title} />
        <StatusPill
          status="signed-in"
          variant="success"
          label={t("codingAgent.accounts.signIn.done", {
            account: isClaude
              ? claudeAccountName(
                  { id: value.accountOut, email: value.email },
                  t,
                )
              : (value.email ?? providerName),
          })}
        />
      </WidgetShell>
    );
  }

  return (
    <WidgetShell>
      <BackButton t={t} />
      <WidgetHeader title={title} />
      {!responseOnly && <FormAlertWidget field={{}} />}
      {!value?.url && !responseOnly && (
        <Div className="flex flex-col items-start gap-4">
          <P className="text-sm text-muted-foreground">
            {t(
              isClaude
                ? "codingAgent.accounts.signIn.intro"
                : "codingAgent.accounts.signIn.introSingle",
            )}
          </P>
          <Button type="button" onClick={newLink} disabled={isSubmitting}>
            {t(
              isSubmitting
                ? "codingAgent.accounts.signIn.gettingLink"
                : "codingAgent.accounts.signIn.getLink",
            )}
          </Button>
        </Div>
      )}
      {value?.url && (
        <Div className="flex flex-col gap-4">
          <P className="text-sm">
            {t(
              isClaude
                ? "codingAgent.accounts.signIn.stepOpen"
                : "codingAgent.accounts.signIn.stepOpenSingle",
            )}
          </P>
          <ExternalLink
            href={value.url}
            target="_blank"
            rel="noopener noreferrer"
            className="self-start text-primary underline underline-offset-4"
          >
            {t("codingAgent.accounts.signIn.openLink")}
          </ExternalLink>
          {value.userCode ? (
            <>
              <P className="text-sm">
                {t("codingAgent.accounts.signIn.stepUserCode")}
              </P>
              <Span className="self-start rounded-md border bg-muted px-4 py-2 font-mono text-xl font-semibold tracking-widest select-all">
                {value.userCode}
              </Span>
              <P className="text-sm">
                {t("codingAgent.accounts.signIn.stepReturn")}
              </P>
              {!responseOnly && (
                <Button
                  type="button"
                  className="self-start"
                  onClick={finish}
                  disabled={isSubmitting}
                >
                  {t("codingAgent.accounts.signIn.signedInButton")}
                </Button>
              )}
            </>
          ) : (
            <P className="text-sm">
              {t("codingAgent.accounts.signIn.stepCode")}
            </P>
          )}
          {!value.userCode && !responseOnly && (
            <>
              <TextFieldWidget fieldName="code" field={field.children.code} />
              <SubmitButtonWidget<typeof definition.POST>
                field={{
                  text: "codingAgent.accounts.signIn.title",
                  icon: "user-plus",
                }}
              />
            </>
          )}
          {!responseOnly && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="-ml-3 self-start"
              onClick={newLink}
              disabled={isSubmitting}
            >
              {t("codingAgent.accounts.signIn.newLink")}
            </Button>
          )}
        </Div>
      )}
    </WidgetShell>
  );
}
ClaudeAccountSignInWidget.cliWidget = true;

export function ClaudeAccountRemoveWidget({
  field,
}: {
  field: typeof definition.DELETE.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.DELETE>();
  const t = useWidgetTranslation<typeof definition.DELETE>();
  const responseOnly = useWidgetResponseOnly();
  const isMcp = useIsMcp();

  if (isMcp && value) {
    return <Span>{JSON.stringify(value)}</Span>;
  }

  return (
    <WidgetShell>
      <BackButton t={t} />
      <WidgetHeader title={t("codingAgent.accounts.remove.title")} />
      {!responseOnly && (
        <Div className="flex flex-col gap-4">
          <P className="text-sm text-muted-foreground">
            {t("codingAgent.accounts.remove.description")}
          </P>
          <FormAlertWidget field={{}} />
          <TextFieldWidget fieldName="account" field={field.children.account} />
          <SubmitButtonWidget<typeof definition.DELETE>
            field={{
              text: "codingAgent.accounts.remove.submit",
              icon: "trash",
            }}
          />
        </Div>
      )}
      {value?.removed && (
        <StatusPill
          status="removed"
          variant="success"
          label={t("codingAgent.accounts.remove.done")}
        />
      )}
    </WidgetShell>
  );
}
ClaudeAccountRemoveWidget.cliWidget = true;

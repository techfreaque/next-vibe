"use client";

import { Alert, AlertDescription } from "next-vibe/ui/components/alert";
import { Badge } from "next-vibe/ui/components/badge";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Input } from "next-vibe/ui/components/input";
import { Label } from "next-vibe/ui/components/label";
import { ExternalLink, Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Pre } from "next-vibe/ui/components/pre";
import {
  RadioGroup,
  RadioGroupItem,
} from "next-vibe/ui/components/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "next-vibe/ui/components/select";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetNavigation,
  useWidgetResponseOnly,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { SelectFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/select-field/widget";
import { TextFieldWidget } from "next-vibe/unified-ui/widgets/form-fields/text-field/widget";
import { FormAlertWidget } from "next-vibe/unified-ui/widgets/interactive/form-alert/widget";
import { SubmitButtonWidget } from "next-vibe/unified-ui/widgets/interactive/submit-button/widget";
import { type JSX, type ReactNode, useState } from "react";

import type { Subscription } from "../../../ai-stream/providers/native-agent/accounts/schema";
import type {
  NativeReasoningEffort,
  NativeSandboxMode,
} from "../../../ai-stream/providers/native-agent/options/schema";
import { useChatSettings } from "../../../chat/settings/hooks";
import definition, {
  type CodingSubscription,
  type SavedCodingAgent,
} from "./definition";
import type { CodingAgentT } from "./i18n";

/** The program each subscription runs through. */
const PROGRAMS: Record<Subscription, { name: string; url: string }> = {
  "claude-code": {
    name: "Claude Code",
    url: "https://claude.com/claude-code",
  },
  codex: { name: "Codex", url: "https://developers.openai.com/codex/cli" },
  antigravity: { name: "Antigravity", url: "https://antigravity.google" },
};
const AUTO_EFFORT = "auto" as const;

function stateText(
  { installed, signedIn, email }: CodingSubscription,
  t: CodingAgentT,
): string {
  if (!installed) {
    return t("state.notInstalled");
  }
  if (!signedIn) {
    return t("state.signedOut");
  }
  return email ? t("state.signedInAs", { email }) : t("state.signedIn");
}

function agentText(agent: SavedCodingAgent, t: CodingAgentT): string {
  return [
    `${agent.name}  (${agent.id})`,
    `${t("fields.cwd.label")}: ${agent.cwd ?? "-"}`,
    `${t("fields.sandbox.label")} ${agent.sandbox ? t(`access.${agent.sandbox}.label`) : "-"}`,
    `${t("fields.effort.label")}: ${t(`effort.${agent.effort ?? AUTO_EFFORT}`)}`,
  ].join("\n");
}

/** One choice of a list: the whole row is the click target. */
function ChoiceRow({
  id,
  value,
  selected,
  title,
  hint,
  aside,
}: {
  id: string;
  value: string;
  selected: boolean;
  title: string;
  hint: string;
  aside?: ReactNode;
}): JSX.Element {
  return (
    <Label
      htmlFor={id}
      className={`flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 transition-colors hover:bg-accent/50 ${selected ? "border-primary" : ""}`}
    >
      <RadioGroupItem id={id} value={value} className="mt-0.5 shrink-0" />
      <Span className="flex min-w-0 flex-1 flex-col gap-1">
        <Span className="text-sm font-medium">{title}</Span>
        <Span className="text-xs font-normal leading-relaxed text-muted-foreground">
          {hint}
        </Span>
      </Span>
      {aside}
    </Label>
  );
}

function AgentForm({
  subscription,
  suggestedFolder,
  t,
}: {
  subscription: CodingSubscription;
  suggestedFolder: string;
  t: CodingAgentT;
}): JSX.Element {
  const { provider, agent, sandboxes, efforts } = subscription;
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const { setActiveFavorite } = useChatSettings(user, logger);
  const [cwd, setCwd] = useState(agent?.cwd ?? suggestedFolder);
  const [sandbox, setSandbox] = useState<NativeSandboxMode>(
    agent?.sandbox ??
      (sandboxes.includes("workspace-write")
        ? "workspace-write"
        : (sandboxes[0] ?? "read-only")),
  );
  const [effort, setEffort] = useState<NativeReasoningEffort | null>(
    agent?.effort ?? null,
  );
  const [ready, setReady] = useState<SavedCodingAgent | null>(null);
  const save = useApiMutation(definition.POST, logger, user, {
    onSuccess: ({ responseData }) => {
      setActiveFavorite(
        responseData.agent.id,
        responseData.agent.skillId,
        responseData.agent.modelId,
      );
      setReady(responseData.agent);
    },
  });

  if (ready) {
    return (
      <Div className="flex flex-col gap-4">
        <Alert variant="success">
          <AlertDescription>
            {t("setup.ready", { name: ready.name })}
          </AlertDescription>
        </Alert>
        <Div className="flex flex-wrap gap-2">
          <Button asChild>
            <Link href={`/${locale}/threads/private/new`}>
              {t("setup.startChat")}
            </Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => setReady(null)}
          >
            {t("setup.edit")}
          </Button>
        </Div>
      </Div>
    );
  }

  return (
    <Div className="flex flex-col gap-6">
      <Div className="flex flex-col gap-2">
        <Label htmlFor="coding-agent-folder">{t("fields.cwd.label")}</Label>
        <Input
          id="coding-agent-folder"
          value={cwd}
          onChange={(event) => setCwd(event.target.value)}
          className="font-mono text-sm"
        />
        <P className="text-xs text-muted-foreground">
          {t("fields.cwd.description")}
        </P>
      </Div>
      <Div className="flex flex-col gap-2">
        <Span className="text-sm font-medium">{t("fields.sandbox.label")}</Span>
        <RadioGroup
          value={sandbox}
          onValueChange={(value) => {
            const mode = sandboxes.find((item) => item === value);
            if (mode) {
              setSandbox(mode);
            }
          }}
        >
          {sandboxes.map((mode) => (
            <ChoiceRow
              key={mode}
              id={`coding-agent-access-${mode}`}
              value={mode}
              selected={mode === sandbox}
              title={t(`access.${mode}.label`)}
              hint={t(`access.${mode}.description`)}
            />
          ))}
        </RadioGroup>
      </Div>
      {efforts.length > 0 && (
        <Div className="flex flex-col gap-2">
          <Span className="text-sm font-medium">
            {t("fields.effort.label")}
          </Span>
          <Select
            value={effort ?? AUTO_EFFORT}
            onValueChange={(value) =>
              setEffort(efforts.find((item) => item === value) ?? null)
            }
          >
            <SelectTrigger className="w-full sm:w-64">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {([AUTO_EFFORT, ...efforts] as const).map((item) => (
                <SelectItem key={item} value={item}>
                  {t(`effort.${item}`)}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <P className="text-xs text-muted-foreground">
            {t("fields.effort.description")}
          </P>
        </Div>
      )}
      {save.error && (
        <Alert variant="destructive">
          <AlertDescription>{save.error.message}</AlertDescription>
        </Alert>
      )}
      <Button
        type="button"
        className="self-start"
        disabled={save.isPending || !cwd.trim()}
        onClick={() =>
          save.mutate({
            requestData: {
              provider,
              cwd,
              sandbox,
              effort: effort ?? undefined,
            },
          })
        }
      >
        {t(save.isPending ? "setup.saving" : "setup.save")}
      </Button>
    </Div>
  );
}

function SubscriptionSetup({
  subscription,
  suggestedFolder,
  t,
}: {
  subscription: CodingSubscription;
  suggestedFolder: string;
  t: CodingAgentT;
}): JSX.Element {
  const { push } = useWidgetNavigation();
  const { provider, installed, signedIn } = subscription;

  if (!installed) {
    const { name, url } = PROGRAMS[provider];
    return (
      <Div className="flex flex-col items-start gap-3">
        <P className="text-sm">{t("setup.installHint", { name })}</P>
        <Button asChild>
          <ExternalLink href={url} target="_blank" rel="noopener noreferrer">
            {t("setup.install", { name })}
          </ExternalLink>
        </Button>
      </Div>
    );
  }
  if (!signedIn) {
    const signIn = (): void => {
      void (async (): Promise<void> => {
        const accounts =
          await import("../../../ai-providers/accounts/definition");
        push(accounts.default.POST, { data: { provider } });
      })();
    };
    return (
      <Div className="flex flex-col items-start gap-3">
        <P className="text-sm">
          {t("setup.signInHint", { plan: t(`subscriptions.${provider}.plan`) })}
        </P>
        <Button type="button" onClick={signIn}>
          {t("setup.signIn")}
        </Button>
      </Div>
    );
  }
  return (
    <AgentForm
      subscription={subscription}
      suggestedFolder={suggestedFolder}
      t={t}
    />
  );
}

export function CodingAgentWidget(): JSX.Element {
  const value = useWidgetValue<typeof definition.GET>();
  const t = useWidgetTranslation<typeof definition.GET>();
  const responseOnly = useWidgetResponseOnly();
  const [picked, setPicked] = useState<Subscription | null>(null);

  if (!value) {
    return <LoadingBlock />;
  }
  if (responseOnly) {
    return (
      <Pre>
        {value.subscriptions
          .map((item) =>
            [
              `${t(`subscriptions.${item.provider}.name`)}: ${stateText(item, t)}`,
              ...(item.agent ? [agentText(item.agent, t)] : []),
            ].join("\n"),
          )
          .join("\n\n")}
      </Pre>
    );
  }

  const chosen =
    value.subscriptions.find(({ provider }) => provider === picked) ??
    value.subscriptions.find(({ agent }) => agent) ??
    value.subscriptions.find(({ signedIn }) => signedIn) ??
    value.subscriptions[0];

  return (
    <WidgetShell layout="page">
      <WidgetHeader size="page" title={t("get.title")} />
      <Div className="flex max-w-2xl flex-col gap-6">
        <P className="text-sm text-muted-foreground">{t("get.intro")}</P>
        <Div className="flex flex-col gap-2">
          <Span className="text-sm font-medium">
            {t("fields.provider.label")}
          </Span>
          <RadioGroup
            value={chosen?.provider}
            onValueChange={(next) =>
              setPicked(
                value.subscriptions.find(({ provider }) => provider === next)
                  ?.provider ?? null,
              )
            }
          >
            {value.subscriptions.map((item) => (
              <ChoiceRow
                key={item.provider}
                id={`coding-agent-plan-${item.provider}`}
                value={item.provider}
                selected={item.provider === chosen?.provider}
                title={t(`subscriptions.${item.provider}.name`)}
                hint={`${t(`subscriptions.${item.provider}.plan`)} · ${stateText(item, t)}`}
                aside={
                  item.agent && (
                    <Badge variant="outline" className="shrink-0">
                      {t("post.saved")}
                    </Badge>
                  )
                }
              />
            ))}
          </RadioGroup>
        </Div>
        {chosen && (
          <SubscriptionSetup
            key={chosen.provider}
            subscription={chosen}
            suggestedFolder={value.suggestedFolder}
            t={t}
          />
        )}
      </Div>
    </WidgetShell>
  );
}
CodingAgentWidget.cliWidget = true;

/** The same save as a plain form, for `/tools` and the command line. */
export function CodingAgentSavedWidget({
  field,
}: {
  field: typeof definition.POST.fields;
}): JSX.Element {
  const value = useWidgetValue<typeof definition.POST>();
  const t = useWidgetTranslation<typeof definition.POST>();
  const responseOnly = useWidgetResponseOnly();
  const { provider, cwd, sandbox, effort } = field.children;

  if (responseOnly) {
    return <Pre>{value ? agentText(value.agent, t) : ""}</Pre>;
  }
  return (
    <WidgetShell>
      <WidgetHeader
        title={t("post.title")}
        actions={
          <SubmitButtonWidget<typeof definition.POST>
            field={{ text: "setup.save" }}
          />
        }
      />
      <FormAlertWidget field={{}} />
      <SelectFieldWidget fieldName="provider" field={provider} />
      <TextFieldWidget fieldName="cwd" field={cwd} />
      <SelectFieldWidget fieldName="sandbox" field={sandbox} />
      <SelectFieldWidget fieldName="effort" field={effort} />
      {value && <Pre>{agentText(value.agent, t)}</Pre>}
    </WidgetShell>
  );
}
CodingAgentSavedWidget.cliWidget = true;

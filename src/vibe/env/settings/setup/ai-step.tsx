"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div } from "next-vibe/ui/components/div";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useMemo, useState } from "react";

import aiProvidersEndpoints from "../../../agent/ai-providers/definition";
import ownServerEndpoints from "../../../agent/ai-providers/own-servers/definition";
import remoteConnectEndpoints from "../../../remote-connection/connect/definition";
import remoteConnectionsEndpoints from "../../../remote-connection/list/definition";
import { useRemoteConnections } from "../../../remote-connection/list/hooks";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
} from "../../../unified-ui/_shared/use-widget-context";
import { useEndpoint } from "../../../unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "../../../unified-ui/renderers/web/EndpointsPage";
import { PROVIDER_KEYS, type ProviderKey } from "../../providers/catalog";
import { scopedTranslation as providerTranslation } from "../../providers/i18n";
import type endpoints from "./definition";

const SOURCES = ["account", "key", "server", "all"] as const;
type Source = (typeof SOURCES)[number];

const providerRead = { GET: aiProvidersEndpoints.GET };
const CHAT_KEYS = PROVIDER_KEYS.filter(
  ({ group }) => group === "chat" || group === "uncensored",
);

/** Where the answers come from: one question, then only the form it needs. */
export function AiStep({
  onBack,
  onNext,
}: {
  onBack: () => void;
  onNext: () => void;
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const props = { user, locale, logger, platform };
  const [source, setSource] = useState<Source>();
  const { connected, problems } = useConnectedAi();

  return (
    <Div className="flex flex-col gap-5">
      <Div className="flex flex-col gap-1">
        <H2 className="border-0 p-0 text-xl font-semibold">{t("ai.title")}</H2>
        <P className="text-muted-foreground">{t("ai.body")}</P>
      </Div>
      <Div aria-live="polite" className="flex flex-col gap-1">
        {connected.length > 0 && (
          <P>{t("ai.connected", { names: connected.join(", ") })}</P>
        )}
        {problems.length > 0 && (
          <P role="alert" className="text-destructive">
            {t("ai.problem", { names: problems.join(", ") })}
          </P>
        )}
      </Div>
      <ChoiceCards
        id="setup-ai-source"
        label={t(connected.length > 0 ? "ai.another" : "ai.question")}
        value={source}
        options={SOURCES.map((value) => ({
          value,
          title: t(`ai.${value}.title`),
          hint: t(`ai.${value}.hint`),
        }))}
        onChange={setSource}
      />
      {source === "account" && (
        <EndpointsPage {...props} endpoint={remoteConnectEndpoints} />
      )}
      {source === "key" && <KeyForm />}
      {source === "server" && (
        <EndpointsPage {...props} endpoint={ownServerEndpoints} />
      )}
      {source === "all" && (
        <>
          <EndpointsPage {...props} endpoint={remoteConnectionsEndpoints} />
          <EndpointsPage {...props} endpoint={aiProvidersEndpoints} />
        </>
      )}
      <Div className="flex justify-between gap-2 border-t pt-5">
        <Button type="button" variant="ghost" onClick={onBack}>
          {t("back")}
        </Button>
        <Button
          type="button"
          size="lg"
          variant={connected.length > 0 ? "default" : "outline"}
          onClick={onNext}
        >
          {t(connected.length > 0 ? "continue" : "ai.later")}
        </Button>
      </Div>
    </Div>
  );
}

/** Names of what answers already, and of keys their provider refused. */
function useConnectedAi(): { connected: string[]; problems: string[] } {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const { read } = useEndpoint(providerRead, undefined, logger, user);
  const remote = useRemoteConnections(logger, user);
  const providers = read.response?.success ? read.response.data : undefined;
  const usesAccount = remote.read?.data?.connections?.some(
    (connection) => connection.isInferenceProvider,
  );
  const keys = providers?.keys ?? [];
  return {
    connected: [
      ...(usesAccount ? [t("ai.account.title")] : []),
      ...keys
        .filter(({ state }) =>
          ["working", "saved", "low", "restart"].includes(state),
        )
        .map(({ name }) => name),
      ...(providers?.servers ?? []).map(({ name }) => name),
    ],
    problems: keys
      .filter(({ state }) => state === "rejected" || state === "empty")
      .map(({ name }) => name),
  };
}

function KeyForm(): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const { t: providerT } = providerTranslation.scopedT(locale);
  const [envKey, setEnvKey] = useState<ProviderKey["envKey"]>();
  const endpointOptions = useMemo(
    () => ({ update: { autoPrefillData: { envKey } } }),
    [envKey],
  );
  return (
    <>
      <ChoiceCards
        id="setup-ai-provider"
        label={t("ai.provider")}
        value={envKey}
        options={CHAT_KEYS.map((key) => ({
          value: key.envKey,
          title: key.name,
          hint: providerT(`keys.${key.envKey}`),
        }))}
        onChange={setEnvKey}
      />
      {envKey && (
        <EndpointsPage
          key={envKey}
          endpoint={{ PATCH: aiProvidersEndpoints.PATCH }}
          endpointOptions={endpointOptions}
          user={user}
          locale={locale}
          logger={logger}
          platform={platform}
        />
      )}
    </>
  );
}

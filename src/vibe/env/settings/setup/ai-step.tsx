"use client";

import { Button } from "next-vibe/ui/components/button";
import { ChoiceCards } from "next-vibe/ui/components/choice-cards";
import { Div, type DivRefObject } from "next-vibe/ui/components/div";
import { H2, P } from "next-vibe/ui/components/typography";
import { type JSX, useEffect, useId, useMemo, useRef, useState } from "react";

import aiProvidersEndpoints from "../../../agent/ai-providers/definition";
import ownServerEndpoints from "../../../agent/ai-providers/own-servers/definition";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { JwtPayloadType } from "../../../identity/auth/types";
import type { EndpointLogger } from "../../../logger/types";
import type { Platform } from "../../../platforms/platforms";
import remoteConnectEndpoints from "../../../remote-connection/connect/definition";
import remoteConnectionsEndpoints from "../../../remote-connection/list/definition";
import { useRemoteConnections } from "../../../remote-connection/list/hooks";
import { useEndpoint } from "../../../unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "../../../unified-ui/renderers/web/EndpointsPage";
import { PROVIDER_KEYS, type ProviderKey } from "../../providers/catalog";
import { scopedTranslation as providerTranslation } from "../../providers/i18n";
import { isUnlocksKey } from "../../providers/unlocks";
import { scopedTranslation } from "./i18n";
import { SetupStepContext } from "./step-context";

const SOURCES = ["account", "key", "server", "all"] as const;
type Source = (typeof SOURCES)[number];

const providerRead = { GET: aiProvidersEndpoints.GET };
const CHAT_KEYS = PROVIDER_KEYS.filter(
  ({ group }) => group === "chat" || group === "uncensored",
);

interface PageProps {
  user: JwtPayloadType;
  locale: CountryLanguage;
  logger: EndpointLogger;
  platform: Platform;
}

interface StepProps extends PageProps {
  onBack: () => void;
  onNext: () => void;
}

interface AiState {
  /** Names of what answers already. */
  connected: readonly string[];
  /** Names of keys their provider refused. */
  problems: readonly string[];
}

/** Where the answers come from: one question, then only the form it needs. */
export function AiStep(props: StepProps): JSX.Element {
  return <AiStepView {...props} {...useAiState(props)} />;
}

export function AiStepView({
  connected,
  problems,
  onBack,
  onNext,
  ...props
}: StepProps & AiState): JSX.Element {
  const { t } = scopedTranslation.scopedT(props.locale);
  const id = useId();
  const [source, setSource] = useState<Source>();

  return (
    <Div className="flex flex-col gap-5">
      <Div className="flex flex-col gap-1">
        <H2 className="border-0 p-0 text-xl font-semibold">{t("ai.title")}</H2>
        <P className="text-muted-foreground">{t("ai.body")}</P>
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
      </Div>
      <ChoiceCards
        id={`${id}-source`}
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
      {source === "key" && (
        <SetupStepContext.Provider value={{ onBack, onNext }}>
          <KeyForm {...props} />
        </SetupStepContext.Provider>
      )}
      {source === "server" && (
        <EndpointsPage
          {...props}
          endpoint={{ POST: ownServerEndpoints.POST }}
        />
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

function useAiState({ user, locale, logger }: PageProps): AiState {
  const { t } = scopedTranslation.scopedT(locale);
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

function KeyForm(props: PageProps): JSX.Element {
  const { t } = scopedTranslation.scopedT(props.locale);
  const { t: providerT } = providerTranslation.scopedT(props.locale);
  const id = useId();
  const [envKey, setEnvKey] = useState<ProviderKey["envKey"]>();
  const form = useRef<DivRefObject>(null);
  // On a phone the form opens below the screen. Its height is reserved, because it loads later.
  useEffect(() => {
    if (envKey) {
      form.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  }, [envKey]);
  const endpointOptions = useMemo(
    () => ({ update: { autoPrefillData: { envKey } } }),
    [envKey],
  );
  return (
    <>
      <ChoiceCards
        id={`${id}-provider`}
        label={t("ai.provider")}
        columns
        value={envKey}
        options={CHAT_KEYS.map((key) => ({
          value: key.envKey,
          title: key.name,
          hint: isUnlocksKey(key.envKey)
            ? providerT(`keys.${key.envKey}`)
            : undefined,
        }))}
        onChange={setEnvKey}
      />
      <Div ref={form} className={envKey && "min-h-80"}>
        {envKey && (
          <EndpointsPage
            {...props}
            key={envKey}
            endpoint={{ PATCH: aiProvidersEndpoints.PATCH }}
            endpointOptions={endpointOptions}
          />
        )}
      </Div>
    </>
  );
}

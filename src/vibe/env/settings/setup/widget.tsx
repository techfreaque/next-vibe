"use client";

import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { LoadingBlock } from "next-vibe/ui/components/loading-block";
import { Main } from "next-vibe/ui/components/main";
import { P } from "next-vibe/ui/components/typography";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { deleteCookie, setCookie } from "next-vibe/ui/lib/cookies";
import { assignUrl, getCurrentUrl } from "next-vibe/ui/lib/location";
import { type JSX, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";
import loginEndpoints from "@/user/public/login/definition";
import { Logo } from "@/vibe/ui/branding/logo";

import aiProvidersEndpoints from "../../../agent/ai-providers/definition";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { SetupModuleSettings } from "../../../core/installation-modules/widget";
import { broadcastAuthChange } from "../../../identity/auth/tab-sync";
import type { JwtPayloadType } from "../../../identity/auth/types";
import {
  SETUP_PATH_SEGMENT,
  SETUP_STEP_COOKIE,
  SETUP_STEPS,
  type SetupStep,
} from "../../../identity/setup-state";
import type { EndpointLogger } from "../../../logger/types";
import type { Platform } from "../../../platforms/platforms";
import remoteConnectionsEndpoints from "../../../remote-connection/list/definition";
import { useRemoteConnections } from "../../../remote-connection/list/hooks";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import { useApiMutation } from "../../../unified-ui/hooks/use-api-mutation";
import { EndpointsPage } from "../../../unified-ui/renderers/web/EndpointsPage";
import installerEndpoints from "../../installer/definition";
import { InstallerContinueContext } from "../../installer/widget";
import settingsEndpoints from "../definition";
import { SetupSettingsContext } from "../widget";
import endpoints, { type SetupGetResponseOutput } from "./definition";

export function SetupToolSurface({
  initialData,
  locale,
  platform,
  user,
}: {
  initialData: SetupGetResponseOutput;
  locale: CountryLanguage;
  platform: Platform;
  user: JwtPayloadType;
}): JSX.Element {
  const logger = useLogger();
  return (
    <Main className="mx-auto flex min-h-screen w-full max-w-4xl flex-col gap-6 px-4 py-8">
      <Logo locale={locale} size="h-9" disabled />
      <EndpointsPage
        endpoint={endpoints}
        locale={locale}
        logger={logger}
        platform={platform}
        user={user}
        endpointOptions={{ read: { initialData } }}
      />
    </Main>
  );
}

export function SetupWidget(): JSX.Element {
  const value = useWidgetValue<typeof endpoints.GET>();
  const t = useWidgetTranslation<typeof endpoints.GET>();
  return value ? (
    <SetupFlow value={value} />
  ) : (
    <LoadingBlock message={t("restart.title")} />
  );
}

function rememberStep(step: SetupStep, logger: EndpointLogger): Promise<void> {
  return setCookie(SETUP_STEP_COOKIE, step, logger);
}

function SetupFlow({ value }: { value: SetupGetResponseOutput }): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const logger = useWidgetLogger();
  const locale = useWidgetLocale();
  const platform = useWidgetPlatform();
  const { t: configT } = configScopedTranslation.scopedT(locale);
  const [step, setStep] = useState(value.step);
  const [error, setError] = useState<string>();
  const login = useApiMutation(loginEndpoints.POST, logger, user);
  const props = { user, locale, logger, platform };
  const path = `/${locale}/${SETUP_PATH_SEGMENT}`;

  async function goTo(next: SetupStep): Promise<void> {
    await rememberStep(next, logger);
    setError(undefined);
    setStep(next);
  }

  async function openSetup(): Promise<void> {
    await rememberStep("admin", logger);
    assignUrl(getCurrentUrl() || path);
  }

  async function signIn(): Promise<void> {
    if (!value.bootstrap) {
      return;
    }
    setError(undefined);
    const result = await login.mutateAsync({
      requestData: { ...value.bootstrap, rememberMe: true },
    });
    if (!result.success) {
      setError(t("welcome.failed"));
      return;
    }
    broadcastAuthChange("login", logger);
    await openSetup();
  }

  return (
    <WidgetShell>
      <WidgetHeader title={t("meta.title", { appName: configT("appName") })} />
      {step !== "welcome" && (
        <P aria-live="polite">
          {t("stepOf", {
            current: String(
              step === "installer" ? 1 : SETUP_STEPS.indexOf(step) + 2,
            ),
            total: String(SETUP_STEPS.length + 1),
          })}
        </P>
      )}
      {error && <P role="alert">{error}</P>}
      {!value.writable && step !== "done" && (
        <Div>
          <P>{t("readOnly.title")}</P>
          <P>{t("readOnly.body")}</P>
        </Div>
      )}
      {step === "installer" && (
        <InstallerContinueContext.Provider value={() => void openSetup()}>
          <EndpointsPage {...props} endpoint={installerEndpoints} />
        </InstallerContinueContext.Provider>
      )}
      {step === "welcome" && (
        <>
          <P>{value.bootstrap ? t("welcome.body") : t("welcome.inProgress")}</P>
          {value.bootstrap ? (
            <Button disabled={login.isPending} onClick={() => void signIn()}>
              {t(login.isPending ? "welcome.starting" : "welcome.start")}
            </Button>
          ) : (
            <Button asChild>
              <Link
                href={`/${locale}/user/login?callbackUrl=${encodeURIComponent(path)}`}
              >
                {t("welcome.signIn")}
              </Link>
            </Button>
          )}
        </>
      )}
      {step === "admin" && (
        <SetupSettingsContext.Provider
          value={{
            stage: "admin",
            beforeSave: () => rememberStep("ai", logger),
            onFailed: () => rememberStep("admin", logger),
          }}
        >
          <EndpointsPage {...props} endpoint={settingsEndpoints} />
        </SetupSettingsContext.Provider>
      )}
      {step === "ai" && (
        <>
          <EndpointsPage {...props} endpoint={remoteConnectionsEndpoints} />
          <EndpointsPage {...props} endpoint={aiProvidersEndpoints} />
          <Button onClick={() => void goTo("modules")}>{t("continue")}</Button>
        </>
      )}
      {step === "modules" && (
        <SetupModuleSettings
          onBack={() => void goTo("ai")}
          onNext={() => void goTo("extras")}
        />
      )}
      {step === "extras" && (
        <>
          <SetupSettingsContext.Provider
            value={{
              stage: "extras",
              beforeSave: () => rememberStep("done", logger),
              onFailed: () => rememberStep("extras", logger),
            }}
          >
            <EndpointsPage {...props} endpoint={settingsEndpoints} />
          </SetupSettingsContext.Provider>
          <Button variant="outline" onClick={() => void goTo("modules")}>
            {t("back")}
          </Button>
        </>
      )}
      {step === "done" && <SetupDone summary={value.summary} />}
    </WidgetShell>
  );
}

function SetupDone({
  summary,
}: {
  summary: SetupGetResponseOutput["summary"];
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const remote = useRemoteConnections(logger, user);
  const usesRemoteAi = remote.read?.data?.connections?.some(
    (connection) => connection.isInferenceProvider,
  );
  const ai = usesRemoteAi
    ? "done.aiUnbottled"
    : summary?.hasKeys
      ? "done.aiKeys"
      : summary?.claudeCode
        ? "done.aiClaude"
        : "done.aiNone";
  return (
    <Div className="flex flex-col gap-3">
      <P>{t("done.title")}</P>
      <P>{t("done.body")}</P>
      {summary?.email && <P>{t("done.admin", { email: summary.email })}</P>}
      {summary && <P>{t(ai)}</P>}
      <Button
        onClick={async () => {
          await deleteCookie(SETUP_STEP_COOKIE, logger);
          assignUrl(`/${locale}/threads/private/new`);
        }}
      >
        {t("done.start")}
      </Button>
      <P>{t("done.later")}</P>
    </Div>
  );
}

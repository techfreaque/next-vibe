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
import { assignUrl } from "next-vibe/ui/lib/location";
import { type JSX, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { Logo } from "@/vibe/ui/branding/logo";

import aiProvidersEndpoints from "../../../agent/ai-providers/definition";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import { SetupModuleSettings } from "../../../core/installation-modules/widget";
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
        endpoint={{ GET: endpoints.GET }}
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
  const props = { user, locale, logger, platform };
  const path = `/${locale}/${SETUP_PATH_SEGMENT}`;

  async function goTo(next: SetupStep): Promise<void> {
    await rememberStep(next, logger);
    setStep(next);
  }

  return (
    <WidgetShell>
      <WidgetHeader title={t("meta.title", { appName: configT("appName") })} />
      {step !== "welcome" && step !== "ownPassword" && (
        <P aria-live="polite">
          {t("stepOf", {
            current: String(
              step === "admin"
                ? 1
                : step === "installer"
                  ? 2
                  : SETUP_STEPS.indexOf(step) + 2,
            ),
            total: String(SETUP_STEPS.length + 1),
          })}
        </P>
      )}
      {!value.writable && step !== "done" && (
        <Div>
          <P>{t("readOnly.title")}</P>
          <P>{t("readOnly.body")}</P>
        </Div>
      )}
      {step === "installer" && (
        <InstallerContinueContext.Provider value={() => void goTo("ai")}>
          <EndpointsPage {...props} endpoint={installerEndpoints} />
        </InstallerContinueContext.Provider>
      )}
      {step === "welcome" && (
        <>
          <P>{t("welcome.inProgress")}</P>
          <Button asChild>
            <Link
              href={`/${locale}/user/login?callbackUrl=${encodeURIComponent(path)}`}
            >
              {t("welcome.signIn")}
            </Link>
          </Button>
        </>
      )}
      {step === "ownPassword" && <P>{t("admin.shippedPassword")}</P>}
      {(step === "admin" || step === "ownPassword") && value.writable && (
        <EndpointsPage {...props} endpoint={{ POST: endpoints.POST }} />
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

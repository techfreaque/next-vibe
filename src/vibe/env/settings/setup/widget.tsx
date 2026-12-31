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
import { type JSX, useEffect, useState } from "react";

import { configScopedTranslation } from "@/env/i18n";
import { Logo } from "@/vibe/ui/branding/logo";

import type { CreateApiEndpointAny } from "../../../core/definition/endpoint-base";
import type { CountryLanguage } from "../../../core/i18n/core/config";
import type { InstallationModuleId } from "../../../core/installation-modules/catalog";
import moduleEndpoints from "../../../core/installation-modules/definition";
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
import { useRemoteConnections } from "../../../remote-connection/list/hooks";
import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetTranslation,
  useWidgetUser,
  useWidgetValue,
} from "../../../unified-ui/_shared/use-widget-context";
import { resolveEndpoint } from "../../../unified-ui/hooks/resolve-endpoint";
import { useEndpoint } from "../../../unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "../../../unified-ui/renderers/web/EndpointsPage";
import installerEndpoints from "../../installer/definition";
import { InstallerContinueContext } from "../../installer/widget";
import settingsEndpoints from "../definition";
import { SetupSettingsContext } from "../widget";
import { AiStep } from "./ai-step";
import endpoints, { type SetupGetResponseOutput } from "./definition";
import { MailStep } from "./mail-step";
import { SetupStepContext } from "./step-context";
import { TemplateStep } from "./template-step";
import { closestTemplate } from "./templates";
import { scopedTranslation as templateTranslation } from "./templates/i18n";
import type { SetupTemplate } from "./templates/types";

const moduleRead = { GET: moduleEndpoints.GET };
/** Without the AI module nobody is asked for a provider or for limits. */
const AI_STEPS: readonly SetupStep[] = ["ai", "limits"];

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
    <Main className="mx-auto flex min-h-screen w-full max-w-5xl flex-col gap-6 px-4 py-8">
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
  const [current, setCurrent] = useState(value.step);
  const { read: modules } = useEndpoint(
    moduleRead,
    {
      read: {
        queryOptions: {
          enabled: !["admin", "ownPassword", "welcome"].includes(current),
        },
      },
    },
    logger,
    user,
  );
  const usesAi =
    !modules.response?.success || modules.response.data.enabled.includes("ai");
  const steps = SETUP_STEPS.filter(
    (item) => usesAi || !AI_STEPS.includes(item),
  );
  const step =
    current === "installer" || current === "welcome" || current === "ownPassword"
      ? current
      : (SETUP_STEPS.slice(SETUP_STEPS.indexOf(current)).find((item) =>
          steps.includes(item),
        ) ?? "done");
  const props = { user, locale, logger, platform };
  const path = `/${locale}/${SETUP_PATH_SEGMENT}`;

  async function goTo(next: SetupStep): Promise<void> {
    await rememberStep(next, logger);
    setCurrent(next);
  }

  /** One step on (1) or back (-1) among those this installation needs. */
  function move(from: SetupStep, by: 1 | -1): void {
    const next = steps[steps.indexOf(from) + by];
    if (next) {
      void goTo(next);
    }
  }

  return (
    <WidgetShell>
      <WidgetHeader title={t("meta.title", { appName: configT("appName") })} />
      {step !== "welcome" && step !== "ownPassword" && (
        <P aria-live="polite">
          {t("stepOf", {
            current: String(
              step === "installer" ? 2 : steps.indexOf(step) + 1,
            ),
            total: String(steps.length),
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
        <InstallerContinueContext.Provider value={() => void goTo("templates")}>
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
      {step === "templates" && (
        <TemplateStep onNext={() => move("templates", 1)} />
      )}
      {step === "ai" && (
        <AiStep
          {...props}
          onBack={() => move("ai", -1)}
          onNext={() => move("ai", 1)}
        />
      )}
      {step === "modules" && (
        <SetupModuleSettings
          onBack={() => move("modules", -1)}
          onNext={() => {
            void modules.refetch().then(() => goTo("ai"));
          }}
        />
      )}
      {step === "mail" && (
        <MailStep
          onBack={() => move("mail", -1)}
          onNext={() => move("mail", 1)}
        />
      )}
      {step === "limits" && (
        <SetupLimits
          onBack={() => move("limits", -1)}
          onNext={() => move("limits", 1)}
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
          <Button variant="outline" onClick={() => move("extras", -1)}>
            {t("back")}
          </Button>
        </>
      )}
      {step === "done" && (
        <SetupDone
          summary={value.summary}
          enabled={
            modules.response?.success
              ? modules.response.data.enabled
              : undefined
          }
        />
      )}
    </WidgetShell>
  );
}

/** Where the first thing to do of a template happens. */
function firstPlace({ firstTool, modules }: SetupTemplate): string {
  if (firstTool) {
    return `tools/${firstTool}`;
  }
  return modules.includes("ai") ? "threads/private/new" : "tools/modules";
}

/** A screen of the app, loaded by its alias: the framework does not import it. */
function useResolvedEndpoint(alias: string): CreateApiEndpointAny | null {
  const [endpoint, setEndpoint] = useState<CreateApiEndpointAny | null>(null);
  useEffect(() => {
    void resolveEndpoint(alias).then(setEndpoint);
  }, [alias]);
  return endpoint;
}

/** What everybody may use. The screen belongs to the credits of the app. */
function SetupLimits(step: {
  onBack: () => void;
  onNext: () => void;
}): JSX.Element {
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const endpoint = useResolvedEndpoint("credit-limits");
  return (
    <SetupStepContext.Provider value={step}>
      {endpoint ? (
        <EndpointsPage
          endpoint={{ GET: endpoint }}
          user={user}
          locale={locale}
          logger={logger}
          platform={platform}
        />
      ) : (
        <LoadingBlock />
      )}
    </SetupStepContext.Provider>
  );
}

function SetupDone({
  summary,
  enabled,
}: {
  summary: SetupGetResponseOutput["summary"];
  /** Undefined until the modules are read. */
  enabled: readonly InstallationModuleId[] | undefined;
}): JSX.Element {
  const t = useWidgetTranslation<typeof endpoints.GET>();
  const user = useWidgetUser();
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const remote = useRemoteConnections(logger, user);
  const mail = useResolvedEndpoint("system-mail");
  const { t: templateT } = templateTranslation.scopedT(locale);
  const template = enabled && closestTemplate(enabled);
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
      {summary && enabled?.includes("ai") && <P>{t(ai)}</P>}
      {mail && (
        <EndpointsPage
          endpoint={{ GET: mail }}
          user={user}
          locale={locale}
          logger={logger}
          platform={platform}
        />
      )}
      <Button
        onClick={async () => {
          await deleteCookie(SETUP_STEP_COOKIE, logger);
          assignUrl(`/${locale}/${template ? firstPlace(template) : ""}`);
        }}
      >
        {template ? templateT(`${template.id}.firstDay`) : t("done.start")}
      </Button>
      <P>{t("done.later")}</P>
    </Div>
  );
}

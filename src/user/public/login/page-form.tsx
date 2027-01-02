"use client";

import { coreClientEnv as envClient } from "next-vibe/core/env-client";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { useWebsiteOn } from "next-vibe/core/installation-modules/client-modules";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
} from "next-vibe/core/route/response.schema";
import { hasPage } from "next-vibe/core/site/has-page";
import { parseUrl } from "next-vibe/core/utils/parse-url";
import { Environment } from "next-vibe/env/env-util";
import { broadcastAuthChange } from "next-vibe/identity/auth/tab-sync";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { SETUP_PATH_SEGMENT } from "next-vibe/identity/setup-state";
import {
  INSTALLER_GRANT_FRAGMENT,
  INSTALLER_GRANT_PATTERN,
  isInstallerLoginOrigin,
} from "next-vibe/platforms/electron/installer/protocol";
import type { Platform } from "next-vibe/platforms/platforms";
import { Button } from "next-vibe/ui/components/button";
import { Div } from "next-vibe/ui/components/div";
import { Section } from "next-vibe/ui/components/section";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  assignUrl,
  getCurrentUrl,
  silentReplaceState,
} from "next-vibe/ui/lib/location";
import { useApiMutation } from "next-vibe/unified-ui/hooks/use-api-mutation";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import { startTransition, useCallback, useEffect, useState } from "react";

import type { DEV_SEED_USERS } from "@/user/dev-seed-users";
import { signedInPath } from "@/user/public/login/account-start";
import loginEndpoints from "@/user/public/login/definition";
import { scopedTranslation } from "@/user/public/login/i18n";
import { LoginPresentationProvider } from "@/user/public/login/presentation-context";

interface LoginFormProps {
  locale: CountryLanguage;
  callbackUrl?: string;
  prefillEmail?: string;
  hideSignUp?: boolean;
  user: JwtPayloadType;
  devSeedPassword: string | null;
  devSeedUsers: typeof DEV_SEED_USERS | null;
  platform: Platform;
}

/** The account still has a password the app ships with: /setup sets an own one. */
function needsOwnPassword(result: ErrorResponseType): boolean {
  return (
    result.errorType.errorKey ===
      ErrorResponseTypes.PERMISSION_DENIED.errorKey &&
    hasPage(SETUP_PATH_SEGMENT)
  );
}

/**
 * Dev-only quick login buttons for seeded test users
 */
function DevQuickLogin({
  locale,
  callbackUrl,
  devSeedPassword,
  devSeedUsers,
  user,
}: {
  locale: CountryLanguage;
  callbackUrl?: string;
  devSeedPassword: string | null;
  devSeedUsers: typeof DEV_SEED_USERS | null;
  user: JwtPayloadType;
}): React.JSX.Element | null {
  const { t } = scopedTranslation.scopedT(locale);
  const [loadingEmail, setLoadingEmail] = useState<string | null>(null);
  const logger = useLogger();
  // Typed login mutation — the client route handler attaches CSRF + cookies.
  const loginMutation = useApiMutation(loginEndpoints.POST, logger, user);

  const handleQuickLogin = useCallback(
    async (email: string) => {
      setLoadingEmail(email);
      const result = await loginMutation.mutateAsync({
        requestData: {
          email,
          password: devSeedPassword ?? "",
          rememberMe: true,
        },
      });
      if (result.success) {
        broadcastAuthChange("login", logger);
        assignUrl(callbackUrl ?? `/${locale}${signedInPath()}`);
      } else if (needsOwnPassword(result)) {
        assignUrl(`/${locale}/${SETUP_PATH_SEGMENT}`);
      } else {
        setLoadingEmail(null);
      }
    },
    [locale, callbackUrl, devSeedPassword, loginMutation, logger],
  );

  return (
    <Div className="mt-6 rounded-xl border border-dashed bg-card/50 p-4">
      <P className="mb-3 text-center text-xs font-medium uppercase tracking-wider text-muted-foreground">
        {t("dev.quickLogin")}
      </P>
      <Div className="flex flex-col gap-2">
        {devSeedUsers?.map((seedUser) => (
          <Button
            key={seedUser.email}
            variant="outline"
            disabled={loadingEmail !== null}
            onClick={() => handleQuickLogin(seedUser.email)}
            className="h-11 justify-between bg-card"
          >
            <Span>{seedUser.email}</Span>
            <Span className="text-xs text-muted-foreground">
              {seedUser.role}
            </Span>
          </Button>
        ))}
      </Div>
    </Div>
  );
}

/**
 * Client component for login form with redirect handling
 * Uses EndpointsPage with custom onSuccess logic for redirects
 */
export function LoginForm({
  locale,
  callbackUrl,
  prefillEmail,
  hideSignUp = false,
  user,
  devSeedPassword,
  devSeedUsers,
  platform,
}: LoginFormProps): React.JSX.Element {
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);
  const websiteOn = useWebsiteOn();
  const [redirecting, setRedirecting] = useState(false);
  const { mutateAsync: redeemInstallerGrant } = useApiMutation(
    loginEndpoints.POST,
    logger,
    user,
  );
  // Becomes true after hydration as a transition: a sync update here reached
  // field widgets whose lazy chunks were still loading, and React replaced
  // their server HTML with the empty fallback (the form blanked on Next).
  const [hydrated, setHydrated] = useState(false);
  useEffect(() => {
    startTransition(() => {
      setHydrated(true);
    });
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }
    const url = new URL(getCurrentUrl());
    if (!url.hash.startsWith(INSTALLER_GRANT_FRAGMENT)) {
      return;
    }
    const grant = url.hash.slice(INSTALLER_GRANT_FRAGMENT.length);
    url.hash = "";
    silentReplaceState(url.href);
    if (
      !isInstallerLoginOrigin(url.origin) ||
      parseUrl(envClient.NEXT_PUBLIC_APP_URL, url.href)?.origin !==
        url.origin ||
      !prefillEmail ||
      !INSTALLER_GRANT_PATTERN.test(grant)
    ) {
      return;
    }
    startTransition(() => setRedirecting(true));
    void (async (): Promise<void> => {
      const result = await redeemInstallerGrant({
        requestData: {
          email: prefillEmail,
          // The login transport redacts the password field.
          password: grant,
          installerGrant: true,
          rememberMe: false,
        },
      });
      if (result.success) {
        broadcastAuthChange("login", logger);
        assignUrl(callbackUrl ?? `/${locale}${signedInPath()}`);
      } else {
        setRedirecting(false);
      }
    })();
  }, [
    callbackUrl,
    hydrated,
    locale,
    logger,
    prefillEmail,
    redeemInstallerGrant,
  ]);

  return (
    <>
      {/* Keep credentials out of native submissions until React owns the form,
          and lock the form during post-login redirect so a second tap cannot
          dispatch a duplicate login POST that navigation aborts (3e4e9qnqGcdAcT_q). */}
      <Section inert={!hydrated || redirecting}>
        <LoginPresentationProvider
          hideSignUp={hideSignUp}
          intro={websiteOn ? undefined : t("accountIntro")}
        >
          <EndpointsPage
            logger={logger}
            endpoint={loginEndpoints}
            locale={locale}
            user={user}
            platform={platform}
            endpointOptions={{
              create: {
                ...(prefillEmail
                  ? { initialState: { email: prefillEmail } }
                  : {}),
                mutationOptions: {
                  onSuccess: () => {
                    setRedirecting(true);
                    assignUrl(callbackUrl ?? `/${locale}${signedInPath()}`);
                  },
                  onError: ({ error }) => {
                    if (needsOwnPassword(error)) {
                      setRedirecting(true);
                      assignUrl(`/${locale}/${SETUP_PATH_SEGMENT}`);
                    }
                  },
                },
              },
            }}
          />
        </LoginPresentationProvider>
      </Section>
      {envClient.NODE_ENV === Environment.DEVELOPMENT &&
        devSeedUsers !== null && (
          <DevQuickLogin
            locale={locale}
            callbackUrl={callbackUrl}
            devSeedPassword={devSeedPassword}
            devSeedUsers={devSeedUsers}
            user={user}
          />
        )}
    </>
  );
}

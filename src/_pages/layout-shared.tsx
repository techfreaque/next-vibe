/**
 * Shared Root Layout Logic
 * Platform-agnostic providers and setup used by both web and native layouts
 */

import type { AgentEnvAvailability } from "next-vibe/agent/availability/env-availability";
import { RootAgentAvailability } from "next-vibe/agent/availability/root-agent-availability";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { TranslationProvider } from "next-vibe/core/i18n/core/translation-provider";
import type { InstallationModuleId } from "next-vibe/core/installation-modules/catalog";
import { DisabledModulesProvider } from "next-vibe/core/installation-modules/client-modules";
import { TabIdentitySync } from "next-vibe/identity/auth/tab-identity-sync";
import { ErrorBoundary } from "next-vibe/ui/components/error-boundary";
import {
  type ThemePreference,
  ThemeProvider,
} from "next-vibe/ui/components/theme-provider";
import { Toaster } from "next-vibe/ui/components/toaster";
import { LoggerProvider } from "next-vibe/ui/hooks/logger-provider";
import { LocaleQueryRefresh } from "next-vibe/unified-ui/hooks/locale-query-refresh";
import { QueryProvider } from "next-vibe/unified-ui/hooks/query-provider";
import { UpdateNotice } from "next-vibe/unified-ui/templates/states/update-notice";
import type { JSX, ReactNode } from "react";

import { WebVitalsProvider } from "@/analytics/web-vitals/reporter-provider";
import { SITE } from "@/generated/site/pages";

/** Nothing writes here, so the theme of the device always wins. */
const DEVICE_THEME_KEY = "theme_device";

export function RootProviders({
  locale,
  theme,
  availability,
  disabledModules = [],
  reportWebVitals = true,
  children,
}: {
  locale: CountryLanguage;
  theme?: ThemePreference;
  availability: AgentEnvAvailability;
  /** What this installation switched off (server value). */
  disabledModules?: readonly InstallationModuleId[];
  reportWebVitals?: boolean;
  children: ReactNode;
}): JSX.Element {
  return (
    <QueryProvider isolateServerRender>
      {/* Logger outermost (after the query cache): the theme cookie/storage
          sync needs it to report storage failures. */}
      <LoggerProvider locale={locale}>
        <ThemeProvider
          attribute="class"
          {...(SITE.theme === "device"
            ? { defaultTheme: "system", storageKey: DEVICE_THEME_KEY }
            : { defaultTheme: theme ?? "dark" })}
          enableSystem={true}
        >
          <TranslationProvider currentLocale={locale}>
            <LocaleQueryRefresh />
            <DisabledModulesProvider modules={disabledModules}>
              <RootAgentAvailability availability={availability}>
                <ErrorBoundary locale={locale}>{children}</ErrorBoundary>
                {reportWebVitals && <WebVitalsProvider locale={locale} />}
                <TabIdentitySync />
                <Toaster />
                <UpdateNotice locale={locale} />
              </RootAgentAvailability>
            </DisabledModulesProvider>
          </TranslationProvider>
        </ThemeProvider>
      </LoggerProvider>
    </QueryProvider>
  );
}

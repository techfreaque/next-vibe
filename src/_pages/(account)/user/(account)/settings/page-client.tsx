"use client";

import type { ChatSettingsGetResponseOutput } from "next-vibe/agent/chat/settings/definition";
import { useChatSettings } from "next-vibe/agent/chat/settings/hooks";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { H1, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { SITE_WIDGET_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import meDefinition, {
  type MeGetResponseOutput,
} from "@/user/private/me/definition";

import { scopedTranslation as pageT } from "./i18n";

export interface SettingsPageClientProps {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  initialProfile: MeGetResponseOutput | undefined;
  initialSettings: ChatSettingsGetResponseOutput | undefined;
}

export function SettingsPageClient({
  locale,
  user,
  platform,
  initialProfile,
  initialSettings,
}: SettingsPageClientProps): JSX.Element {
  const logger = useLogger();
  const { t } = pageT.scopedT(locale);
  // The widget reads the same settings and finds them answered.
  useChatSettings(user, logger, initialSettings);

  return (
    <Div className="bg-background">
      {/* Widgets bring their own 16px gutter (WidgetShell p-4) — the header matches it */}
      <Div
        className={cn(
          SITE_WIDGET_CONTAINER,
          "flex flex-col gap-2 py-8 sm:py-12",
        )}
      >
        <Div className="flex flex-col gap-1 px-4">
          <H1 className="m-0 text-2xl font-semibold tracking-tight sm:text-3xl lg:text-3xl">
            {t("title")}
          </H1>
          {!user.isPublic && (
            <P className="m-0 text-sm text-muted-foreground">
              {t("description")}
            </P>
          )}
        </Div>
        <EndpointsPage
          urlNavigation
          logger={logger}
          endpoint={meDefinition}
          forceMethod="POST"
          user={user}
          locale={locale}
          platform={platform}
          endpointOptions={{
            read: {
              queryOptions: { enabled: !user.isPublic },
              initialData: initialProfile,
            },
            create: { formOptions: { persistForm: false } },
          }}
        />
      </Div>
    </Div>
  );
}

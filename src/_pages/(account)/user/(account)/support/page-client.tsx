"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { H1, P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX, ReactNode } from "react";

import { SITE_WIDGET_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import supportTicketsListDefinition from "@/contact/tickets/list/definition";

import { scopedTranslation as pageT } from "./i18n";

/** Page frame shared by the ticket list and a single ticket. */
export function SupportPageFrame({
  locale,
  user,
  children,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  children: ReactNode;
}): JSX.Element {
  const { t } = pageT.scopedT(locale);
  return (
    <Div className="bg-background">
      {/* Widgets bring their own 16px gutter (WidgetShell p-4); the header matches it */}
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
          <P className="m-0 text-sm text-muted-foreground">
            {t("description")}
          </P>
          {user.isPublic && (
            <P className="m-0 text-sm text-muted-foreground">
              {t("guestHint")}{" "}
              <Link
                href={`/${locale}/user/login?callbackUrl=${encodeURIComponent(`/${locale}/user/support`)}`}
                className="font-medium text-primary underline-offset-4 hover:underline"
              >
                {t("logIn")}
              </Link>
            </P>
          )}
        </Div>
        {children}
      </Div>
    </Div>
  );
}

export function SupportPageClient({
  locale,
  user,
  platform,
}: {
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
}): JSX.Element {
  const logger = useLogger();
  return (
    <SupportPageFrame locale={locale} user={user}>
      <EndpointsPage
        urlNavigation
        logger={logger}
        endpoint={supportTicketsListDefinition}
        user={user}
        locale={locale}
        platform={platform}
        endpointOptions={{ read: { initialState: {} } }}
      />
    </SupportPageFrame>
  );
}

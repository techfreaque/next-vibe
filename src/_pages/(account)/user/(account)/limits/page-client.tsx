"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { SITE_WIDGET_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import myLimitsDefinition from "@/credits/limits/mine/definition";

const readLimits = { GET: myLimitsDefinition.GET };

export function LimitsPageClient({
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
    <Div className="bg-background">
      <Div className={cn(SITE_WIDGET_CONTAINER, "py-8 sm:py-12")}>
        <EndpointsPage
          endpoint={readLimits}
          locale={locale}
          logger={logger}
          platform={platform}
          user={user}
        />
      </Div>
    </Div>
  );
}

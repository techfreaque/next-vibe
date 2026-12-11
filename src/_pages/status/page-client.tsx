"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { H1 } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import { SITE_CONTAINER } from "@/_pages/story/constants";
import statusEndpoints from "@/status/definition";
import { scopedTranslation } from "@/status/i18n";

export interface StatusPageData {
  locale: CountryLanguage;
  viewer: JwtPayloadType;
  platform: Platform;
}

export function StatusPublicPage({
  locale,
  viewer,
  platform,
}: StatusPageData): JSX.Element {
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <Div className={cn(SITE_CONTAINER, "flex justify-center py-10")}>
      <Div className="flex w-full max-w-3xl flex-col gap-6">
        <H1 className="text-3xl font-bold">{t("get.title")}</H1>
        <EndpointsPage
          logger={logger}
          endpoint={statusEndpoints}
          locale={locale}
          user={viewer}
          platform={platform}
        />
      </Div>
    </Div>
  );
}

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { Link } from "next-vibe/ui/components/link";
import { H1 } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX, ReactNode } from "react";

import { SITE_CONTAINER } from "@/_pages/(unbottled)/story/constants";
import type { AiStatusResponse } from "@/status/ai/definition";
import aiStatusEndpoints from "@/status/ai/definition";
import { AI_SERVICE_PAGES, aiServicePath } from "@/status/ai/services";
import type { StatusResponse } from "@/status/definition";
import statusEndpoints from "@/status/definition";
import { scopedTranslation } from "@/status/i18n";

interface Viewer {
  locale: CountryLanguage;
  viewer: JwtPayloadType;
  platform: Platform;
}

export interface StatusPageData extends Viewer {
  own: StatusResponse | undefined;
  ai: AiStatusResponse | undefined;
}

export function StatusFrame({
  title,
  above,
  children,
}: {
  title: string;
  above?: ReactNode;
  children: ReactNode;
}): JSX.Element {
  return (
    <Div
      className={cn(
        SITE_CONTAINER,
        "flex justify-center pb-10",
        above ? "pt-4" : "pt-10",
      )}
    >
      <Div
        className={cn(
          "flex w-full max-w-3xl flex-col",
          above ? "gap-3 sm:gap-6" : "gap-6",
        )}
      >
        {above}
        <H1 className="text-3xl font-bold">{title}</H1>
        {children}
      </Div>
    </Div>
  );
}

/** Takes back the widget's own padding: its edge is the edge of the title. */
const FLUSH = "-mx-4";

/** The AI list, or one AI in full above it. */
export function AiStatusEndpoint({
  locale,
  viewer,
  platform,
  ai,
}: Viewer & { ai: AiStatusResponse | undefined }): JSX.Element {
  const logger = useLogger();
  return (
    <Div className={cn(FLUSH, "-mt-4")}>
      <EndpointsPage
        logger={logger}
        endpoint={aiStatusEndpoints}
        locale={locale}
        user={viewer}
        platform={platform}
        endpointOptions={{
          read: {
            initialState: { service: ai?.selected ?? undefined },
            initialData: ai,
          },
        }}
      />
    </Div>
  );
}

export function StatusPublicPage({
  own,
  ...data
}: StatusPageData): JSX.Element {
  const { locale, viewer, platform } = data;
  const logger = useLogger();
  const { t } = scopedTranslation.scopedT(locale);
  return (
    <StatusFrame title={t("get.title")}>
      <Div className="flex flex-row flex-wrap items-center gap-x-4 text-sm">
        <Div className="w-full text-muted-foreground sm:w-auto">
          {t("page.otherAis")}
        </Div>
        {AI_SERVICE_PAGES.map(({ id, name }) => (
          <Link
            key={id}
            href={`/${locale}${aiServicePath(id)}`}
            className="inline-flex min-h-11 items-center underline underline-offset-4 sm:min-h-0"
          >
            {name}
          </Link>
        ))}
      </Div>
      <Div className={FLUSH}>
        <EndpointsPage
          logger={logger}
          endpoint={statusEndpoints}
          locale={locale}
          user={viewer}
          platform={platform}
          endpointOptions={{ read: { initialData: own } }}
        />
      </Div>
      <AiStatusEndpoint {...data} />
    </StatusFrame>
  );
}

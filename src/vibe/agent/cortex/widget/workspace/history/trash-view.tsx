"use client";

import trashDefinitions from "next-vibe/agent/cortex/revisions/trash/definition";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useEndpoint } from "next-vibe/unified-ui/hooks/use-endpoint";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX, ReactNode } from "react";

import { NeedsConnection } from "../needs-connection";

/** One object each: a new one would ask again on every render. */
const DELETED = { GET: trashDefinitions.GET };
const TRASH = { read: { initialState: { limit: 50 } } };

/** What was deleted, and the way back. */
export function TrashView({
  title,
  locale,
  user,
  logger,
  platform,
}: {
  title: ReactNode;
  locale: CountryLanguage;
  user: JwtPayloadType;
  logger: EndpointLogger;
  platform: Platform;
}): JSX.Element {
  const trash = useEndpoint(DELETED, TRASH, logger, user).read;
  return (
    <Div className="h-full overflow-y-auto">
      <Div className="w-full max-w-4xl py-6 sm:px-4">
        {title}
        <NeedsConnection loaded={trash?.data !== undefined} locale={locale}>
          <EndpointsPage
            endpoint={DELETED}
            endpointOptions={TRASH}
            platform={platform}
            locale={locale}
            user={user}
            logger={logger}
          />
        </NeedsConnection>
      </Div>
    </Div>
  );
}

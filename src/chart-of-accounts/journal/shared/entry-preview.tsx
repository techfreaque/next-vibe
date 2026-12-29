"use client";

import {
  useWidgetLocale,
  useWidgetLogger,
  useWidgetPlatform,
  useWidgetUser,
} from "next-vibe/unified-ui/_shared/use-widget-context";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";

import journalEntry from "../[entryId]/get/definition";

export function JournalEntryPreview({
  entryId,
}: {
  entryId: string;
}): JSX.Element {
  const locale = useWidgetLocale();
  const logger = useWidgetLogger();
  const platform = useWidgetPlatform();
  const user = useWidgetUser();
  return (
    <EndpointsPage
      endpoint={journalEntry}
      locale={locale}
      user={user}
      logger={logger}
      platform={platform}
      responseOnly
      endpointOptions={{ read: { urlPathParams: { entryId } } }}
    />
  );
}

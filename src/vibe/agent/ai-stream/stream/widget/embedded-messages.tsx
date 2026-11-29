"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { UseEndpointOptions } from "next-vibe/unified-ui/hooks/endpoint-types";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { JSX } from "react";
import { useMemo } from "react";

import type { DefaultFolderId } from "../../../../core/execution-context";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";

interface MessagesEndpoint {
  GET: typeof messagesDefinition.GET;
}

const messagesEndpoint: MessagesEndpoint = { GET: messagesDefinition.GET };

/**
 * Memoized embedded messages view.
 * Receives threadId as string (already narrowed by parent).
 * Seeded incognito transcripts live entirely in the widget.
 */
export function EmbeddedMessagesView({
  threadId,
  rootFolderId,
  locale,
  user,
  platform,
  className,
  refetchInterval,
  initialData,
}: {
  threadId: string;
  rootFolderId: DefaultFolderId;
  locale: CountryLanguage;
  user: JwtPayloadType;
  platform: Platform;
  className?: string;
  refetchInterval?: number | false;
  initialData?: typeof messagesDefinition.GET.types.ResponseOutput;
}): JSX.Element {
  const logger = useWidgetLogger();
  const endpointOptions = useMemo(
    (): UseEndpointOptions<MessagesEndpoint> => ({
      ...(initialData !== undefined && { subscribeToEvents: false }),
      read: {
        urlPathParams: { threadId },
        initialState: { rootFolderId },
        ...(initialData !== undefined
          ? { queryOptions: { enabled: false }, initialData }
          : refetchInterval !== undefined && {
              queryOptions: { refetchInterval },
            }),
      },
    }),
    [threadId, rootFolderId, refetchInterval, initialData],
  );

  return (
    <Div className={className}>
      <EndpointsPage
        logger={logger}
        endpoint={messagesEndpoint}
        endpointOptions={endpointOptions}
        locale={locale}
        user={user}
        platform={platform}
      />
    </Div>
  );
}

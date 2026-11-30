"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { Platform } from "next-vibe/platforms/platforms";
import { Div } from "next-vibe/ui/components/div";
import { useWidgetLogger } from "next-vibe/unified-ui/_shared/use-widget-context";
import type { UseEndpointOptions } from "next-vibe/unified-ui/hooks/endpoint-types";
import { EndpointsPage } from "next-vibe/unified-ui/renderers/web/EndpointsPage";
import type { Context, JSX, ReactNode } from "react";
import { createContext, useContext, useMemo } from "react";

import type { DefaultFolderId } from "../../../../core/execution-context";
import messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";

interface MessagesEndpoint {
  GET: typeof messagesDefinition.GET;
}

const messagesEndpoint: MessagesEndpoint = { GET: messagesDefinition.GET };

const EMPTY_ANCESTORS: ReadonlySet<string> = new Set();

declare global {
  var __vibeEmbeddedThreadAncestorsCtx:
    | Context<ReadonlySet<string>>
    | undefined;
}

const EmbeddedThreadAncestorsContext =
  (globalThis.__vibeEmbeddedThreadAncestorsCtx ??=
    createContext<ReadonlySet<string>>(EMPTY_ANCESTORS));

/**
 * Marks a thread as already rendered in the enclosing view so nested
 * EmbeddedMessagesView instances cannot recurse into an ancestor thread.
 */
export function EmbeddedThreadAncestorProvider({
  threadId,
  children,
}: {
  threadId: string | null | undefined;
  children: ReactNode;
}): JSX.Element {
  const ancestors = useContext(EmbeddedThreadAncestorsContext);
  const nextAncestors = useMemo((): ReadonlySet<string> => {
    if (!threadId || threadId === "mock" || ancestors.has(threadId)) {
      return ancestors;
    }
    const next = new Set(ancestors);
    next.add(threadId);
    return next;
  }, [ancestors, threadId]);

  return (
    <EmbeddedThreadAncestorsContext.Provider value={nextAncestors}>
      {children}
    </EmbeddedThreadAncestorsContext.Provider>
  );
}

/**
 * Memoized embedded messages view.
 * Receives threadId as string (already narrowed by parent).
 * Seeded incognito transcripts live entirely in the widget.
 * Refuses to embed a thread already present in the ancestor chain to prevent
 * circular tool-call recursion (React #185 / stack overflow).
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
}): JSX.Element | null {
  const logger = useWidgetLogger();
  const ancestors = useContext(EmbeddedThreadAncestorsContext);
  const isCircularEmbed = threadId !== "mock" && ancestors.has(threadId);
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

  if (isCircularEmbed) {
    return null;
  }

  return (
    <EmbeddedThreadAncestorProvider threadId={threadId}>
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
    </EmbeddedThreadAncestorProvider>
  );
}

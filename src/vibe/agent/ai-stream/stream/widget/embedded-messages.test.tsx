import { expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import * as widgetContext from "next-vibe/unified-ui/_shared/use-widget-context";
import type { UseEndpointOptions } from "next-vibe/unified-ui/hooks/endpoint-types";
import { renderToStaticMarkup } from "react-dom/server";

import { ThreadStreamingState } from "../../../chat/enum";
import type messagesDefinition from "../../../chat/threads/[threadId]/messages/definition";

type MessagesEndpoint = { GET: typeof messagesDefinition.GET };

const logger = createEndpointLogger(false, defaultLocale);
spyOn(widgetContext, "useWidgetLogger").mockReturnValue(logger);
const useEndpoint = mock(
  (
    _endpoint: MessagesEndpoint,
    _options: UseEndpointOptions<MessagesEndpoint>,
  ) => ({}),
);
void mock.module("next-vibe/unified-ui/hooks/use-endpoint-implementation", () => ({
  useEndpoint,
}));

it("keeps seeded incognito messages offline and subscribes for saved threads", async () => {
  const { EmbeddedMessagesView } = await import("./embedded-messages");
  const props = {
    rootFolderId: DefaultFolderId.PRIVATE,
    locale: defaultLocale,
    platform: Platform.NEXT_PAGE,
    user: {
      isPublic: false,
      leadId: "fixture-lead",
      id: "fixture-user",
      roles: [],
    },
  } satisfies Pick<
    Parameters<typeof EmbeddedMessagesView>[0],
    "rootFolderId" | "locale" | "platform" | "user"
  >;
  const initialData = {
    streamingState: ThreadStreamingState.IDLE,
    backgroundTasks: [],
    messages: [],
  };

  renderToStaticMarkup(
    <EmbeddedMessagesView {...props} threadId="mock" initialData={initialData} />,
  );
  expect(useEndpoint.mock.lastCall?.[1]).toMatchObject({
    subscribeToEvents: false,
    read: { initialData, queryOptions: { enabled: false } },
  });

  const threadId = crypto.randomUUID();
  renderToStaticMarkup(<EmbeddedMessagesView {...props} threadId={threadId} />);
  expect(useEndpoint.mock.lastCall?.[1]).toMatchObject({
    subscribeToEvents: true,
    read: { urlPathParams: { threadId } },
  });
});

it("refuses to embed a thread already present in the ancestor chain", async () => {
  const { EmbeddedMessagesView, EmbeddedThreadAncestorProvider } =
    await import("./embedded-messages");
  const props = {
    rootFolderId: DefaultFolderId.PRIVATE,
    locale: defaultLocale,
    platform: Platform.NEXT_PAGE,
    user: {
      isPublic: false,
      leadId: "fixture-lead",
      id: "fixture-user",
      roles: [],
    },
  } satisfies Pick<
    Parameters<typeof EmbeddedMessagesView>[0],
    "rootFolderId" | "locale" | "platform" | "user"
  >;
  const parentThreadId = crypto.randomUUID();
  const childThreadId = crypto.randomUUID();
  useEndpoint.mockClear();

  const selfEmbedHtml = renderToStaticMarkup(
    <EmbeddedThreadAncestorProvider threadId={parentThreadId}>
      <EmbeddedMessagesView {...props} threadId={parentThreadId} />
    </EmbeddedThreadAncestorProvider>,
  );
  expect(selfEmbedHtml).toBe("");
  expect(useEndpoint).not.toHaveBeenCalled();

  const childEmbedHtml = renderToStaticMarkup(
    <EmbeddedThreadAncestorProvider threadId={parentThreadId}>
      <EmbeddedMessagesView {...props} threadId={childThreadId} />
    </EmbeddedThreadAncestorProvider>,
  );
  expect(childEmbedHtml).not.toBe("");
  expect(useEndpoint.mock.lastCall?.[1]).toMatchObject({
    read: { urlPathParams: { threadId: childThreadId } },
  });
});

it("never falls back to the enclosing thread id when AiRunWidget is disabled", async () => {
  const { resolveAiRunDisplayThreadId } = await import("../../run/widget");
  const parentThreadId = crypto.randomUUID();
  const childThreadId = crypto.randomUUID();

  expect(
    resolveAiRunDisplayThreadId({
      isDisabled: true,
      responseThreadId: undefined,
      contextThreadId: parentThreadId,
      appendThreadId: undefined,
      isSubmitting: false,
    }),
  ).toBeUndefined();

  expect(
    resolveAiRunDisplayThreadId({
      isDisabled: true,
      responseThreadId: parentThreadId,
      contextThreadId: parentThreadId,
      appendThreadId: undefined,
      isSubmitting: false,
    }),
  ).toBeUndefined();

  expect(
    resolveAiRunDisplayThreadId({
      isDisabled: true,
      responseThreadId: childThreadId,
      contextThreadId: parentThreadId,
      appendThreadId: undefined,
      isSubmitting: false,
    }),
  ).toBe(childThreadId);

  expect(
    resolveAiRunDisplayThreadId({
      isDisabled: false,
      responseThreadId: undefined,
      contextThreadId: parentThreadId,
      appendThreadId: undefined,
      isSubmitting: false,
    }),
  ).toBe(parentThreadId);
});

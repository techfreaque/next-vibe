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

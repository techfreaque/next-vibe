import { describe, expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { scopedTranslation as reactScopedTranslation } from "next-vibe/unified-ui/hooks/i18n";
import { renderToStaticMarkup } from "react-dom/server";

import messagesDefinition from "../../agent/chat/threads/[threadId]/messages/definition";
import type { useEndpointSubscription as useEndpointSubscriptionType } from "./use-endpoint-subscription";

let mockReadResponse: ResponseType<{ ok: boolean }> | undefined;

const useEndpointSubscription = mock<
  (...args: Parameters<typeof useEndpointSubscriptionType>) => void
>(() => undefined);

void mock.module("next-vibe/core/i18n/core/client", () => ({
  useTranslation: (): { locale: typeof defaultLocale } => ({
    locale: defaultLocale,
  }),
}));

void mock.module("./use-endpoint-read", () => ({
  useEndpointRead: (): {
    response: ResponseType<{ ok: boolean }> | undefined;
    cacheKey: string;
    form: { getValues: () => Record<string, never> };
    isLoading: boolean;
    error: null;
  } => ({
    response: mockReadResponse,
    cacheKey: "test-messages-cache-key",
    form: { getValues: () => ({}) },
    isLoading: false,
    error: null,
  }),
}));

void mock.module("./use-endpoint-create", () => ({
  useEndpointCreate: (): null => null,
}));

void mock.module("./use-endpoint-delete", () => ({
  useEndpointDelete: (): null => null,
}));

void mock.module("./use-endpoint-subscription", () => ({
  useEndpointSubscription,
}));

const logger = createEndpointLogger(false, defaultLocale);
const user: JwtPayloadType = {
  isPublic: false,
  id: "fixture-user",
  leadId: "fixture-lead",
  roles: [],
};

describe("useEndpoint WS subscription gating", () => {
  it("subscribes only when subscribeToEvents is true and read.response succeeded", async () => {
    const { useEndpoint } = await import("./use-endpoint-implementation");

    function Harness({
      subscribeToEvents,
    }: {
      subscribeToEvents: boolean;
    }): null {
      useEndpoint(
        { GET: messagesDefinition.GET },
        {
          subscribeToEvents,
          read: {
            urlPathParams: { threadId: "fixture-thread" },
            initialState: { rootFolderId: DefaultFolderId.PRIVATE },
          },
        },
        logger,
        user,
      );
      return null;
    }

    const { t } = reactScopedTranslation.scopedT(defaultLocale);

    // 1. No read response yet -> do not subscribe
    mockReadResponse = undefined;
    useEndpointSubscription.mockClear();
    renderToStaticMarkup(<Harness subscribeToEvents={true} />);
    expect(useEndpointSubscription.mock.lastCall?.[1]).toBe(false);

    // 2. Failed read (e.g. 403 Forbidden on another user's private thread) -> do not subscribe
    mockReadResponse = fail({
      message: t("widgets.error.title"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    useEndpointSubscription.mockClear();
    renderToStaticMarkup(<Harness subscribeToEvents={true} />);
    expect(useEndpointSubscription.mock.lastCall?.[1]).toBe(false);

    // 3. Successful read -> subscribe
    mockReadResponse = success({ ok: true });
    useEndpointSubscription.mockClear();
    renderToStaticMarkup(<Harness subscribeToEvents={true} />);
    expect(useEndpointSubscription.mock.lastCall?.[1]).toBe(true);

    // 4. Successful read with subscribeToEvents=false -> do not subscribe
    mockReadResponse = success({ ok: true });
    useEndpointSubscription.mockClear();
    renderToStaticMarkup(<Harness subscribeToEvents={false} />);
    expect(useEndpointSubscription.mock.lastCall?.[1]).toBe(false);
  });
});

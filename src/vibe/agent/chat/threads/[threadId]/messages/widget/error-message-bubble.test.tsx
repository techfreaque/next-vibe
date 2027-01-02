/**
 * The server renders an error bubble with the same actions as the browser. A
 * grouped view hands it only the answer's rows, and a server render has no
 * filled query cache: the failed user message must come from the page's rows.
 */

import { describe, expect, it, mock } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import * as i18nClientModule from "next-vibe/core/i18n/core/client";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import * as widgetContextModule from "next-vibe/unified-ui/_shared/use-widget-context";
import type { JSX } from "react";
import { renderToStaticMarkup } from "react-dom/server";

import * as meHooksModule from "@/user/private/me/hooks";

import * as cardModule from "../../../../../ai-stream/stream/widget/out-of-credits-card";
import * as availabilityModule from "../../../../../availability/env-availability-store";
import * as settingsModule from "../../../../settings/hooks";
import type { ChatMessage } from "../../../../db";
import { ChatMessageRole } from "../../../../enum";
import * as deletePermissionModule from "./message-delete-permission";

const member: JwtPrivatePayloadType = {
  id: "fixture-user",
  leadId: "fixture-lead",
  roles: [],
  isPublic: false,
};
const logger = createEndpointLogger(false, defaultLocale);

const widgetContext = { ...widgetContextModule };
const i18nClient = { ...i18nClientModule };
const meHooks = { ...meHooksModule };
const card = { ...cardModule };
const availability = { ...availabilityModule };
const settings = { ...settingsModule };
const deletePermission = { ...deletePermissionModule };

void mock.module("next-vibe/core/i18n/core/client", () => ({
  ...i18nClient,
  useTranslation: (): { locale: typeof defaultLocale } => ({
    locale: defaultLocale,
  }),
}));
void mock.module("next-vibe/unified-ui/_shared/use-widget-context", () => ({
  ...widgetContext,
  useWidgetUser: (): JwtPrivatePayloadType => member,
  useWidgetLogger: (): typeof logger => logger,
  useWidgetPlatform: (): undefined => undefined,
  useWidgetNavigation: (): { push: () => void } => ({
    push: (): void => undefined,
  }),
}));
void mock.module("@/user/private/me/hooks", () => ({
  ...meHooks,
  useUser: (): { user: undefined; refetch: () => void } => ({
    user: undefined,
    refetch: (): void => undefined,
  }),
}));
void mock.module("./message-delete-permission", () => ({
  ...deletePermission,
  useCanDeleteMessage: (): boolean => false,
}));
void mock.module("../../../../settings/hooks", () => ({
  ...settings,
  useChatSettings: (): { settings: null; updateSettings: () => void } => ({
    settings: null,
    updateSettings: (): void => undefined,
  }),
}));
void mock.module(
  "../../../../../availability/env-availability-store",
  () => ({ ...availability, useProviderAvailability: (): object => ({}) }),
);
void mock.module(
  "../../../../../ai-stream/stream/widget/out-of-credits-card",
  () => ({
    ...card,
    OutOfCreditsCard: ({
      onRetry,
      lighterModel,
    }: {
      onRetry?: () => void;
      lighterModel?: null;
    }): JSX.Element => (
      <p>
        {onRetry ? "retry offered" : "no retry"}
        {lighterModel === null ? ", no lighter model" : ""}
      </p>
    ),
  }),
);

function row(
  id: string,
  parentId: string | null,
  role: ChatMessageRole,
  errorType: string | null = null,
): ChatMessage {
  return {
    id,
    threadId: "thread",
    parentId,
    role,
    content: "",
    errorType,
    errorCode: null,
    metadata: null,
    model: null,
    authorId: member.id,
  } as ChatMessage;
}

describe("ErrorMessageBubble on the server", () => {
  it("offers retry when the user message stands outside the answer", async () => {
    const { ErrorMessageBubble } = await import("./error-message-bubble");
    const { ErrorRetryContext } = await import("./error-retry-context");
    const user = row("user", null, ChatMessageRole.USER);
    const answer = row("answer", "user", ChatMessageRole.ASSISTANT);
    const refusal = row("refusal", "answer", ChatMessageRole.ERROR, "402");

    const html = renderToStaticMarkup(
      <ErrorRetryContext.Provider
        value={{
          retryMessage: async (): Promise<void> => undefined,
          continueAfterError: async (): Promise<void> => undefined,
          threadMessages: [user, answer, refusal],
        }}
      >
        <ErrorMessageBubble
          message={refusal}
          messages={[answer, refusal]}
          rootFolderId={DefaultFolderId.PRIVATE}
        />
      </ErrorRetryContext.Provider>,
    );

    expect(html).toContain("retry offered");
  });

  it("knows the failed turn's attachment when the answer used a tool", async () => {
    const { ErrorMessageBubble } = await import("./error-message-bubble");
    const { ErrorRetryContext } = await import("./error-retry-context");
    const user: ChatMessage = {
      ...row("user", null, ChatMessageRole.USER),
      metadata: {
        attachments: [
          {
            id: "file",
            url: "https://example.com/picture.png",
            filename: "picture.png",
            mimeType: "image/png",
            size: 1,
          },
        ],
      },
    };
    const answer = row("answer", "user", ChatMessageRole.ASSISTANT);
    const tool = row("tool", "answer", ChatMessageRole.TOOL);
    const refusal = row("refusal", "tool", ChatMessageRole.ERROR, "402");

    const html = renderToStaticMarkup(
      <ErrorRetryContext.Provider
        value={{
          retryMessage: async (): Promise<void> => undefined,
          continueAfterError: async (): Promise<void> => undefined,
          threadMessages: [user, answer, tool, refusal],
        }}
      >
        <ErrorMessageBubble
          message={refusal}
          messages={[answer, tool, refusal]}
          rootFolderId={DefaultFolderId.PRIVATE}
        />
      </ErrorRetryContext.Provider>,
    );

    expect(html).toContain("retry offered, no lighter model");
  });
});

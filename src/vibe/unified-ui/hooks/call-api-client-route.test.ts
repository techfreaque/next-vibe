import { expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import messages from "@/vibe/agent/chat/threads/[threadId]/messages/definition";

const getClientRouteHandler = mock(() => Promise.resolve(null));
void mock.module("@/generated/routes/client", () => ({ getClientRouteHandler }));

it("keeps a local-only message list off the wire when its client handler is missing", async () => {
  const { callApi } = await import("./call-api");
  const originalFetch = globalThis.fetch;
  const fetchCalls = mock(() =>
    Promise.resolve(Response.json({ success: false }, { status: 404 })),
  );
  globalThis.fetch = Object.assign(fetchCalls, {
    preconnect: originalFetch.preconnect,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const result = await callApi(
      messages.GET,
      logger,
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      { rootFolderId: DefaultFolderId.INCOGNITO },
      { threadId: "00000000-0000-4000-8000-000000000003" },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
    expect(getClientRouteHandler).toHaveBeenCalledTimes(1);
    expect(fetchCalls).not.toHaveBeenCalled();
    expect(error).toHaveBeenCalledWith(
      "Required client route handler is unavailable",
      expect.objectContaining({
        routePath: "vibe_agent_chat_threads_threadId_messages_GET",
      }),
      expect.objectContaining({ requestId: expect.any(String) }),
    );
  } finally {
    error.mockRestore();
    globalThis.fetch = originalFetch;
  }
});

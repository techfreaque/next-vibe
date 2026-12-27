import { expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { getClientRouteHandler as generatedGetClientRouteHandler } from "@/generated/routes/client";
import messages from "@/vibe/agent/chat/threads/[threadId]/messages/definition";

const getClientRouteHandler = mock<typeof generatedGetClientRouteHandler>(
  () => Promise.resolve(null),
);
void mock.module("@/generated/routes/client", () => ({ getClientRouteHandler }));

it("keeps a stringified missing thread id out of HTTP and client routes", async () => {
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
  getClientRouteHandler.mockClear();
  try {
    for (const rootFolderId of [
      DefaultFolderId.PRIVATE,
      DefaultFolderId.INCOGNITO,
    ]) {
      for (const threadId of ["", "undefined", "null"]) {
        const result = await callApi(
          messages.GET,
          logger,
          {
            isPublic: false,
            id: "00000000-0000-4000-8000-000000000001",
            leadId: "00000000-0000-4000-8000-000000000002",
            roles: [],
          },
          defaultLocale,
          { rootFolderId },
          { threadId },
        );
        expect(result).toMatchObject({
          success: false,
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
    }
    expect(fetchCalls).not.toHaveBeenCalled();
    expect(getClientRouteHandler).not.toHaveBeenCalled();
  } finally {
    getClientRouteHandler.mockClear();
    error.mockRestore();
    globalThis.fetch = originalFetch;
  }
});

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

it("counts an expected client-route outcome instead of reporting a rejection", async () => {
  // Prod f39f157d / 5378b634 (2026-12-10): deleting an incognito message this
  // browser's storage no longer held logged three rows for one double tap.
  const { default: message } =
    await import("@/vibe/agent/chat/threads/[threadId]/messages/[messageId]/definition");
  const { callApi } = await import("./call-api");
  getClientRouteHandler.mockImplementationOnce(() =>
    Promise.resolve({
      handler: () =>
        Promise.resolve({
          success: false,
          message: "app.api.chat.messages.delete.errors.notFound.title",
          errorType: ErrorResponseTypes.NOT_FOUND,
          expected: true,
        }),
    }),
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const result = await callApi(
      message.DELETE,
      logger,
      {
        isPublic: true,
        leadId: "00000000-0000-4000-8000-000000000002",
        roles: [UserPermissionRole.PUBLIC],
      },
      defaultLocale,
      { rootFolderId: DefaultFolderId.INCOGNITO },
      {
        threadId: "00000000-0000-4000-8000-000000000003",
        messageId: "00000000-0000-4000-8000-000000000004",
      },
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(warn).not.toHaveBeenCalled();
    expect(error).not.toHaveBeenCalled();
  } finally {
    warn.mockRestore();
    error.mockRestore();
  }
});

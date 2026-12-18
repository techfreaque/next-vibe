import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { uploadLargeChatFile } from "./client";

afterEach(() => {
  mock.restore();
});

it("sends every upload call once visible when the browser never sent it", async () => {
  const calls: Array<{ method: string; retry: boolean | undefined }> = [];
  spyOn(apiClient, "mutate").mockImplementation(
    async (endpoint, _logger, _user, _data, _path, _locale, options) => {
      calls.push({
        method: endpoint.method,
        retry: options?.retryPreRequestTransport,
      });
      if (endpoint.method === "POST") {
        return success({ uploadToken: "token", partSize: 4, partCount: 2 });
      }
      if (endpoint.method === "PUT") {
        return success({ etag: "etag" });
      }
      return success({ url: "/files/x", key: "x", size: 8 });
    },
  );

  await uploadLargeChatFile({
    file: new File(["12345678"], "clip.mp4", { type: "video/mp4" }),
    threadId: crypto.randomUUID(),
    rootFolderId: DefaultFolderId.PRIVATE,
    user: {
      isPublic: false,
      id: crypto.randomUUID(),
      leadId: crypto.randomUUID(),
      roles: [],
    },
    logger: createEndpointLogger(false, "en-US"),
    locale: "en-US",
  });

  expect(calls).toEqual([
    { method: "POST", retry: true },
    { method: "PUT", retry: true },
    { method: "PUT", retry: true },
    { method: "PATCH", retry: true },
  ]);
});

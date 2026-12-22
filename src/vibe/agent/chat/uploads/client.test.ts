import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { apiClient } from "next-vibe/unified-ui/hooks/store";

import { uploadLargeChatFile } from "./client";
import { scopedTranslation } from "./i18n";

afterEach(() => {
  mock.restore();
});

it("declares idempotency on every upload call: only part PUTs are resent after any loss", async () => {
  const calls: Array<{
    method: string;
    retry: { idempotent: boolean } | false | undefined;
  }> = [];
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
    { method: "POST", retry: { idempotent: false } },
    { method: "PUT", retry: { idempotent: true } },
    { method: "PUT", retry: { idempotent: true } },
    { method: "PATCH", retry: { idempotent: false } },
  ]);
});

it("does not retry a part when the server reports an expired upload session", async () => {
  const { t } = scopedTranslation.scopedT("en-US");
  let putCalls = 0;
  spyOn(apiClient, "mutate").mockImplementation(async (endpoint) => {
    if (endpoint.method === "POST") {
      return success({ uploadToken: "token", partSize: 4, partCount: 2 });
    }
    if (endpoint.method === "PUT") {
      putCalls += 1;
      return fail({
        message: t("errors.sessionExpired"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    return success({ url: "/files/x", key: "x", size: 8 });
  });

  const result = await uploadLargeChatFile({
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

  expect(result.success).toBe(false);
  expect(putCalls).toBe(1);
});

it("retries a transient part failure up to twice before succeeding", async () => {
  const { t } = scopedTranslation.scopedT("en-US");
  let putCalls = 0;
  spyOn(apiClient, "mutate").mockImplementation(async (endpoint) => {
    if (endpoint.method === "POST") {
      return success({ uploadToken: "token", partSize: 8, partCount: 1 });
    }
    if (endpoint.method === "PUT") {
      putCalls += 1;
      if (putCalls < 3) {
        return fail({
          message: t("errors.uploadInterrupted"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      return success({ etag: "etag-3" });
    }
    return success({
      fileUrl: "/files/x.pdf",
      fileId: "x",
      filename: "wiring.pdf",
      mimeType: "application/pdf",
      size: 8,
    });
  });

  const result = await uploadLargeChatFile({
    file: new File(["12345678"], "wiring.pdf", { type: "application/pdf" }),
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

  expect(result.success).toBe(true);
  expect(putCalls).toBe(3);
});

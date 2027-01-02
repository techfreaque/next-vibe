import fs from "node:fs/promises";
import path from "node:path";

import { afterAll, beforeAll, expect, mock, spyOn, test } from "bun:test";
import type { PgTable } from "drizzle-orm/pg-core";
import { coreEnv } from "next-vibe/core/env";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { drainBackgroundWork } from "next-vibe/core/utils/background-work";
import * as database from "next-vibe/database";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import {
  leads as leadsTable,
  userLeadLinks as userLeadLinksTable,
} from "next-vibe/identity/lead/db";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { attachmentTargetTag } from "next-vibe/logger/attachment-target";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  hasReportedHttpRefusal,
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { IMAGE_BODY_LENGTH_TIMING_METRIC } from "next-vibe/realtime/core/proxy-timing";
import { NextRequest } from "next-vibe/ui/lib/request";

import * as actualAgentEnv from "../../../../../env";

const threadId = "54f3349f-5d1b-4f8c-b063-eb9ab2971bb0";
const imageThreadId = "54f3349f-5d1b-4f8c-b063-eb9ab2971bb1";
const leadId = "f03a097c-59aa-4ba6-8d30-b19fbe5ee563";
const bytes = Buffer.from([0, 1, 2, 3, 4, 5, 6, 7, 8]);
const pcmBytes = Buffer.from([0, 0, 0xff, 0x7f, 0, 0x80]);
const waveHeader = Buffer.from(
  "524946462a00000057415645666d74201000000001000100c05d000080bb0000020010006461746106000000",
  "hex",
);
const waveBytes = Buffer.concat([waveHeader, pcmBytes]);
const cacheControl = "private, no-cache";
const fixtureEnv = { CHAT_STORAGE_TYPE: "filesystem", CHAT_STORAGE_PATH: "" };
type QueryRow =
  | { leadId: string }
  | { userId: string }
  | { convertedUserId: string | null };
type QueryResult = Promise<QueryRow[]> & {
  limit: () => Promise<QueryRow[]>;
};
function queryResult(rows: QueryRow[]): QueryResult {
  return Object.assign(Promise.resolve(rows), {
    limit: (): Promise<QueryRow[]> => Promise.resolve(rows),
  });
}
let linkedLeadResult: Array<{ leadId: string } | { userId: string }> = [];
let fileLeadResult: Array<{ convertedUserId: string | null }> = [];
const threadQuery = {
  from: (table: PgTable): QueryResult & { where: () => QueryResult } =>
    Object.assign(queryResult([]), {
      where: (): QueryResult =>
        queryResult(
          table === userLeadLinksTable
            ? linkedLeadResult
            : table === leadsTable
              ? fileLeadResult
              : [],
        ),
    }),
};
void mock.module("../../../../../env", () => ({
  ...actualAgentEnv,
  agentEnv: fixtureEnv,
}));
void mock.module("next-vibe/database", () => ({
  ...database,
  db: {
    select: (): typeof threadQuery => threadQuery,
    insert: () => ({
      values: () => ({ onConflictDoUpdate: () => Promise.resolve() }),
    }),
  },
}));
void mock.module("next-vibe/identity/auth/repository", () => ({
  AuthRepository: {
    getAuthMinimalUser: (
      ...[, { request }]: [readonly string[], { request: Request }]
    ): Promise<JWTPublicPayloadType> =>
      Promise.resolve({
        isPublic: true,
        leadId: request.headers.get("X-Fixture-Lead") ?? "",
        roles: [UserPermissionRole.PUBLIC],
      }),
  },
}));

let requestFile: (
  method: "GET" | "HEAD",
  headers?: HeadersInit,
  owner?: boolean,
  query?: string,
  kind?: "video" | "pcm" | "image",
) => Promise<Response | undefined>;
let storedFileUrl: string;
let storedFilename: string;

beforeAll(async () => {
  await fs.mkdir(".tmp", { recursive: true });
  fixtureEnv.CHAT_STORAGE_PATH = await fs.mkdtemp(".tmp/thread-file-range-");
  const { getStorageAdapter } = await import("../../../../storage/index");
  const storage = getStorageAdapter();
  const stored = await storage.uploadFile(bytes, {
    threadId,
    filename: "clip.mp4",
    mimeType: "video/mp4",
    leadId,
  });
  storedFileUrl = stored.url;
  storedFilename = stored.metadata.filename;
  const pcm = await storage.uploadFile(pcmBytes, {
    threadId,
    filename: "speech.pcm",
    mimeType: "audio/pcm",
    leadId,
  });
  const image = await storage.uploadFile(bytes, {
    threadId: imageThreadId,
    filename: "image.png",
    mimeType: "image/png",
    leadId,
  });
  const files = { video: stored, pcm, image };
  const { wrapNextApiRoute } =
    await import("next-vibe/platforms/web/frameworks/tanstack-start/nextjs-compat-wrapper");
  const handlers = wrapNextApiRoute(() => import("./route"));
  requestFile = (
    method,
    headers,
    owner = true,
    query = "",
    kind = "video",
  ): Promise<Response | undefined> => {
    const file = files[kind];
    const requestHeaders = new Headers(headers);
    if (owner) {
      requestHeaders.set("X-Fixture-Lead", leadId);
    }
    return Promise.resolve(
      handlers[method]?.({
        request: new Request(`http://localhost${file.url}${query}`, {
          method,
          headers: requestHeaders,
        }),
        params: {
          locale: defaultLocale,
          threadId: kind === "image" ? imageThreadId : threadId,
          filename: file.metadata.filename,
        },
      }),
    );
  };
});

afterAll(async () => {
  if (fixtureEnv.CHAT_STORAGE_PATH) {
    const destination = ".tmp/todelete/thread-file-range";
    await fs.mkdir(destination, { recursive: true });
    await fs.rename(
      fixtureEnv.CHAT_STORAGE_PATH,
      path.join(destination, path.basename(fixtureEnv.CHAT_STORAGE_PATH)),
    );
  }
});

test("buffers a stored file for in-process consumers without a single large copy turn", async () => {
  const { bufferStoredFile } = await import("../../../../storage/index");
  const logger = createEndpointLogger(false, defaultLocale);
  const content = new Uint8Array(5 * 1024 * 1024);
  content[0] = 17;
  content[content.byteLength - 1] = 29;
  const body = new ReadableStream<Uint8Array<ArrayBuffer>>({
    start(controller) {
      controller.enqueue(content);
      controller.close();
    },
  });
  let yielded = false;
  setImmediate(() => {
    yielded = true;
  });
  const result = await bufferStoredFile(
    { body, length: content.byteLength },
    logger,
  );
  expect(yielded).toBe(true);
  expect(result?.equals(Buffer.from(content.buffer))).toBe(true);
});

test("returns the stored bytes to a permitted in-process caller", async () => {
  const { ChatFileRepository } = await import("./repository");
  const result = await ChatFileRepository.getFile(
    { threadId, filename: storedFilename },
    { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  expect(result.failure).toBeUndefined();
  expect(result.buffer.equals(bytes)).toBe(true);
});

test("rejects a stored stream that ends before its declared length", async () => {
  const { getStorageAdapter } = await import("../../../../storage/index");
  const read = spyOn(getStorageAdapter(), "readFileContent").mockResolvedValue({
    length: bytes.byteLength,
    body: new ReadableStream<Uint8Array<ArrayBuffer>>({
      start(controller): void {
        controller.enqueue(Uint8Array.of(0, 1));
        controller.close();
      },
    }),
  });
  try {
    const response = await requestFile("GET");
    expect(response?.status).toBe(200);
    expect(response?.headers.get("Content-Length")).toBe(String(bytes.length));
    await expect(response?.bytes()).rejects.toThrow("Stored file length mismatch");
  } finally {
    read.mockRestore();
  }
});

test.each([
  { range: "bytes=0-1", start: 0, end: 1 },
  { range: "bytes=4-", start: 4, end: 8 },
  { range: "bytes=-3", start: 6, end: 8 },
  { range: "bytes=7-999999999999999999999", start: 7, end: 8 },
])("serves $range as partial content", async ({ range, start, end }) => {
  const response = await requestFile("GET", { Range: range });
  expect(response?.status).toBe(206);
  expect(response?.headers.get("Content-Range")).toBe(
    `bytes ${start}-${end}/${bytes.length}`,
  );
  expect(response?.headers.get("Content-Length")).toBe(String(end - start + 1));
  expect(response?.headers.get("Content-Type")).toBe("video/mp4");
  expect(response?.headers.get("Accept-Ranges")).toBe("bytes");
  expect(response?.headers.get("Cache-Control")).toBe(cacheControl);
  expect(response?.headers.get("X-Content-Type-Options")).toBe("nosniff");
  expect(await response?.bytes()).toEqual(
    new Uint8Array(bytes.subarray(start, end + 1)),
  );
});

test.each(["bytes=9-", "bytes=-0", "bytes=999999999999999999999-"])(
  "rejects unsatisfiable range %s without a body",
  async (range) => {
    const response = await requestFile("GET", { Range: range });
    expect(response?.status).toBe(416);
    expect(response?.headers.get("Content-Range")).toBe(
      `bytes */${bytes.length}`,
    );
    expect(response?.headers.get("Content-Length")).toBe("0");
    expect(response?.body).toBeNull();
  },
);

const fullResponseHeaders: HeadersInit[] = [
  {},
  { Range: "bytes=0-1,4-5" },
  { Range: "bytes=5-4" },
  { Range: "bytes=x-y" },
  { Range: "items=0-1" },
  { Range: "bytes=0-1", "If-Range": '"old"' },
];
test("publishes the expected decoded bytes for a whole stored image", async () => {
  const full = await requestFile("GET", undefined, true, "", "image");
  expect(full?.status).toBe(200);
  expect(full?.headers.get("Server-Timing")).toContain(
    `${IMAGE_BODY_LENGTH_TIMING_METRIC};desc="${bytes.length}"`,
  );
  expect(await full?.bytes()).toEqual(new Uint8Array(bytes));

  const partial = await requestFile(
    "GET",
    { Range: "bytes=0-1" },
    true,
    "",
    "image",
  );
  expect(partial?.status).toBe(206);
  expect(partial?.headers.get("Server-Timing") ?? "").not.toContain(
    IMAGE_BODY_LENGTH_TIMING_METRIC,
  );
  await partial?.bytes();
});

test.each(fullResponseHeaders)(
  "serves the full file for %j",
  async (headers) => {
    const response = await requestFile("GET", headers);
    expect(response?.status).toBe(200);
    expect(response?.headers.get("Content-Range")).toBeNull();
    expect(response?.headers.get("Content-Length")).toBe(String(bytes.length));
    expect(response?.headers.get("Cache-Control")).toBe(cacheControl);
    expect(await response?.bytes()).toEqual(new Uint8Array(bytes));
  },
);

test("every full and partial answer carries ETag and Last-Modified", async () => {
  const full = await requestFile("GET");
  const partial = await requestFile("GET", { Range: "bytes=0-1" });
  const head = await requestFile("HEAD");
  const etag = full?.headers.get("ETag");
  expect(etag).toMatch(/^"[0-9a-f]+-[0-9a-f]+"$/);
  expect(full?.headers.get("Last-Modified")).toMatch(/GMT$/);
  expect(partial?.status).toBe(206);
  expect(partial?.headers.get("ETag")).toBe(etag);
  expect(head?.headers.get("ETag")).toBe(etag);
});

test("answers a matching If-None-Match or fresh If-Modified-Since with 304 and no body", async () => {
  const full = await requestFile("GET");
  const etag = full?.headers.get("ETag") ?? "";
  const modified = full?.headers.get("Last-Modified") ?? "";
  const matching: Record<string, string>[] = [
    { "If-None-Match": etag },
    { "If-None-Match": `W/${etag}, "other"` },
    { "If-None-Match": "*" },
    { "If-Modified-Since": modified },
    { "If-None-Match": etag, Range: "bytes=0-1" },
  ];
  for (const headers of matching) {
    const response = await requestFile("GET", headers);
    expect(response?.status).toBe(304);
    expect(response?.body).toBeNull();
    expect(response?.headers.get("ETag")).toBe(etag);
    expect(response?.headers.get("Cache-Control")).toBe(cacheControl);
  }
  const stale = await requestFile("GET", { "If-None-Match": '"old"' });
  expect(stale?.status).toBe(200);
  const staleSince = await requestFile("GET", {
    "If-Modified-Since": new Date(Date.parse(modified) - 5_000).toUTCString(),
  });
  expect(staleSince?.status).toBe(200);
  // If-None-Match wins over a matching If-Modified-Since.
  const mismatch = await requestFile("GET", {
    "If-None-Match": '"old"',
    "If-Modified-Since": modified,
  });
  expect(mismatch?.status).toBe(200);
});

test("If-Range keeps the range for the current validators and answers the whole file otherwise", async () => {
  const full = await requestFile("GET");
  const etag = full?.headers.get("ETag") ?? "";
  const modified = full?.headers.get("Last-Modified") ?? "";
  const byEtag = await requestFile("GET", {
    Range: "bytes=2-3",
    "If-Range": etag,
  });
  expect(byEtag?.status).toBe(206);
  expect(byEtag?.headers.get("Content-Range")).toBe(
    `bytes 2-3/${bytes.length}`,
  );
  const byDate = await requestFile("GET", {
    Range: "bytes=2-3",
    "If-Range": modified,
  });
  expect(byDate?.status).toBe(206);
  const old = await requestFile("GET", {
    Range: "bytes=2-3",
    "If-Range": '"old"',
  });
  expect(old?.status).toBe(200);
  expect(old?.headers.get("Content-Range")).toBeNull();
  expect(await old?.bytes()).toEqual(new Uint8Array(bytes));
});

test("a stranger gets 404, never a 304, even with the owner's validators", async () => {
  const full = await requestFile("GET");
  const etag = full?.headers.get("ETag") ?? "";
  const modified = full?.headers.get("Last-Modified") ?? "";
  const validators: Record<string, string>[] = [
    { "If-None-Match": etag },
    { "If-None-Match": "*" },
    { "If-Modified-Since": modified },
  ];
  for (const headers of validators) {
    const response = await requestFile("GET", headers, false);
    expect(response?.status).toBe(404);
    expect(response?.headers.get("ETag")).toBeNull();
    const head = await requestFile("HEAD", headers, false);
    expect(head?.status).toBe(404);
    expect(head?.headers.get("ETag")).toBeNull();
  }
});

test("?download= names the file as an attachment with the stored extension", async () => {
  const named = await requestFile(
    "GET",
    {},
    true,
    "?download=unbottled-kling-2026-11-26.tmp",
  );
  expect(named?.status).toBe(200);
  expect(named?.headers.get("Content-Disposition")).toBe(
    "attachment; filename=\"unbottled-kling-2026-11-26.mp4\"; filename*=UTF-8''unbottled-kling-2026-11-26.mp4",
  );
  expect(await named?.bytes()).toEqual(new Uint8Array(bytes));
  const plain = await requestFile("GET");
  expect(plain?.headers.get("Content-Disposition")).toBe(
    "inline; filename=\"clip.mp4\"; filename*=UTF-8''clip.mp4",
  );
  const stranger = await requestFile("GET", {}, false, "?download=x");
  expect(stranger?.status).toBe(404);
});

test("a download flag without a usable name still serves an attachment", async () => {
  const plain = await requestFile("GET");
  const disposition = (await requestFile("GET", {}, true, "?download"))
    ?.headers.get("Content-Disposition");
  expect(disposition).toContain('attachment; filename="clip.mp4"');
  expect(plain?.headers.get("Content-Disposition")).toBe(
    "inline; filename=\"clip.mp4\"; filename*=UTF-8''clip.mp4",
  );
  const invalid = await requestFile("GET", {}, true, "?download=%2F%2F");
  expect(invalid?.headers.get("Content-Disposition")).toBe(disposition);
  expect(await invalid?.bytes()).toEqual(new Uint8Array(bytes));
});

test("HEAD returns full-file headers and no body", async () => {
  const response = await requestFile("HEAD", { Range: "bytes=0-1" });
  expect(response?.status).toBe(200);
  expect(response?.headers.get("Content-Range")).toBeNull();
  expect(response?.headers.get("Content-Length")).toBe(String(bytes.length));
  expect(response?.headers.get("Accept-Ranges")).toBe("bytes");
  expect(response?.headers.get("Cache-Control")).toBe(cacheControl);
  expect(response?.body).toBeNull();
});

test("a stranger cannot read bytes or learn the file size", async () => {
  const get = await requestFile("GET", { Range: "bytes=100-" }, false);
  const head = await requestFile("HEAD", {}, false);
  expect(get?.status).toBe(404);
  expect(get?.headers.get("Content-Range")).toBeNull();
  expect(head?.status).toBe(404);
  expect(head?.headers.get("Accept-Ranges")).toBeNull();
  expect(head?.body).toBeNull();
});

test("an owner mismatch records browser context without the referring URL", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const request = new NextRequest(
      `http://localhost${storedFileUrl}?download=example`,
      {
        headers: {
          referer:
            "https://example.test/en-US/threads/private/redacted-thread?source=private-query",
          cookie: "theme=fixture",
          "sec-fetch-dest": "document",
          "sec-fetch-mode": "navigate",
          "sec-fetch-site": "cross-site",
        },
      },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const targetTag = await attachmentTargetTag(request.url, request.url);
    const response = await ChatFileRepository.getFileResponse(
      { threadId, filename: storedFilename },
      {
        isPublic: true,
        leadId: "other-lead",
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(response).toMatchObject({ success: false });
    if ("success" in response && !response.success) {
      expect(httpFailureSource(response)).toMatchObject({
        stage: "handler-result",
        denialCode: "attachment-owner-mismatch",
        evidence: {
          storage: "filesystem",
          refererPage: "external",
          destination: "document",
          requestIntent: "document-navigation",
          attachmentTargetTag: targetTag,
        },
      });
      expect(JSON.stringify(response)).not.toContain(
        "attachment-owner-mismatch",
      );
    }
    expect(error).toHaveBeenCalledWith(
      "Chat file owner mismatch without a server thread",
      expect.objectContaining({
        refusalDetail: {
          transport: "http",
          requestIntent: "document-navigation",
          refererPage: "external",
          refererIsIncognito: null,
          refererThreadMatchesAttachment: null,
          destination: "document",
          fetchSite: "cross-site",
          hasCookieHeader: true,
          hasAuthorizationHeader: false,
          downloadRequested: true,
          rangeRequested: false,
          attachmentTargetTag: targetTag,
          leadMatchesFile: false,
          linkedLeadMatchesFile: null,
          accountMatchesFile: null,
        },
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toContain("private-query");
    expect(JSON.stringify(error.mock.calls)).not.toContain("redacted-thread");
    expect(JSON.stringify(error.mock.calls)).not.toContain("other-lead");
    expect(JSON.stringify(error.mock.calls)).not.toContain(storedFilename);
  } finally {
    error.mockRestore();
  }
});

test("a foreign link typed into a chat is not an error when the history reads it", async () => {
  const { ChatFileRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const user = {
    isPublic: true,
    leadId: "other-lead",
    roles: [UserPermissionRole.PUBLIC],
  } as const;
  const read = (caller: string): Promise<{ source: object | null }> =>
    ChatFileRepository.getFileSourceWithReason(
      { threadId, filename: storedFilename },
      { ...user, roles: [...user.roles] },
      logger,
      defaultLocale,
      undefined,
      caller,
    );
  try {
    expect((await read("chat-history-media:text:other-chat")).source).toBeNull();
    expect(error).not.toHaveBeenCalled();
    expect((await read("chat-history-media:text:this-chat")).source).toBeNull();
    expect(error).toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});

test("allows a signed-in user to read a guest-uploaded file whose leadId is linked to their account", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const signedInUser = {
    isPublic: false as const,
    id: "11111111-1111-4111-8111-111111111111",
    leadId: "22222222-2222-4222-8222-222222222222",
    roles: [UserPermissionRole.CUSTOMER],
  };
  const request = new NextRequest(`http://localhost${storedFileUrl}`, {
    headers: {
      referer: `http://localhost/en-US/threads/incognito/${threadId}?source=private-query`,
      "sec-fetch-dest": "image",
      "sec-fetch-site": "same-origin",
    },
  });
  try {
    linkedLeadResult = [{ leadId }];
    const allowed = await ChatFileRepository.getFileResponse(
      { threadId, filename: storedFilename },
      signedInUser,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(
      "isStreamingResponse" in allowed && allowed.isStreamingResponse,
    ).toBe(true);
    if ("isStreamingResponse" in allowed && allowed.isStreamingResponse) {
      expect(allowed.response.status).toBe(200);
      expect(await allowed.response.bytes()).toEqual(new Uint8Array(bytes));
    }
    expect(error).not.toHaveBeenCalled();

    linkedLeadResult = [];
    const otherAccountId = "33333333-3333-4333-8333-333333333333";
    fileLeadResult = [{ convertedUserId: otherAccountId }];
    const denied = await ChatFileRepository.getFileResponse(
      { threadId, filename: storedFilename },
      signedInUser,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(denied).toMatchObject({ success: false });
    expect(error).toHaveBeenCalledWith(
      "Chat file owner mismatch without a server thread",
      expect.objectContaining({
        isPublic: false,
        refusalDetail: expect.objectContaining({
          refererIsIncognito: true,
          refererThreadMatchesAttachment: true,
          leadMatchesFile: false,
          linkedLeadMatchesFile: false,
          fileLeadAccountState: "converted-to-other",
        }),
      }),
    );
    for (const headers of [
      new Headers({
        referer: `http://localhost/en-US/threads/incognito/${otherAccountId}`,
      }),
      new Headers(),
    ]) {
      error.mockClear();
      const requestWithoutMatchingReferrer = new NextRequest(
        `http://localhost${storedFileUrl}`,
        { headers },
      );
      const deniedWithoutMatchingReferrer =
        await ChatFileRepository.getFileResponse(
          { threadId, filename: storedFilename },
          signedInUser,
          logger,
          scopedTranslation.scopedT(defaultLocale).t,
          defaultLocale,
          requestWithoutMatchingReferrer,
        );
      expect(deniedWithoutMatchingReferrer).toMatchObject({ success: false });
      expect(error).toHaveBeenCalledWith(
        "Chat file owner mismatch without a server thread",
        expect.objectContaining({
          refusalDetail: expect.objectContaining({
            refererThreadMatchesAttachment: headers.has("referer")
              ? false
              : null,
            fileLeadAccountState: "converted-to-other",
          }),
        }),
      );
    }
    expect(JSON.stringify(error.mock.calls)).not.toContain(threadId);
    expect(JSON.stringify(error.mock.calls)).not.toContain("private-query");
    expect(JSON.stringify(error.mock.calls)).not.toContain(otherAccountId);
  } finally {
    linkedLeadResult = [];
    fileLeadResult = [];
    error.mockRestore();
  }
});

test.each([
  {
    fileId: "corrupt-metadata",
    errorCode: "INVALID_JSON",
    operation: "local-parse-attachment-metadata",
  },
  {
    fileId: "unreadable-metadata",
    errorCode: "EISDIR",
    operation: "local-read-attachment-metadata",
  },
])(
  "logs $errorCode for a failed metadata lookup while keeping the fallback",
  async ({ fileId, errorCode, operation }) => {
    const metadataPath = path.join(
      fixtureEnv.CHAT_STORAGE_PATH,
      threadId,
      ".metadata",
      `${fileId}.json`,
    );
    const { ChatFileRepository } = await import("./repository");
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const user: JWTPublicPayloadType = {
      isPublic: true,
      leadId,
      roles: [UserPermissionRole.PUBLIC],
    };
    try {
      const missing = await ChatFileRepository.getFile(
        { threadId, filename: "missing-metadata.png" },
        user,
        logger,
        defaultLocale,
        "resolve-media-reference",
      );
      expect(missing.failure).toBe("attachment-no-thread-or-metadata");
      expect(error).not.toHaveBeenCalled();
      expect(info.mock.calls.map(([message]) => message)).toEqual([
        OperationalOutcome.IN_PROCESS_UNKNOWN_CHAT_FILE_REFUSED,
      ]);
      expect(info.mock.calls[0]?.[1]).toMatchObject({
        // The fixture namespace holds the stored attachment of this lead.
        namespaceListing: {
          fileCount: expect.any(Number),
          callerOwnsAFile: expect.any(Boolean),
          nearestFileIdDistance: null,
          otherExtensions: expect.arrayContaining([".mp4", ".pcm"]),
        },
        namespaceIsCallerLead: false,
        refusalDetail: {
          transport: "in-process",
          inProcessCaller: "resolve-media-reference",
          threadIdIsUuid: true,
          namespaceReferenceLookup: "completed",
          attachmentTargetTag: expect.stringMatching(/^[A-Za-z0-9_-]{12}$/),
          fileExtension: ".png",
        },
      });
      if (fileId === "corrupt-metadata") {
        await fs.writeFile(metadataPath, "private fixture metadata");
      } else {
        await fs.mkdir(metadataPath);
      }
      info.mockClear();
      const incompleteListing = await ChatFileRepository.getFile(
        { threadId, filename: "missing-metadata.png" },
        user,
        logger,
        defaultLocale,
        "resolve-media-reference",
      );
      expect(incompleteListing.failure).toBe(
        "attachment-no-thread-or-metadata",
      );
      expect(info).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledWith(
        "Chat file not found: no thread row and no file metadata",
        expect.objectContaining({ namespaceListing: "failed" }),
      );
      error.mockClear();
      const failed = await ChatFileRepository.getFile(
        { threadId, filename: `${fileId}.png` },
        user,
        logger,
        defaultLocale,
      );
      // Only the in-process caller is shown the namespace's stored paths.
      expect(failed).toEqual({ ...missing, ownFilePaths: undefined });
      expect(error.mock.calls[0]).toEqual([
        "Chat storage read failed",
        { operation, errorCode },
      ]);
      // The row is written after the answer.
      await drainBackgroundWork(5_000);
      expect(error.mock.calls).toHaveLength(2);
    } finally {
      await fs.rm(metadataPath, { recursive: true, force: true });
      info.mockRestore();
      error.mockRestore();
    }
  },
);

test("a missing file measures how far its id is from the closest stored id (prod qb895GIF)", async () => {
  const { ChatFileRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const stem = storedFilename.slice(0, storedFilename.indexOf("."));
    // The id with two characters changed, as a model copying it might.
    const mangled = `${stem.slice(0, -2)}${stem.endsWith("00") ? "11" : "00"}`;
    const missing = await ChatFileRepository.getFile(
      { threadId, filename: `${mangled}.png` },
      user,
      logger,
      defaultLocale,
      "generate_image",
    );
    expect(missing.failure).toBe("attachment-no-thread-or-metadata");
    expect(error).not.toHaveBeenCalled();
    // Read before toMatchObject, which writes its matchers into the object.
    expect(JSON.stringify(info.mock.calls[0]?.[1])).toMatch(
      /"nearestFileIdDistance":[12],/,
    );
    expect(info.mock.calls[0]?.[1]).toMatchObject({
      namespaceListing: {
        callerOwnsAFile: true,
        sameExtensionFiles: 0,
        nearestFileIdDistance: expect.any(Number),
        otherExtensions: expect.arrayContaining([".mp4"]),
      },
      refusalDetail: {
        fileExtension: ".png",
        inProcessCaller: "generate_image",
      },
    });
    expect(JSON.stringify(info.mock.calls)).not.toContain(stem);
  } finally {
    info.mockRestore();
    error.mockRestore();
  }
});

test("an AI tool naming an id never stored in its own thread counts the outcome and gets the caller's stored paths (prod nQggUZqh / GNdc_euPJnoTvVat)", async () => {
  const { ChatFileRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId,
    roles: [UserPermissionRole.PUBLIC],
  };
  try {
    const stem = storedFilename.slice(0, storedFilename.indexOf("."));
    // Same length, no character in common: an id the model wrote itself.
    const invented = [...stem]
      .map((char) => (char === "-" ? "-" : char === "z" ? "y" : "z"))
      .join("");
    const missing = await ChatFileRepository.getFile(
      { threadId, filename: `${invented}.png` },
      user,
      logger,
      defaultLocale,
      "ImageCrop",
    );
    expect(missing.failure).toBe("attachment-no-thread-or-metadata");
    expect(error).not.toHaveBeenCalled();
    expect(info.mock.calls.map(([message]) => message)).toEqual([
      OperationalOutcome.IN_PROCESS_UNKNOWN_CHAT_FILE_REFUSED,
    ]);
    const { buildStorageFilePath } =
      await import("../../../../storage/storage-url");
    expect(missing.ownFilePaths).toContain(
      buildStorageFilePath(threadId, storedFilename),
    );
    expect(missing.ownFilePaths?.length).toBeLessThanOrEqual(10);
  } finally {
    info.mockRestore();
    error.mockRestore();
  }
});

test("a missing file records request context without storing credentials or the referrer", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const missingUrl = `http://localhost${storedFileUrl.slice(0, storedFileUrl.lastIndexOf("/") + 1)}missing.png`;
  const request = new NextRequest(missingUrl, {
    headers: {
      authorization: "Bearer fixture-credential",
      cookie: "fixture=fixture-cookie",
      referer: "https://example.test/private-path?fixture-referrer",
      "sec-fetch-dest": "document",
      "sec-fetch-site": "cross-site",
      "sec-fetch-user": "?1",
    },
  });
  const targetTag = await attachmentTargetTag(missingUrl, missingUrl);
  expect(targetTag).toHaveLength(12);
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const response = await ChatFileRepository.getFileResponse(
      { threadId, filename: "missing.png" },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(response).toMatchObject({ success: false });
    if ("success" in response && !response.success) {
      expect(hasReportedHttpRefusal(response)).toBe(true);
      const source = httpFailureSource(response);
      expect(source).toMatchObject({
        stage: "handler-result",
        denialCode: "attachment-no-thread-or-metadata",
        evidence: {
          storage: "filesystem",
          refererPage: "external",
          requestIntent: "user-activated-navigation",
          attachmentTargetTag: targetTag,
          hasAuthorizationHeader: true,
          hasCookieHeader: true,
        },
      });
      expect(JSON.stringify(source)).not.toMatch(
        /fixture-(?:credential|cookie|referrer)|private-path/,
      );
    }
    // The row is written after the answer.
    await drainBackgroundWork(5_000);
    expect(error).toHaveBeenCalledWith(
      "Chat file not found: no thread row and no file metadata",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          transport: "http",
          refererPage: "external",
          destination: "document",
          fetchSite: "cross-site",
          requestIntent: "user-activated-navigation",
          attachmentTargetTag: targetTag,
          fileExtension: ".png",
          hasCookieHeader: true,
          hasAuthorizationHeader: true,
        }),
      }),
    );
    expect(JSON.stringify(error.mock.calls)).not.toMatch(
      /fixture-(?:credential|cookie|referrer)|private-path/,
    );
  } finally {
    error.mockRestore();
  }
});

test("same-origin user-activated document navigation to a missing attachment returns HTML 404 without logging an error", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const missingUrl = `http://localhost${storedFileUrl.slice(0, storedFileUrl.lastIndexOf("/") + 1)}gone.png`;
  const request = new NextRequest(missingUrl, {
    headers: {
      accept: "text/html,application/xhtml+xml",
      "sec-fetch-dest": "document",
      "sec-fetch-mode": "navigate",
      "sec-fetch-site": "same-origin",
      "sec-fetch-user": "?1",
    },
  });
  setHttpSecurityContext(logger, request.headers, undefined, request);
  try {
    const response = await ChatFileRepository.getFileResponse(
      { threadId, filename: "gone.png" },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(
      "isStreamingResponse" in response && response.isStreamingResponse,
    ).toBe(true);
    if ("isStreamingResponse" in response && response.isStreamingResponse) {
      expect(response.response.status).toBe(404);
      expect(response.response.headers.get("content-type")).toContain(
        "text/html",
      );
    }
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "Attachment its thread does not hold opened by hand, answered with the 404 page",
      expect.objectContaining({
        storage: "filesystem",
      }),
    );
  } finally {
    error.mockRestore();
    info.mockRestore();
  }
});

test("incognito thread-<uuid> attachment skips the chat_threads uuid lookup and serves the owner", async () => {
  const { getStorageAdapter } = await import("../../../../storage/index");
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const incognitoThreadId = `thread-${crypto.randomUUID()}`;
  const storedIncognito = await getStorageAdapter().uploadFile(bytes, {
    threadId: incognitoThreadId,
    filename: "incognito-clip.mp4",
    mimeType: "video/mp4",
    leadId,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const selectSpy = spyOn(database.db, "select");
  try {
    const response = await ChatFileRepository.getFileResponse(
      {
        threadId: incognitoThreadId,
        filename: storedIncognito.metadata.filename,
      },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      new NextRequest(`http://localhost${storedIncognito.url}`),
    );
    expect(
      "isStreamingResponse" in response && response.isStreamingResponse,
    ).toBe(true);
    if ("isStreamingResponse" in response && response.isStreamingResponse) {
      expect(response.response.status).toBe(200);
      expect(await response.response.bytes()).toEqual(new Uint8Array(bytes));
    }
    expect(error).not.toHaveBeenCalled();
    // Only the queue of deleted files is asked, never a chat by this id.
    const { storagePurgeJobs } =
      await import("../../../../storage/storage-purge/db");
    expect(
      selectSpy.mock.calls.map(([fields]) => fields.id === storagePurgeJobs.id),
    ).toEqual([true]);
  } finally {
    selectSpy.mockRestore();
    error.mockRestore();
  }
});

test("recognizes NEXT_PUBLIC_APP_URL referer as same-origin app page behind a localhost proxy", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const appOrigin = new URL(coreEnv.NEXT_PUBLIC_APP_URL).origin;
  const missingUrl = `http://127.0.0.1:3000${storedFileUrl.slice(0, storedFileUrl.lastIndexOf("/") + 1)}missing-app-ref.webp`;
  const request = new NextRequest(missingUrl, {
    headers: {
      referer: `${appOrigin}/en-GLOBAL/threads/private/${threadId}`,
      "sec-fetch-dest": "image",
      "sec-fetch-site": "same-origin",
    },
  });
  try {
    const response = await ChatFileRepository.getFileResponse(
      { threadId, filename: "missing-app-ref.webp" },
      { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(response).toMatchObject({ success: false });
    // The row is written after the answer.
    await drainBackgroundWork(5_000);
    expect(error).toHaveBeenCalledWith(
      "Chat file not found: no thread row and no file metadata",
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          refererPage: "threads",
          destination: "image",
          fetchSite: "same-origin",
        }),
      }),
    );
  } finally {
    error.mockRestore();
  }
});

test.each<HeadersInit>([{}, { Range: "bytes=0-1", "If-Range": '"old"' }])(
  "a PCM preview sends WAV and preserves raw access and downloads for %j",
  async (headers) => {
    const preview = await requestFile(
      "GET",
      headers,
      true,
      "?audioPreview=wav",
      "pcm",
    );
    expect(preview?.status).toBe(200);
    expect(preview?.headers.get("Content-Type")).toBe("audio/wav");
    expect(preview?.headers.get("Content-Range")).toBeNull();
    expect(preview?.headers.get("Content-Length")).toBe(
      String(waveBytes.length),
    );
    expect(await preview?.arrayBuffer()).toEqual(
      Uint8Array.from(waveBytes).buffer,
    );

    const raw = await requestFile("GET", {}, true, "", "pcm");
    expect(raw?.headers.get("Content-Type")).toBe("audio/pcm");
    expect(await raw?.bytes()).toEqual(new Uint8Array(pcmBytes));

    const download = await requestFile(
      "GET",
      {},
      true,
      "?audioPreview=wav&download=speech.pcm",
      "pcm",
    );
    expect(download?.headers.get("Content-Type")).toBe("audio/pcm");
    expect(download?.headers.get("Content-Disposition")).toContain(
      'filename="speech.pcm"',
    );
    expect(await download?.bytes()).toEqual(new Uint8Array(pcmBytes));
  },
);

test.each([
  { range: "bytes=0-1", start: 0, end: 1 },
  { range: "bytes=42-45", start: 42, end: 45 },
  { range: "bytes=45-", start: 45, end: 49 },
  { range: "bytes=-2", start: 48, end: 49 },
])(
  "serves $range against the WAV representation",
  async ({ range, start, end }) => {
    const response = await requestFile(
      "GET",
      { Range: range },
      true,
      "?audioPreview=wav",
      "pcm",
    );
    expect(response?.status).toBe(206);
    expect(response?.headers.get("Content-Type")).toBe("audio/wav");
    expect(response?.headers.get("Content-Range")).toBe(
      `bytes ${start}-${end}/${waveBytes.length}`,
    );
    expect(response?.headers.get("Content-Length")).toBe(
      String(end - start + 1),
    );
    expect(await response?.arrayBuffer()).toEqual(
      Uint8Array.from(waveBytes.subarray(start, end + 1)).buffer,
    );
  },
);

test("PCM preview HEAD and unsatisfiable ranges describe the WAV size only to the owner", async () => {
  const query = "?audioPreview=wav";
  const head = await requestFile(
    "HEAD",
    { Range: "bytes=0-1" },
    true,
    query,
    "pcm",
  );
  expect(head?.status).toBe(200);
  expect(head?.headers.get("Content-Type")).toBe("audio/wav");
  expect(head?.headers.get("Content-Length")).toBe(String(waveBytes.length));
  expect(head?.body).toBeNull();

  const headers = { Range: `bytes=${waveBytes.length}-` };
  const unsatisfiable = await requestFile("GET", headers, true, query, "pcm");
  expect(unsatisfiable?.status).toBe(416);
  expect(unsatisfiable?.headers.get("Content-Range")).toBe(
    `bytes */${waveBytes.length}`,
  );
  const denied = await requestFile("GET", headers, false, query, "pcm");
  expect(denied?.status).toBe(404);
  expect(denied?.headers.get("Content-Range")).toBeNull();
});

test("a signed generated-media URL serves ranges and keeps its cache policy", async () => {
  const { signedMediaUrl } = await import("@/v1/shared/media");
  const { wrapNextApiRoute } =
    await import("next-vibe/platforms/web/frameworks/tanstack-start/nextjs-compat-wrapper");
  const handlers = wrapNextApiRoute(
    () => import("@/v1/media/[threadId]/[filename]/route"),
  );
  const originRequest = new Request("http://localhost");
  const url = signedMediaUrl(storedFileUrl, originRequest);
  const params = { locale: defaultLocale, threadId, filename: storedFilename };
  const partial = await handlers.GET?.({
    request: new Request(url, { headers: { Range: "bytes=-2" } }),
    params,
  });
  expect(partial?.status).toBe(206);
  expect(partial?.headers.get("Content-Range")).toBe(
    `bytes 7-8/${bytes.length}`,
  );
  expect(partial?.headers.get("Cache-Control")).toBe("private, max-age=86400");
  expect(await partial?.bytes()).toEqual(new Uint8Array([7, 8]));

  const head = await handlers.HEAD?.({
    request: new Request(url, { method: "HEAD" }),
    params,
  });
  expect(head?.status).toBe(200);
  expect(head?.headers.get("Content-Length")).toBe(String(bytes.length));
  expect(head?.body).toBeNull();

  const tamperedUrl = new URL(url);
  tamperedUrl.searchParams.set("sig", "0".repeat(64));
  const denied = await handlers.GET?.({
    request: new Request(tamperedUrl, { headers: { Range: "bytes=100-" } }),
    params,
  });
  expect(denied?.status).toBe(404);
  expect(denied?.headers.get("Content-Range")).toBeNull();
});

function signedQuery(
  nowSeconds?: number,
  fileUrl: string = storedFileUrl,
): string {
  // oxlint-disable-next-line typescript/no-require-imports -- loaded after the env mocks
  const { signChatFileUrl } =
    require("../../../../storage/signed-file-url") as typeof import("../../../../storage/signed-file-url");
  const signed = signChatFileUrl(fileUrl, nowSeconds);
  return signed ? signed.url.slice(signed.url.indexOf("?")) : "";
}

test("a signed link serves Range reads without any identity", async () => {
  const query = signedQuery();
  const partial = await requestFile(
    "GET",
    { Range: "bytes=2-4" },
    false,
    query,
  );
  expect(partial?.status).toBe(206);
  expect(partial?.headers.get("Content-Range")).toBe(
    `bytes 2-4/${bytes.length}`,
  );
  expect(await partial?.bytes()).toEqual(new Uint8Array(bytes.subarray(2, 5)));
  const head = await requestFile("HEAD", {}, false, query);
  expect(head?.status).toBe(200);
  expect(head?.headers.get("Content-Length")).toBe(String(bytes.length));
});

test("a signed link keeps the download name and PCM preview parameters", async () => {
  const response = await requestFile(
    "GET",
    {},
    false,
    `${signedQuery()}&download=holiday.mp4`,
  );
  expect(response?.status).toBe(200);
  expect(response?.headers.get("Content-Disposition")).toContain("holiday.mp4");
});

test.each([
  {
    name: "expired",
    query: (): string =>
      signedQuery(Math.floor(Date.now() / 1000) - 7 * 60 * 60),
    denial: "attachment-signed-link-expired",
  },
  {
    name: "altered",
    query: (): string =>
      signedQuery().replace(
        /fileSig=([0-9a-f])/,
        (_m, c: string) => `fileSig=${c === "0" ? "1" : "0"}`,
      ),
    denial: "attachment-signed-link-signature",
  },
  {
    name: "issued for another file",
    query: (): string =>
      signedQuery(
        undefined,
        storedFileUrl.replace(
          storedFilename,
          `00000000-0000-4000-8000-000000000000.mp4`,
        ),
      ),
    denial: "attachment-signed-link-signature",
  },
  {
    name: "malformed",
    query: (): string => "?fileExpires=soon&fileSig=abc",
    denial: "attachment-signed-link-malformed",
  },
])(
  "a signed link that is $name answers 403 with the reason and no signature",
  async ({ query, denial }) => {
    const logger = createEndpointLogger(false, defaultLocale);
    const { ChatFileRepository } = await import("./repository");
    const { scopedTranslation } = await import("./i18n");
    const request = new NextRequest(
      `http://localhost${storedFileUrl}${query()}`,
      { headers: { Range: "bytes=0-1" } },
    );
    setHttpSecurityContext(logger, request.headers, undefined, request);
    const result = await ChatFileRepository.getFileResponse(
      { threadId, filename: storedFilename },
      undefined,
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(result).toMatchObject({ success: false });
    if ("success" in result && !result.success) {
      expect(result.errorType.errorCode).toBe(403);
      const source = httpFailureSource(result);
      expect(source?.denialCode).toBe(denial);
      expect(JSON.stringify(source?.evidence ?? {})).not.toMatch(
        /[0-9a-f]{64}/,
      );
    }
    const response = await requestFile(
      "GET",
      { Range: "bytes=0-1" },
      false,
      query(),
    );
    expect(response?.status).toBe(403);
  },
);

test("an expired signed link falls back to the caller's own cookie identity, while tampered links stay 403", async () => {
  const expiredQuery = signedQuery(Math.floor(Date.now() / 1000) - 7 * 60 * 60);
  const owned = await requestFile(
    "GET",
    { Range: "bytes=2-4" },
    true,
    expiredQuery,
  );
  expect(owned?.status).toBe(206);
  expect(await owned?.bytes()).toEqual(new Uint8Array(bytes.subarray(2, 5)));

  const tamperedQuery = signedQuery().replace(
    /fileSig=([0-9a-f])/,
    (_m, c: string) => `fileSig=${c === "0" ? "1" : "0"}`,
  );
  const tampered = await requestFile(
    "GET",
    { Range: "bytes=0-1" },
    true,
    tamperedQuery,
  );
  expect(tampered?.status).toBe(403);
});

test("signed links are issued only for files the caller may read", async () => {
  const logger = createEndpointLogger(false, defaultLocale);
  const { SignedChatFileUrlsRepository } =
    await import("../../signed-urls/repository");
  const owner = await SignedChatFileUrlsRepository.sign(
    { paths: [storedFileUrl, storedFileUrl, "https://example.com/a.png"] },
    { isPublic: true, leadId, roles: [UserPermissionRole.PUBLIC] },
    logger,
    defaultLocale,
    undefined,
  );
  expect(owner.success && owner.data.urls.map((entry) => entry.path)).toEqual([
    storedFileUrl,
  ]);
  const link = owner.success ? (owner.data.urls[0]?.url ?? "") : "";
  const viaLink = await requestFile(
    "GET",
    { Range: "bytes=0-0" },
    false,
    link.slice(link.indexOf("?")),
  );
  expect(viaLink?.status).toBe(206);

  const stranger = await SignedChatFileUrlsRepository.sign(
    { paths: [storedFileUrl] },
    {
      isPublic: true,
      leadId: "c6d0f1f4-3c55-4f43-9f51-3f7a4cbc0d55",
      roles: [UserPermissionRole.PUBLIC],
    },
    logger,
    defaultLocale,
    undefined,
  );
  expect(stranger).toEqual({
    success: true,
    data: {
      urls: [],
      missingReasons: { "not-available": 1 },
      refusedPaths: [storedFileUrl],
    },
  });
});

test("records whether a guest caller's lead links to an account-owned file owner (prod h_Kv9XhlWiAEuW3q)", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");
  const { getStorageAdapter } = await import("../../../../storage");

  const accountThreadId = crypto.randomUUID();
  const ownerAccountId = "44444444-4444-4444-8444-444444444444";
  const guestLeadId = "55555555-5555-4555-8555-555555555555";
  const uploaded = await getStorageAdapter().uploadFile(bytes, {
    filename: "studio.webp",
    mimeType: "image/webp",
    threadId: accountThreadId,
    userId: ownerAccountId,
  });
  const accountFilename = path.basename(uploaded.url);
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);

  try {
    linkedLeadResult = [{ userId: ownerAccountId }];
    const request = new NextRequest(`http://localhost${uploaded.url}`, {
      headers: {
        referer: "http://localhost/en-GLOBAL/media-studio",
        "sec-fetch-dest": "image",
        "sec-fetch-site": "same-origin",
      },
    });
    const denied = await ChatFileRepository.getFileResponse(
      { threadId: accountThreadId, filename: accountFilename },
      {
        isPublic: true,
        leadId: guestLeadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(denied).toMatchObject({ success: false });
    expect(error).toHaveBeenCalledWith(
      "Chat file owner mismatch without a server thread",
      expect.objectContaining({
        isPublic: true,
        hasFileLeadId: false,
        hasFileUploadedBy: true,
        refusalDetail: expect.objectContaining({
          refererPage: "media-studio",
          destination: "image",
          guestCallerAccountRelation: "linked-to-owner",
        }),
      }),
    );
  } finally {
    linkedLeadResult = [];
    error.mockRestore();
  }
});

test("counts a same-origin image load from an expired incognito thread with an empty namespace (prod huZS_ggDR3kLCqKv)", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { scopedTranslation } = await import("./i18n");

  const emptyIncognitoThreadId = crypto.randomUUID();
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);

  try {
    const request = new NextRequest(
      `http://localhost/api/en-GLOBAL/vibe/agent/chat/threads/files/${emptyIncognitoThreadId}/expired.webp`,
      {
        headers: {
          referer: `http://localhost/en-GLOBAL/threads/incognito/${emptyIncognitoThreadId}`,
          "sec-fetch-dest": "image",
          "sec-fetch-site": "same-origin",
        },
      },
    );
    const denied = await ChatFileRepository.getFileResponse(
      { threadId: emptyIncognitoThreadId, filename: "expired.webp" },
      {
        isPublic: true,
        leadId,
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      scopedTranslation.scopedT(defaultLocale).t,
      defaultLocale,
      request,
    );
    expect(denied).toMatchObject({ success: false });
    // The row is written after the answer.
    await drainBackgroundWork(5_000);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.INCOGNITO_EXPIRED_IMAGE_LOAD_REFUSED,
      expect.objectContaining({
        isPublic: true,
        fileExtension: ".webp",
      }),
    );
    expect(error).not.toHaveBeenCalled();
  } finally {
    info.mockRestore();
    error.mockRestore();
  }
});

test("counts an in-process tool lookup for an unknown file in a healthy caller-owned namespace (prod GNdc_euPJnoTvVat)", async () => {
  const { ChatFileRepository } = await import("./repository");
  const { getStorageAdapter } = await import("../../../../storage");

  const callerUserId = "66666666-6666-4666-8666-666666666666";
  const callerNamespace = crypto.randomUUID();
  const uploaded = await getStorageAdapter().uploadFile(bytes, {
    filename: "real.webp",
    mimeType: "image/webp",
    threadId: callerNamespace,
    userId: callerUserId,
  });
  const logger = createEndpointLogger(false, defaultLocale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);

  try {
    const result = await ChatFileRepository.getFile(
      {
        threadId: callerNamespace,
        filename: "00000000-0000-4000-8000-000000000000.webp",
      },
      {
        isPublic: false,
        id: callerUserId,
        leadId,
        roles: [UserPermissionRole.CUSTOMER],
      },
      logger,
      defaultLocale,
      "describe_image",
    );
    expect(result.buffer.length).toBe(0);
    expect(result.failure).toBe("attachment-no-thread-or-metadata");
    expect(result.ownFilePaths).toEqual([uploaded.url]);
    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.IN_PROCESS_UNKNOWN_CHAT_FILE_REFUSED,
      expect.objectContaining({
        refusalDetail: expect.objectContaining({
          inProcessCaller: "describe_image",
          fileExtension: ".webp",
        }),
      }),
    );
    expect(error).not.toHaveBeenCalled();
  } finally {
    info.mockRestore();
    error.mockRestore();
  }
});

test("never lets a user's code file run on our origin, whatever type it came with", async () => {
  const { getStorageAdapter } = await import("../../../../storage/index");
  const { withDeclaredFileType } =
    await import("../../../../incognito/file-type-from-name");
  const { isAllowedFileType } =
    await import("../../../../incognito/file-utils");
  const { wrapNextApiRoute } =
    await import("next-vibe/platforms/web/frameworks/tanstack-start/nextjs-compat-wrapper");
  const handlers = wrapNextApiRoute(() => import("./route"));
  const script = "<script>alert(document.cookie)</script>";
  const serve = async (
    name: string,
    mimeType: string,
  ): Promise<{ type: string; sniff: string | null; policy: string | null }> => {
    const stored = await getStorageAdapter().uploadFile(Buffer.from(script), {
      threadId,
      filename: name,
      mimeType,
      leadId,
    });
    const response = await handlers.GET?.({
      request: new Request(`http://localhost${stored.url}`, {
        headers: { "X-Fixture-Lead": leadId },
      }),
      params: {
        locale: defaultLocale,
        threadId,
        filename: stored.metadata.filename,
      },
    });
    expect(response?.status).toBe(200);
    expect(await response?.text()).toBe(script);
    return {
      type: response?.headers.get("Content-Type") ?? "",
      sniff: response?.headers.get("X-Content-Type-Options") ?? null,
      policy: response?.headers.get("Content-Security-Policy") ?? null,
    };
  };

  const form = new FormData();
  for (const name of ["a.php", "a.js", "a.ts", "a.xml", "a.json", "a.svg"]) {
    form.append("file", new File([script], name));
  }
  // The type is the one Bun's upload parser guessed, corrected by our rule.
  for (const entry of (await new Response(form).formData()).getAll("file")) {
    const file =
      entry instanceof File ? withDeclaredFileType(entry) : undefined;
    expect(file && isAllowedFileType(file.type)).toBe(true);
    const served = await serve(file?.name ?? "", file?.type ?? "");
    expect(served.sniff).toBe("nosniff");
    if (file?.name === "a.svg") {
      expect(served.policy).toBe("sandbox");
    } else {
      expect(served.type).toMatch(/^text\/plain\b/);
    }
  }
  // A page or script type that reaches storage some other way runs nothing.
  for (const type of [
    "text/html",
    "application/xhtml+xml",
    "text/javascript",
  ]) {
    expect(await serve("page.html", type)).toMatchObject({
      sniff: "nosniff",
      policy: "sandbox",
    });
  }
  // .html itself is not a chat attachment.
  const page = withDeclaredFileType(
    new File([script], "a.html", { type: "text/html" }),
  );
  expect(page && isAllowedFileType(page.type)).toBe(false);
});

test("a link in a chat's text to a file never stored is not an error, a stored result's is", async () => {
  const { ChatFileRepository } = await import("./repository");
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const read = (caller: string): Promise<{ source: object | null }> =>
    ChatFileRepository.getFileSourceWithReason(
      { threadId, filename: "99999999-9999-4999-8999-999999999999.png" },
      {
        isPublic: true,
        leadId: "other-lead",
        roles: [UserPermissionRole.PUBLIC],
      },
      logger,
      defaultLocale,
      undefined,
      caller,
    );
  try {
    expect((await read("chat-history-media:text:this-chat")).source).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(error).not.toHaveBeenCalled();
    expect(
      (await read("chat-history-media:tool-result:this-chat")).source,
    ).toBeNull();
    await new Promise((resolve) => setTimeout(resolve, 500));
    expect(error).toHaveBeenCalled();
  } finally {
    error.mockRestore();
  }
});

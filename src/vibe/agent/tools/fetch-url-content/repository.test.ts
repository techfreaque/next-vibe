import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import {
  toolCancelledError,
  toolCancelledResult,
} from "next-vibe/execute-tool/tool-cancel";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { VibeMode } from "next-vibe/env/env-util";
import { TOOL_HELP_ALIAS } from "next-vibe/help-tool/constants";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";

import { getStorageAdapter } from "../../chat/storage";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { cortexDownloadUrl } from "../../cortex/_shared/document-download";
import { agentEnv } from "../../env";
import { selectFetchUrlContent } from "./content-preview";
import { scopedTranslation } from "./i18n";
import { publicFetchUrlSchema } from "./public-url";
import { FetchUrlContentRepository } from "./repository";
import { FetchUrlSaveRepository } from "./save-file";
import { takeFetchUrlTurnTiming } from "./turn-timing-evidence";

const originalMode = coreEnv.NEXT_PUBLIC_VIBE_MODE;
const originalPrimary = agentEnv.SCRAPPEY_API_KEY;
const originalSecondary = agentEnv.SCRAPINGBEE_API_KEY;

beforeEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
  agentEnv.SCRAPPEY_API_KEY = "scraper-test-key";
  agentEnv.SCRAPINGBEE_API_KEY = undefined;
  FetchUrlContentRepository.getFetchUrlService().clearScrappeyAccountHold();
  Object.defineProperty(
    FetchUrlContentRepository.getFetchUrlService(),
    "EARLY_DIRECT_PROBE",
    { value: false, configurable: true },
  );
});

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
  agentEnv.SCRAPPEY_API_KEY = originalPrimary;
  agentEnv.SCRAPINGBEE_API_KEY = originalSecondary;
});

it.each(["private", "shared", "public"])("keeps %s chat links off the scraper and points to the authenticated reader", async (root) => {
  const service = spyOn(
    FetchUrlContentRepository.getFetchUrlService(),
    "fetchUrl",
  );
  const target = new URL(
    `/en-GLOBAL/threads/${root}/${crypto.randomUUID()}`,
    coreEnv.NEXT_PUBLIC_APP_URL,
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  try {
    const result = await FetchUrlContentRepository.fetchUrl(
      target.href,
      undefined,
      logger,
      t,
      rootlessToolExecutionContext(),
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-target-private-thread",
    });
    if (!result.success) {
      expect(result.message).toContain("thread-messages");
    }
    expect(service).not.toHaveBeenCalled();
  } finally {
    service.mockRestore();
  }
});

it("directs Cortex and attachment links to account-scoped tools before fetching", async () => {
  const service = spyOn(
    FetchUrlContentRepository.getFetchUrlService(),
    "fetchUrl",
  );
  const path = "/documents/environment manifest.md";
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const toolExecutionContext = rootlessToolExecutionContext();
  const account = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  } satisfies Parameters<
    typeof FetchUrlContentRepository.saveToFile
  >[0]["user"];
  // An account is told whether its Cortex file exists.
  const guest = {
    leadId: crypto.randomUUID(),
    isPublic: true,
    roles: [UserPermissionRole.PUBLIC],
  } satisfies Parameters<
    typeof FetchUrlContentRepository.saveToFile
  >[0]["user"];
  try {
    for (const [url, guidance, denialCode] of [
      [
        cortexDownloadUrl(coreEnv.NEXT_PUBLIC_APP_URL, defaultLocale, path),
        path,
        "fetch-target-private-cortex-file",
      ],
      [cortexDownloadUrl("", defaultLocale, path), path, "fetch-target-private-cortex-file"],
      [buildStorageFilePath("fixture", "manifest.txt"), "cortex-read", "fetch-target-private-storage-file"],
    ]) {
      expect(publicFetchUrlSchema.safeParse(url).success).toBe(true);
      for (const result of [
        await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          toolExecutionContext,
        ),
        await FetchUrlContentRepository.saveToFile({
          url,
          saveTo: "/documents/copy.txt",
          logger,
          t,
          platform: Platform.CLI,
          toolExecutionContext,
          user:
            denialCode === "fetch-target-private-cortex-file" ? guest : account,
          locale: defaultLocale,
        }),
      ]) {
        expect(result).toMatchObject({
          success: false,
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
        expect(httpFailureSource(result)).toMatchObject({ denialCode });
        if (!result.success) {
          expect(result.message).toContain("cortex-read");
          expect(result.message).toContain(guidance);
        }
      }
    }
    expect(service).not.toHaveBeenCalled();
  } finally {
    service.mockRestore();
  }
});

it("reads an own Cortex download link in-process for its owner and never calls the scraper", async () => {
  const service = spyOn(
    FetchUrlContentRepository.getFetchUrlService(),
    "fetchUrl",
  );
  const { CortexReadRepository } = await import("../../cortex/read/repository");
  const read = spyOn(CortexReadRepository, "readFile");
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const owner = {
    id: crypto.randomUUID(),
    leadId: crypto.randomUUID(),
    isPublic: false,
    roles: [UserPermissionRole.CUSTOMER],
  } satisfies Parameters<
    typeof FetchUrlContentRepository.saveToFile
  >[0]["user"];
  const url = cortexDownloadUrl(
    coreEnv.NEXT_PUBLIC_APP_URL,
    defaultLocale,
    "/documents/mine.txt",
  );
  const callerToolCallId = crypto.randomUUID();
  try {
    read.mockResolvedValueOnce(
      success({
        responsePath: "/documents/mine.txt",
        content: "owner file body",
        size: 15,
        truncated: false,
        readonly: false,
        nodeType: "file",
        updatedAt: new Date(),
      }),
    );
    const ok = await FetchUrlContentRepository.fetchUrl(
      url,
      undefined,
      logger,
      t,
      { ...rootlessToolExecutionContext(), callerToolCallId },
      owner,
      defaultLocale,
    );
    expect(ok).toMatchObject({
      success: true,
      data: { content: "owner file body", fetchedUrl: url },
    });
    expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toMatchObject({
      laneMemory: "none",
      localFile: { operation: "cortex-read", lookupMs: expect.any(Number) },
      ownMs: expect.any(Number),
    });
    expect(read.mock.calls[0]?.[0]).toMatchObject({
      userId: owner.id,
      path: "/documents/mine.txt",
    });

    read.mockResolvedValueOnce(
      fail({
        message: t("get.errors.ownInstanceUrl", { tool: TOOL_HELP_ALIAS }),
        errorType: ErrorResponseTypes.FORBIDDEN }),
    );
    const other = await FetchUrlContentRepository.fetchUrl(
      url,
      undefined,
      logger,
      t,
      rootlessToolExecutionContext(),
      { ...owner, id: crypto.randomUUID() },
      defaultLocale,
    );
    expect(other).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });

    const own = await FetchUrlContentRepository.fetchUrl(
      new URL("/api/en-US/vibe/agent/user/me", coreEnv.NEXT_PUBLIC_APP_URL).href,
      undefined,
      logger,
      t,
      rootlessToolExecutionContext(),
    );
    expect(own).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect(own.success ? null : httpFailureSource(own)).toMatchObject({
      stage: "handler-result",
      denialCode: "fetch-target-own-instance-url",
      evidence: { pathCategory: "api" },
    });
    expect(service).not.toHaveBeenCalled();
  } finally {
    read.mockRestore();
    service.mockRestore();
  }
});

it("directs own API links to tool discovery in read and download modes", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const target = new URL(
    "/api/en-US/vibe/agent/example/items/fixture/list?filter=fixture-private-value",
    coreEnv.NEXT_PUBLIC_APP_URL,
  );
  const logger = createEndpointLogger(false, defaultLocale);
  const toolExecutionContext = rootlessToolExecutionContext();
  const service = spyOn(FetchUrlContentRepository.getFetchUrlService(), "fetchUrl");
  const download = spyOn(FetchUrlSaveRepository, "saveToFile");
  try {
    const results = [
      await FetchUrlContentRepository.fetchUrl(
        target.href,
        undefined,
        logger,
        t,
        toolExecutionContext,
      ),
      await FetchUrlContentRepository.saveToFile({
        url: target.href,
        saveTo: "/documents/copy.json",
        user: {
          id: crypto.randomUUID(),
          leadId: crypto.randomUUID(),
          isPublic: false,
          roles: [UserPermissionRole.CUSTOMER],
        },
        locale: defaultLocale,
        logger,
        t,
        toolExecutionContext,
        platform: Platform.AI,
      }),
    ];
    for (const result of results) {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
        message: t("get.errors.ownApiUrl", { tool: TOOL_HELP_ALIAS }),
      });
      const source = httpFailureSource(result);
      expect(source).toMatchObject({
        stage: "handler-result",
        denialCode: "fetch-target-own-instance-url",
        evidence: {
          pathCategory: "api",
          storedFilePath: false,
          hasQuery: true,
          pathDepth: 8,
        },
      });
      expect(JSON.stringify(source)).not.toContain("fixture-private-value");
    }
    expect(service).not.toHaveBeenCalled();
    expect(download).not.toHaveBeenCalled();
  } finally {
    service.mockRestore();
    download.mockRestore();
  }
});

it("records that a refused own link points at the stored files", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  // The thread id is missing, so the link names no file of anybody.
  const url = new URL(
    "/api/en-US/vibe/agent/chat/threads/files/picture.png",
    coreEnv.NEXT_PUBLIC_APP_URL,
  );
  const result = await FetchUrlContentRepository.fetchUrl(
    url.href,
    undefined,
    createEndpointLogger(false, defaultLocale),
    t,
    rootlessToolExecutionContext(),
  );
  expect(result.success ? null : httpFailureSource(result)).toMatchObject({
    denialCode: "fetch-target-own-instance-url",
    evidence: { pathCategory: "api", storedFilePath: true, pathDepth: 8 },
  });
});

it("keeps unrecognized own-instance routes out of the external fetch lane", async () => {
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const service = spyOn(
    FetchUrlContentRepository.getFetchUrlService(),
    "fetchUrl",
  );
  try {
    const url = new URL("/en-US/unrecognized/private?view=detail", coreEnv.NEXT_PUBLIC_APP_URL);
    const result = await FetchUrlContentRepository.fetchUrl(
      url.href,
      undefined,
      createEndpointLogger(false, defaultLocale),
      t,
      rootlessToolExecutionContext(),
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
      message: t("get.errors.ownInstanceUrl", { tool: TOOL_HELP_ALIAS }),
    });
    expect(result.success ? null : httpFailureSource(result)).toMatchObject({
      denialCode: "fetch-target-own-instance-url",
      evidence: {
        pathCategory: "other",
        pathDepth: 3,
        hasQuery: true,
      },
    });
    expect(service).not.toHaveBeenCalled();
  } finally {
    service.mockRestore();
  }
});

it("keeps a query miss within the response budget", () => {
  const page = "paragraph from the saved page\n\n".repeat(165_000);
  const result = selectFetchUrlContent(page, "absent phrase");
  expect(result.content).toHaveLength(12_000);
  expect(result.truncated).toBe(true);
  expect(result.truncatedNote).toContain("No sections matched");
  expect(result.truncatedNote).toContain("middle section");
  expect(selectFetchUrlContent("small page", "absent phrase")).toMatchObject({
    content: "small page",
    truncated: false,
  });
});

it("returns a bounded excerpt containing the match in an oversized paragraph", () => {
  const page = `${"a".repeat(15_000)}needle${"b".repeat(15_000)}`;
  const result = selectFetchUrlContent(page, "needle");
  expect(result.content).toHaveLength(12_000);
  expect(result.content).toContain("needle");
  expect(result.truncated).toBe(true);
});

it("separates the scraper HTTP failure from its reported target status", async () => {
  const fetch = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async () =>
        Response.json(
          {
            status: "success",
            solution: {
              statusCode: 429,
              verified: false,
              response: "fixture body",
            },
          },
          { status: 500 },
        ),
      { preconnect: globalThis.fetch.preconnect },
    ),
  );
  try {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test/item",
        globalThis.fetch,
      );
    expect(result).toMatchObject({
      ok: false,
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyBodyStatus: "success",
      targetStatusCode: 429,
      solutionVerified: false,
      deadlineFired: false,
    });
    expect(result.scraperAttempts).toHaveLength(2);
  } finally {
    fetch.mockRestore();
  }
});

it("continues to Scrappey when an optional cache lookup does not finish", async () => {
  const listCacheFiles = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockImplementation(
    () =>
      new Promise<never>(() => {
        // The fixture lookup stays open until the scrape bypasses it.
      }),
  );
  const scraper = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({
      solution: { statusCode: 405, verified: true },
    }),
  );
  try {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
        "https://example.test/item",
        globalThis.fetch,
      );
    expect(result).toMatchObject({
      ok: false,
      targetStatusCode: 405,
      cacheLookup: {
        outcome: "deadline",
        source: "storage",
        phase: "prefix-list",
      },
      scraperAttempts: [{ mode: "browser", failureStage: "target-status" }],
    });
    expect(typeof result.cacheLookup?.elapsedMs).toBe("number");
    expect(listCacheFiles.mock.calls[0]?.[1]?.signal?.aborted).toBe(true);
    expect(listCacheFiles.mock.calls[0]?.[1]?.uploadedAfter).toBeInstanceOf(
      Date,
    );
    expect(scraper).toHaveBeenCalledTimes(1);
  } finally {
    listCacheFiles.mockRestore();
    scraper.mockRestore();
  }
});

it("distinguishes a cache read failure from an ordinary miss", async () => {
  const listCacheFiles = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockRejectedValue(new Error("storage fixture unavailable"));
  const scraper = spyOn(globalThis, "fetch").mockResolvedValue(
    Response.json({ solution: { statusCode: 404, verified: true } }),
  );
  try {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
        "https://example.test/item",
        globalThis.fetch,
      );
    expect(result).toMatchObject({
      ok: false,
      targetStatusCode: 404,
      cacheLookup: { outcome: "read-failed" },
    });
    expect(scraper).toHaveBeenCalledTimes(1);
  } finally {
    listCacheFiles.mockRestore();
    scraper.mockRestore();
  }
});

it("sends the request lane through a proxy in the host's country", async () => {
  const bodies: string[] = [];
  const fetch = spyOn(globalThis, "fetch").mockImplementation(
    Object.assign(
      async (...[, init]: [RequestInfo | URL, RequestInit?]) => {
        bodies.push(typeof init?.body === "string" ? init.body : "");
        return Response.json(
          { status: "error", error: "fixture supplier failure" },
          { status: 500 },
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    ),
  );
  try {
    const service = FetchUrlContentRepository.getFetchUrlService();
    // Prod 2026-12-07: a Turkey-only site that the default pool never reached.
    const geofenced = await service.fetchRawHtml(
      "https://www.example.com.tr/",
      globalThis.fetch,
    );
    expect(bodies.map((body) => JSON.parse(body))).toEqual([
      { cmd: "request.get", url: "https://www.example.com.tr/" },
      {
        cmd: "request.get",
        url: "https://www.example.com.tr/",
        requestType: "request",
        proxyCountry: "Turkey",
      },
    ]);
    expect(geofenced.scraperAttempts?.[1]?.providerStepEvidence).toMatchObject({
      requestTypeField: "request",
      proxyCountry: "Turkey",
    });

    bodies.length = 0;
    await service.fetchRawHtml("https://example.com/item", globalThis.fetch);
    expect(bodies.map((body) => JSON.parse(body))).toEqual([
      { cmd: "request.get", url: "https://example.com/item" },
      {
        cmd: "request.get",
        url: "https://example.com/item",
        requestType: "request",
      },
    ]);
  } finally {
    fetch.mockRestore();
  }
});

it("answers a stopped fetch as cancelled and reports no failed page", async () => {
  const turn = new AbortController();
  const service = FetchUrlContentRepository.getFetchUrlService();
  const scrape = spyOn(service, "fetchUrl").mockImplementation(() => {
    turn.abort(toolCancelledError());
    return Promise.resolve({ ok: false, error: "Scrappey request failed" });
  });
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  try {
    const result = await FetchUrlContentRepository.fetchUrl(
      "https://example.com/page",
      undefined,
      logger,
      scopedTranslation.scopedT("en-US").t,
      { ...rootlessToolExecutionContext(), abortSignal: turn.signal },
    );
    expect(result).toMatchObject({ success: false });
    expect(result.success ? "" : result.message).toBe(
      toolCancelledResult("en-US").message,
    );
    expect(error).not.toHaveBeenCalled();
  } finally {
    scrape.mockRestore();
    error.mockRestore();
  }
});

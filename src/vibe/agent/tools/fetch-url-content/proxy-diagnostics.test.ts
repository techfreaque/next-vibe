import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  setSystemTime,
  spyOn,
} from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UNKNOWN_HOST_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
import { VibeMode } from "next-vibe/env/env-util";
import { takeOccurrenceEvidence } from "next-vibe/logger/db-persist";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import {
  httpFailureSource,
  setHttpSecurityContext,
} from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";
import { NextRequest } from "next-vibe/ui/lib/request";

import { getStorageAdapter } from "../../chat/storage";
import { agentEnv } from "../../env";
import { DESCRIBE_AUDIO_ALIAS } from "../../media/describe-audio/constants";
import { DESCRIBE_IMAGE_ALIAS } from "../../media/describe-image/constants";
import { DESCRIBE_VIDEO_ALIAS } from "../../media/describe-video/constants";
import { DIRECT_FILE_MAX_BYTES } from "./direct-fetch";
import * as htmlConversion from "./html-conversion";
import { scopedTranslation } from "./i18n";
import { FetchUrlContentRepository } from "./repository";
import { challengeWallBeatScrapers, shouldRetryScrapeMode } from "./scraper/site-answer";
import type { ScrapeAttempt } from "./scraper/types";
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
  // Lane memory is per host: one test's quiet or status-less browser host
  // (example.test) must not steer the next test's lanes.
  FetchUrlContentRepository.getFetchUrlService().memory.clearLaneMemoryForTest();
});

afterEach(() => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = originalMode;
  agentEnv.SCRAPPEY_API_KEY = originalPrimary;
  agentEnv.SCRAPINGBEE_API_KEY = originalSecondary;
});

/** A fresh Response per call: the fallback mode reads the body again. */
function proxyResponse(makeResponse: () => Response): typeof fetch {
  return Object.assign(async () => makeResponse(), {
    preconnect: fetch.preconnect,
  });
}

it.each([
  { mode: VibeMode.AGENT, reason: "instance-mode" },
  { mode: VibeMode.CLOUD, reason: "no-render-provider" },
])(
  "attributes a direct browser challenge in $mode mode",
  async ({ mode, reason }) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
    if (mode === VibeMode.CLOUD) {
      agentEnv.SCRAPPEY_API_KEY = undefined;
    }
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const fixture = Object.assign(
      async (input: RequestInfo | URL) =>
        String(input).endsWith("/robots.txt")
          ? new Response(null, { status: 404 })
          : new Response("<html><title>Just a moment...</title></html>", {
              headers: { "content-type": "text/html" },
            }),
      { preconnect: fetch.preconnect },
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
      fetchUrl(url, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        `https://example.test/${crypto.randomUUID()}`,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          message: t("get.errors.target.browserVerification"),
          content: "",
        },
      });
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          provider: "direct",
          directOnlyReason: reason,
          attemptCount: 0,
          failureStage: "direct-fetch",
          failureKind: "bot-challenge",
          targetStatusCode: 200,
        }),
      );
    } finally {
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

it.each([true, false])(
  "explains a verified target challenge after a browser timeout only with direct corroboration (%s)",
  async (directConfirmed) => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "The scraper returned a verification page",
      failureStage: "proxy-result",
      proxyBodyRead: "complete",
      upstreamStatus: 200,
      targetStatusCode: 200,
      solutionVerified: true,
      challengeMarker: "human-verification",
      scraperAttempts: [
        {
          mode: "browser",
          ok: false,
          startedAt: "2026-12-01T22:00:00Z",
          elapsedMs: 2000,
          deadlineMs: 2000,
          deadlineFired: true,
          failureStage: "proxy-headers",
        },
        {
          mode: "request",
          ok: false,
          startedAt: "2026-12-01T22:00:02Z",
          elapsedMs: 50,
          deadlineMs: 2000,
          deadlineFired: false,
          failureStage: "proxy-result",
          solutionVerified: true,
          challengeMarker: "human-verification",
          upstreamStatus: 200,
          targetStatusCode: 200,
        },
      ],
      ...(directConfirmed && {
        directLane: {
          outcome: "bot-challenge" as const,
          challengeMarker: "human-verification" as const,
          status: 200,
          robotsStatus: 404,
          phase: "target-body" as const,
          elapsedMs: 20,
          deadlineMs: 2000,
        },
      }),
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://example.test/fixture-verification",
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      if (directConfirmed) {
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            message: t("get.errors.target.browserVerification"),
            content: "",
          },
        });
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({
            failureStage: "target-verification",
            failureKind: "browser-verification",
            phases: expect.arrayContaining([
              expect.objectContaining({ mode: "browser", deadlineFired: true }),
            ]),
          }),
        );
      } else {
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: { statusCode: 502 },
        });
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({ failureStage: "proxy-result" }),
        );
      }
    } finally {
      scrape.mockRestore();
      error.mockRestore();
    }
  },
);

it("reports an empty direct 200 as an origin response and retains the error", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
  const service = FetchUrlContentRepository.getFetchUrlService();
  const fetchUrl = service.fetchUrl.bind(service);
  const fixture = Object.assign(
    async (input: RequestInfo | URL) =>
      String(input).endsWith("/robots.txt")
        ? new Response(null, { status: 404 })
        : new Response(null, { headers: { "content-type": "text/html" } }),
    { preconnect: fetch.preconnect },
  );
  const list = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockResolvedValue([]);
  const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
    fetchUrl(url, fixture),
  );
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  try {
    expect(
      await FetchUrlContentRepository.fetchUrl(
        `https://example.test/${crypto.randomUUID()}`,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      ),
    ).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: {
        message: t("get.errors.target.emptyBody"),
        content: "",
        statusCode: 200,
      },
    });
    expect(error).toHaveBeenCalledWith(
      "Fetch URL error",
      expect.objectContaining({ failureKind: "empty", targetStatusCode: 200 }),
    );
  } finally {
    scrape.mockRestore();
    list.mockRestore();
  }
});

it("returns CSS without interpreting stylesheet strings as HTML", async () => {
  coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
  const css = 'div::before { content: "<label>  A </label>"; }';
  const url = `https://example.test/${crypto.randomUUID()}.css`;
  const fixture = Object.assign(
    async (input: RequestInfo | URL) =>
      String(input).endsWith("/robots.txt")
        ? new Response(null, { status: 404 })
        : new Response(css, {
            headers: { "content-type": "text/css; charset=utf-8" },
          }),
    { preconnect: fetch.preconnect },
  );
  expect(
    await FetchUrlContentRepository.getFetchUrlService().fetchUrl(url, fixture),
  ).toMatchObject({
    ok: true,
    data: { content: css, statusCode: 200 },
    directLane: { outcome: "recovered", contentType: "text/css" },
  });
});

it.each([
  { mode: VibeMode.AGENT, host: "example.test", reset: false },
  { mode: VibeMode.CLOUD, host: "raw.githubusercontent.com", reset: false },
  { mode: VibeMode.AGENT, host: "example.test", reset: true },
])(
  "counts no supplier recovery when the direct lane was planned ($mode, reset $reset)",
  async ({ mode, host, reset }) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://${host}/fixture/${crypto.randomUUID()}`;
    const calls: string[] = [];
    const fixture = Object.assign(
      async (input: RequestInfo | URL) => {
        const target = String(input);
        calls.push(target);
        if (target === url && reset && calls.length === 2) {
          return Promise.reject(
            Object.assign(new Error("Fixture reset"), { code: "ECONNRESET" }),
          );
        }
        return target.endsWith("/robots.txt")
          ? new Response(null, { status: 404 })
          : new Response("Fixture page", {
              headers: { "content-type": "text/plain" },
            });
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
      () => Promise.reject(new Error("Fixture cache disabled")),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      expect(
        await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        ),
      ).toMatchObject({
        success: true,
        data: { statusCode: 200, content: "Fixture page" },
      });
      expect(calls).toEqual([
        `https://${host}/robots.txt`,
        url,
        ...(reset ? [url] : []),
      ]);
      if (reset) {
        expect(error).toHaveBeenCalledWith(
          "Fetch URL direct request reset before headers",
          expect.objectContaining({
            recovered: true,
            transportCode: "ECONNRESET",
          }),
        );
      } else {
        expect(error).not.toHaveBeenCalled();
      }
      expect(info).not.toHaveBeenCalledWith(
        OperationalOutcome.FETCH_DIRECT,
        expect.anything(),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
      upload.mockRestore();
      list.mockRestore();
      scrape.mockRestore();
    }
  },
);

it.each([404, 410])(
  "takes a static file host's %s as the answer without a render provider",
  async (status) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const url = `https://raw.githubusercontent.com/example/${crypto.randomUUID()}`;
    const calls: string[] = [];
    const fixture = Object.assign(
      async (input: RequestInfo | URL) => {
        calls.push(String(input));
        return new Response(null, {
          status: String(input) === url ? status : 404,
        });
      },
      { preconnect: fetch.preconnect },
    );
    try {
      expect(await service.fetchUrl(url, fixture)).toMatchObject({
        ok: false,
        failureStage: "target-status",
        targetStatusCode: status,
        solutionVerified: true,
        directLane: { outcome: "http-status", status },
      });
      expect(calls).toEqual([
        "https://raw.githubusercontent.com/robots.txt",
        url,
      ]);
    } finally {
      list.mockRestore();
    }
  },
);

it.each([
  "robots-disallowed",
  "robots-unavailable",
  "deadline",
  "transport-error",
] as const)(
  "keeps a direct-first robots %s out of the render providers",
  async (outcome) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const url = `https://raw.githubusercontent.com/example/${crypto.randomUUID()}`;
    const calls: string[] = [];
    const fixture = Object.assign(
      async (input: RequestInfo | URL) => {
        calls.push(String(input));
        if (outcome === "deadline") {
          return Promise.reject(
            new DOMException("Fixture deadline", "TimeoutError"),
          );
        }
        if (outcome === "transport-error") {
          return Promise.reject(
            Object.assign(new Error("Fixture reset"), { code: "ECONNRESET" }),
          );
        }
        if (outcome === "robots-unavailable") {
          return new Response(null, { status: 503 });
        }
        return new Response("User-agent: *\nDisallow: /example/");
      },
      { preconnect: fetch.preconnect },
    );
    try {
      expect(await service.fetchUrl(url, fixture)).toMatchObject({
        ok: false,
        failureStage: "direct-fetch",
        directOnlyReason: "robots-policy",
        directLane: { outcome },
      });
      expect(calls).toEqual(["https://raw.githubusercontent.com/robots.txt"]);
    } finally {
      list.mockRestore();
    }
  },
);

it.each([
  {
    mode: VibeMode.CLOUD,
    robotsStatus: 404,
    failureKind: "unsupported-content-type",
    messageKey: "get.errors.directUnsupportedContent" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: 200,
    failureKind: "robots-disallowed",
    messageKey: "get.errors.robotsDisallowed" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: 521,
    failureKind: "robots-unavailable",
    messageKey: "get.errors.robotsUnavailable" as const,
  },
  {
    mode: VibeMode.CLOUD,
    robotsStatus: 521,
    failureKind: "robots-unavailable",
    messageKey: "get.errors.robotsUnavailable" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: undefined,
    failureKind: "deadline",
    messageKey: "get.errors.robotsUnavailable" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: 404,
    failureKind: "unsupported-content-type",
    contentLength: DIRECT_FILE_MAX_BYTES,
    messageKey: "get.errors.directUnsupportedContent" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: 404,
    failureKind: "unsupported-content-type",
    contentLength: DIRECT_FILE_MAX_BYTES + 1,
    messageKey: "get.errors.saveTo.tooLarge" as const,
  },
  {
    mode: VibeMode.AGENT,
    robotsStatus: 404,
    failureKind: "unsupported-content-type",
    messageKey: "get.errors.directUnsupportedContent" as const,
  },
])(
  "explains $failureKind from direct fetch in $mode mode",
  async ({ mode, robotsStatus, failureKind, contentLength, messageKey }) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
    const directFirst =
      mode === VibeMode.CLOUD && failureKind === "unsupported-content-type";
    if (!directFirst) {
      agentEnv.SCRAPPEY_API_KEY = undefined;
    }
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const calls: string[] = [];
    const origin = directFirst
      ? "https://raw.githubusercontent.com"
      : "https://example.test";
    const url = `${origin}/${crypto.randomUUID()}`;
    const fixture = Object.assign(
      async (input: RequestInfo | URL) => {
        calls.push(String(input));
        if (String(input).endsWith("/robots.txt")) {
          if (robotsStatus === undefined) {
            return Promise.reject(
              new DOMException("Fixture deadline", "TimeoutError"),
            );
          }
          return new Response("User-agent: *\nDisallow: /", {
            headers: { "content-type": "text/plain" },
            status: robotsStatus,
          });
        }
        return new Response(null, {
          headers: {
            "content-type": "application/zip",
            ...(contentLength === undefined
              ? {}
              : { "content-length": String(contentLength) }),
          },
        });
      },
      { preconnect: fetch.preconnect },
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
      fetchUrl(url, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          message:
            messageKey === "get.errors.saveTo.tooLarge"
              ? t(messageKey, { limit: 50 })
              : t(messageKey),
          content: "",
          fetchedUrl: url,
        },
      });
      expect(calls).toEqual(
        robotsStatus !== 404
          ? [`${origin}/robots.txt`]
          : [`${origin}/robots.txt`, url],
      );
      const receipt = expect.objectContaining({
        provider: "direct",
        directOnlyReason: directFirst
          ? "unsupported-content-type"
          : mode === VibeMode.AGENT
            ? "instance-mode"
            : "no-render-provider",
        directLane: expect.objectContaining({
          ...(robotsStatus === undefined
            ? { phase: "robots-request", robotsHeadersReceived: 0 }
            : { robotsStatus }),
          ...(contentLength === undefined
            ? {}
            : { bodyDeclaredBytes: contentLength }),
        }),
        failureKind,
        attemptCount: 0,
      });
      if (failureKind === "robots-disallowed") {
        expect(error).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.FETCH_ROBOTS_DISALLOWED,
          receipt,
        );
      } else if (failureKind === "robots-unavailable") {
        // A robots.txt 5xx is a full disallow for every lane (RFC 9309).
        expect(error).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({
            provider: "direct",
            failureKind: "robots-server-error",
            directLane: expect.objectContaining({
              robotsStatus,
              robotsUnavailableReason: "server-error",
            }),
          }),
        );
      } else {
        expect(error).toHaveBeenCalledWith("Fetch URL error", receipt);
        const [, failure] = error.mock.calls[0] ?? [];
        if (failureKind === "unsupported-content-type" && failure) {
          expect(takeOccurrenceEvidence([failure]).evidence).toMatchObject({
            directOutcome: "unsupported-content-type",
            directStatus: 200,
            ...(contentLength === undefined
              ? {}
              : { directBodyDeclaredBytes: contentLength }),
          });
        }
      }
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

it.each([
  { contentType: "image/png", bytes: 912_720, tool: DESCRIBE_IMAGE_ALIAS },
  { contentType: "audio/mpeg", bytes: 912_720, tool: DESCRIBE_AUDIO_ALIAS },
  {
    contentType: "video/mp4, application/octet-stream",
    bytes: 912_720,
    tool: DESCRIBE_VIDEO_ALIAS,
  },
  {
    contentType: "video/mp4",
    bytes: DIRECT_FILE_MAX_BYTES + 1,
    tool: undefined,
  },
])(
  "answers a $contentType address of $bytes bytes with the tool that opens it: $tool (prod ne2TAHr18AiNBT_b)",
  async ({ contentType, bytes, tool }) => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Direct fetch could not read the page",
      failureStage: "direct-fetch",
      directOnlyReason: "unsupported-content-type",
      directLane: {
        outcome: "unsupported-content-type",
        phase: "target-body",
        status: 200,
        contentType,
        bodyDeclaredBytes: bytes,
        elapsedMs: 709,
        deadlineMs: 10_000,
      },
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://media.example/file",
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result.success && result.data.message).toBe(
        tool
          ? t("get.success.mediaFile", {
              mimeType: contentType.split(",")[0] ?? "",
              tool,
            })
          : t("get.errors.mediaTooLarge", {
              mimeType: contentType,
              size: Math.ceil(bytes / (1024 * 1024)),
              limit: 50,
            }),
      );
      expect(result.success && result.isErrorResponse === true).toBe(!tool);
      // A size limit answered with its reason is no failure of ours.
      expect(error).not.toHaveBeenCalled();
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
    }
  },
);

it.each([
  {
    name: "both lanes ran out of time",
    browser: { failureStage: "proxy-headers" as const, deadlineFired: true },
    request: { failureStage: "proxy-headers" as const, deadlineFired: true },
    refusal: true,
  },
  {
    name: "the request lane got a supplier error",
    browser: { failureStage: "proxy-headers" as const, deadlineFired: true },
    request: {
      failureStage: "proxy-status" as const,
      deadlineFired: false,
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0031",
    },
    refusal: false,
  },
])(
  "a robots.txt 5xx after scraper lanes ran: site outage when $name (prod yM6fG744NllD3z5M)",
  async ({ browser, request, refusal }) => {
    const toolCallId = `call-${crypto.randomUUID()}`;
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const attempt = {
      ok: false,
      startedAt: "2026-12-19T10:07:21.679Z",
      elapsedMs: 50_001,
      deadlineMs: 50_000,
      error: "Scrappey request timed out",
    };
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Scrappey request timed out",
      failureStage: request.failureStage,
      isTimeout: true,
      scraperAttempts: [
        { ...attempt, mode: "browser", ...browser },
        { ...attempt, mode: "request", ...request },
      ],
      directLane: {
        outcome: "robots-unavailable",
        phase: "robots-body",
        robotsStatus: 522,
        robotsUnavailableReason: "server-error",
        elapsedMs: 19_399,
        deadlineMs: 25_000,
      },
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://origin-down.example/page",
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
      if (refusal) {
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: { message: t("get.errors.robotsUnavailable") },
        });
        expect(error).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({ failureKind: "robots-server-error" }),
        );
        expect(lanes).toMatchObject({
          winningLane: undefined,
          directLaneMs: 19_399,
          otherLane: { mode: "request", elapsedMs: attempt.elapsedMs },
        });
      } else {
        // A supplier error is ours: the error row stays.
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.anything(),
        );
      }
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

it.each([
  { mode: VibeMode.AGENT, directOnlyReason: "instance-mode" as const },
  // Hosted: the DNS check before any paid lane (prod mW-EEw416SCSk-3U).
  { mode: VibeMode.CLOUD, directOnlyReason: undefined },
])(
  "answers an NXDOMAIN direct fetch host as the site's refusal, not a fetch error ($mode)",
  async ({ mode, directOnlyReason }) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = mode;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Direct fetch could not read the page",
      failureStage: "direct-fetch",
      directOnlyReason,
      directLane: {
        outcome: "ssrf-refused",
        refusal: UNKNOWN_HOST_REFUSAL,
        elapsedMs: 5,
        deadlineMs: 25_000,
      },
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const url = "https://missing.example/page";
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          message: t("get.errors.target.network.dns"),
          content: "",
          fetchedUrl: url,
        },
      });
      // ENOTFOUND is the authoritative "no such name"; resolver faults
      // (temporary, error) keep their own outcomes and the error row.
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[Fetch URL] Site returned a refusal",
        expect.objectContaining({
          provider: "direct",
          failureStage: "target-network",
          failureKind: "dns",
          attemptCount: 0,
        }),
      );
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

it.each([
  {
    name: "both scraper lanes got no answer either",
    request: { failureStage: "proxy-headers" as const, deadlineFired: true },
    refusal: true,
  },
  {
    name: "the site reset our robots.txt connection and both scraper lanes got no answer (prod yM6fG744 15:08)",
    request: { failureStage: "proxy-headers" as const, deadlineFired: true },
    refusal: true,
    reset: true,
  },
  {
    name: "the request lane got a supplier error",
    request: {
      failureStage: "proxy-status" as const,
      deadlineFired: false,
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0031",
    },
    refusal: false,
  },
])(
  "a robots.txt silent to our lane after scraper lanes ran: site unreachable when $name (prod yM6fG744NllD3z5M libgen 12:36)",
  async ({ request, refusal, reset }) => {
    const toolCallId = `call-${crypto.randomUUID()}`;
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.CLOUD;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const attempt = {
      ok: false,
      startedAt: "2026-12-19T12:36:07.228Z",
      elapsedMs: 50_000,
      deadlineMs: 50_000,
      error: "Scrappey request timed out",
    };
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Scrappey request timed out",
      failureStage: request.failureStage,
      isTimeout: true,
      scraperAttempts: [
        {
          ...attempt,
          mode: "browser",
          failureStage: "proxy-headers",
          deadlineFired: true,
        },
        { ...attempt, mode: "request", elapsedMs: 25_002, ...request },
      ],
      directLane: {
        outcome: reset ? "transport-error" : "deadline",
        ...(reset && {
          transportError: { name: "TypeError", code: "ECONNRESET" },
        }),
        phase: "robots-request",
        elapsedMs: 25_001,
        deadlineMs: 25_000,
        robotsRequestsStarted: 1,
        robotsHeadersReceived: 0,
        robotsUrlChecks: {
          started: 1,
          completed: 1,
          lastDnsOutcome: "resolved",
        },
        peerDirectHeadersDuringRobots: 0,
      },
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        "https://unreachable.example/book",
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
      if (refusal) {
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            message: t(
              reset
                ? "get.errors.robotsConnectionReset"
                : "get.errors.target.network.timeout",
            ),
          },
        });
        if (reset) {
          expect(error).toHaveBeenCalledTimes(1);
          expect(error).toHaveBeenCalledWith(
            "Fetch URL error",
            expect.objectContaining({
              failureStage: "direct-fetch",
              failureKind: "robots-connection-reset",
              directLane: expect.objectContaining({ robotsHeadersReceived: 0 }),
            }),
          );
          expect(info).not.toHaveBeenCalledWith(
            "[Fetch URL] Site returned a refusal",
            expect.anything(),
          );
        } else {
          expect(error).not.toHaveBeenCalled();
          expect(info).toHaveBeenCalledWith(
            "[Fetch URL] Site returned a refusal",
            expect.objectContaining({
              failureStage: "target-network",
              failureKind: "robots-no-response",
            }),
          );
        }
        expect(lanes).toMatchObject({
          winningLane: undefined,
          directLaneMs: 25_001,
          otherLane: { mode: "request", elapsedMs: 25_002 },
        });
      } else {
        // A supplier error is ours: the error row stays.
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.anything(),
        );
      }
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

it.each([
  { peers: 3, refusal: true },
  { peers: 0, refusal: false },
])(
  "answers a robots.txt silent while other sites answered as the site's refusal (peers $peers)",
  async ({ peers, refusal }) => {
    coreEnv.NEXT_PUBLIC_VIBE_MODE = VibeMode.AGENT;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
      ok: false,
      error: "Direct fetch could not read the page",
      failureStage: "direct-fetch",
      isTimeout: true,
      directOnlyReason: "instance-mode",
      directLane: {
        outcome: "deadline",
        phase: "robots-request",
        elapsedMs: 25_000,
        deadlineMs: 25_000,
        robotsRequestsStarted: 1,
        robotsHeadersReceived: 0,
        robotsUrlChecks: {
          started: 1,
          completed: 1,
          lastDnsOutcome: "resolved",
        },
        peerDirectHeadersDuringRobots: peers,
      },
    });
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const url = "https://silent.example/page";
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      if (refusal) {
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            message: t("get.errors.target.network.timeout"),
            content: "",
            fetchedUrl: url,
          },
        });
        expect(error).not.toHaveBeenCalled();
        expect(info).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({
            provider: "direct",
            failureStage: "target-network",
            failureKind: "robots-no-response",
          }),
        );
      } else {
        // Nothing else answered meanwhile: our own network may be the cause.
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({ provider: "direct" }),
        );
      }
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
    }
  },
);

const rawDownloadCases: {
  primaryStatus: number;
  modes: ScrapeAttempt["mode"][];
}[] = [
  { primaryStatus: 200, modes: ["request"] },
  { primaryStatus: 500, modes: ["request", "browser"] },
  { primaryStatus: 429, modes: ["request"] },
];

it("records the phases of a successful AI scrape with no persisted tool message", async () => {
  const priorKey = agentEnv.SCRAPPEY_API_KEY;
  agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
  const service = FetchUrlContentRepository.getFetchUrlService();
  const fetchUrl = service.fetchUrl.bind(service);
  const target = `https://example.test/${crypto.randomUUID()}?private=fixture`;
  const fixture = proxyResponse(() =>
    Response.json(
      {
        data: "success",
        timeElapsed: 19_932,
        session: "private-fixture-session",
        solution: {
          currentUrl: target,
          response: "<main><p>Fixture page</p></main>",
          verified: true,
          statusCode: 200,
        },
      },
      { headers: { "x-request-id": "fixture-supplier-request" } },
    ),
  );
  const cache = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockResolvedValue([]);
  const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
    fetchUrl(url, fixture),
  );
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const context = rootlessToolExecutionContext();
  context.aiMessageId = crypto.randomUUID();
  const { t } = scopedTranslation.scopedT("en-US");
  try {
    expect(
      await FetchUrlContentRepository.fetchUrl(
        target,
        undefined,
        logger,
        t,
        context,
      ),
    ).toMatchObject({
      success: true,
      data: { statusCode: 200, content: "Fixture page" },
    });
    expect(info).toHaveBeenCalledWith(
      "[Fetch URL] AI tool returned page content",
      expect.objectContaining({
        requestedUrlTag: expect.stringMatching(/^[0-9a-f]{16}$/),
        scrapeCallerContext: expect.objectContaining({
          hasAssistantTurn: true,
          hasToolMessage: false,
        }),
        cacheLookup: expect.objectContaining({ outcome: "miss" }),
        elapsedMs: expect.any(Number),
        htmlConversionMs: expect.any(Number),
        selectionMs: expect.any(Number),
        scraperAttempts: [
          expect.objectContaining({
            mode: "browser",
            elapsedMs: expect.any(Number),
            supplierElapsedMs: 19_932,
          }),
        ],
        returnedContentChars: 12,
      }),
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain(target);
    expect(JSON.stringify(info.mock.calls)).not.toContain(
      "private-fixture-session",
    );
    expect(JSON.stringify(info.mock.calls)).not.toContain("Fixture page");
  } finally {
    info.mockRestore();
    scrape.mockRestore();
    cache.mockRestore();
    agentEnv.SCRAPPEY_API_KEY = priorKey;
  }
});

describe("Scrappey proxy failures", () => {
  const accessFixtures: Array<{
    body: string;
    headers: Record<string, string>;
    bodyKind: string;
    reportedReason: string | null;
    serverVendor: string | null;
    hasCfRay: boolean;
    contentTypeKind: string | null;
  }> = [
    {
      body: "Invalid API key: private-fixture",
      headers: { "content-type": "text/plain" },
      bodyKind: "text",
      reportedReason: "credential",
      serverVendor: null,
      hasCfRay: false,
      contentTypeKind: "text",
    },
    {
      body: "Insufficient credits: private-fixture",
      headers: { "content-type": "text/plain" },
      bodyKind: "text",
      reportedReason: "credits",
      serverVendor: null,
      hasCfRay: false,
      contentTypeKind: "text",
    },
    {
      body: "Domain is blocked by policy: private-fixture",
      headers: { "content-type": "text/plain", server: "cloudflare" },
      bodyKind: "text",
      reportedReason: "domain-blocked",
      serverVendor: "cloudflare",
      hasCfRay: false,
      contentTypeKind: "text",
    },
    {
      body: "error code: 1010 private-fixture",
      headers: {
        "content-type": "text/plain",
        server: "cloudflare",
        "cf-ray": "999999999999-FRA",
      },
      bodyKind: "text",
      reportedReason: "waf-or-edge",
      serverVendor: "cloudflare",
      hasCfRay: true,
      contentTypeKind: "text",
    },
    {
      body: "<html>private-fixture</html>",
      headers: { "content-type": "text/html" },
      bodyKind: "markup",
      reportedReason: null,
      serverVendor: null,
      hasCfRay: false,
      contentTypeKind: "html",
    },
  ];
  it.each(accessFixtures)(
    "retains bounded access evidence from a Scrappey 403 $bodyKind response ($reportedReason)",
    async (fixture) => {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const list = spyOn(
        getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      let scrappeyAttempts = 0;
      const upstream: typeof fetch = Object.assign(
        async (input: RequestInfo | URL) => {
          const target = String(input);
          if (target.startsWith("https://publisher.scrappey.com/")) {
            scrappeyAttempts += 1;
            return new Response(fixture.body, {
              status: 403,
              headers: {
                ...fixture.headers,
                "x-request-id": "fixture-supplier-request",
              },
            });
          }
          return new Response("User-agent: *\nDisallow: /\n", {
            headers: { "content-type": "text/plain" },
          });
        },
        { preconnect: fetch.preconnect },
      );
      try {
        const result = await service.fetchUrl(
          `https://example.test/${crypto.randomUUID()}`,
          upstream,
        );
        expect(result).toMatchObject({
          ok: false,
          failureStage: "proxy-status",
          upstreamStatus: 403,
          isCallerError: false,
          directLane: expect.objectContaining({ outcome: "robots-disallowed" }),
          scraperAttempts: [
            expect.objectContaining({
              // Scrappey asked for its own words; markup is dropped.
              supplierErrorBody: fixture.body.replace(/<[^>]*>/g, ""),
              providerStepEvidence: expect.objectContaining({
                supplierRequestId: "fixture-supplier-request",
                supplierAccessRefusal: {
                  bodyKind: fixture.bodyKind,
                  reportedReason: fixture.reportedReason,
                  serverVendor: fixture.serverVendor,
                  hasCfRay: fixture.hasCfRay,
                  contentTypeKind: fixture.contentTypeKind,
                },
              }),
            }),
          ],
        });
        expect(scrappeyAttempts).toBe(1);

      } finally {
        service.clearScrappeyAccountHold();
        list.mockRestore();
      }
    },
  );

  it("recovers via the direct lane when Scrappey returns a supplier HTTP 403 and holds Scrappey probes for the hold window", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    service.clearScrappeyAccountHold();
    const fetchUrl = service.fetchUrl.bind(service);
    const origin = `https://direct-403-${crypto.randomUUID()}.test`;
    const url = `${origin}/article`;
    const url2 = `${origin}/second-article`;
    const blockedOrigin = `https://direct-403-blocked-${crypto.randomUUID()}.test`;
    const blockedUrl = `${blockedOrigin}/private`;
    const calls: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (input: RequestInfo | URL) => {
        const target = String(input);
        if (target.startsWith("https://publisher.scrappey.com/")) {
          calls.push("scrappey");
          return new Response(
            "You do not have enough balance to process this request on your Scrappey account.",
            { status: 403, headers: { "content-type": "text/html" } },
          );
        }
        if (target === `${origin}/robots.txt`) {
          calls.push("robots");
          return new Response("User-agent: *\nAllow: /\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        if (target === `${blockedOrigin}/robots.txt`) {
          calls.push("robots-blocked");
          return new Response("User-agent: *\nDisallow: /\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        calls.push("direct");
        return new Response(
          "<main><p>Recovered directly after supplier 403</p></main>",
          {
            headers: { "content-type": "text/html; charset=utf-8" },
          },
        );
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
      () => Promise.reject(new Error("Fixture cache disabled")),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const context = rootlessToolExecutionContext();
    context.callerToolCallId = "direct-recovery-403";
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        context,
      );
      expect(result).toMatchObject({
        success: true,
        data: {
          statusCode: 200,
          content: "Recovered directly after supplier 403",
        },
      });
      expect(calls).toEqual(["scrappey", "robots", "direct"]);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          provider: "scrappey",
          recovered: true,
          recoveredBy: "direct",
          failureStage: "proxy-status",
          upstreamStatus: 403,
        }),
      );
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_DIRECT,
        expect.objectContaining({
          directLane: expect.objectContaining({
            outcome: "recovered",
            status: 200,
          }),
        }),
      );

      // Second fetch during the hold window goes straight to fetchDirect
      // without hammering Scrappey or emitting a duplicate Fetch URL error,
      // and still records directLaneMs for turn-timing attribution.
      context.callerToolCallId = "direct-hold-recovery";
      const second = await FetchUrlContentRepository.fetchUrl(
        url2,
        undefined,
        logger,
        t,
        context,
      );
      expect(second).toMatchObject({
        success: true,
        data: {
          statusCode: 200,
          content: "Recovered directly after supplier 403",
        },
      });
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "direct-hold-recovery" })).toMatchObject({
        winningLane: "direct",
        fetchMs: expect.any(Number),
        directLaneMs: expect.any(Number),
      });
      expect(calls).toEqual([
        "scrappey",
        "robots",
        "direct",
        "robots",
        "direct",
      ]);
      expect(error).toHaveBeenCalledTimes(1);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_DIRECT,
        expect.objectContaining({
          scrappeyAccountHold: expect.objectContaining({ status: 403 }),
        }),
      );

      // When direct fetch cannot recover (e.g. robots-disallowed), the failure
      // still surfaces honestly with directLane + scrappeyAccountHold evidence,
      // and records directLaneMs so TurnTiming does not misblame local work.
      context.callerToolCallId = "direct-hold-failure";
      const blocked = await FetchUrlContentRepository.fetchUrl(
        blockedUrl,
        undefined,
        logger,
        t,
        context,
      );
      expect(blocked).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { message: t("get.errors.robotsDisallowed") },
      });
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "direct-hold-failure" })).toMatchObject({
        winningLane: undefined,
        fetchMs: expect.any(Number),
        directLaneMs: expect.any(Number),
      });
      expect(error).toHaveBeenCalledTimes(1);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_ROBOTS_DISALLOWED,
        expect.objectContaining({
          directLane: expect.objectContaining({ outcome: "robots-disallowed" }),
          scrappeyAccountHold: expect.objectContaining({ status: 403 }),
        }),
      );
    } finally {
      service.clearScrappeyAccountHold();
      error.mockRestore();
      info.mockRestore();
      list.mockRestore();
      upload.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it.each([
    { statusCode: 401, proxyStatus: 200, failureStage: "proxy-result" },
    { statusCode: 403, proxyStatus: 200, failureStage: "proxy-result" },
    { statusCode: 404, proxyStatus: 500, failureStage: "proxy-status" },
  ])(
    "reuses the verified exact-URL $statusCode lane after browser proxy authentication fails",
    async ({ statusCode, proxyStatus, failureStage }) => {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const list = spyOn(
        getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const url = `https://example.test/${crypto.randomUUID()}?view=full`;
      let attempts = 0;
      const fixture = proxyResponse(() => {
        attempts++;
        return attempts === 1
          ? Response.json(
              {
                data: proxyStatus === 200 ? "success" : "error",
                error: proxyStatus === 200 ? undefined : "CODE-0050",
                solution: {
                  currentUrl: url,
                  response: "<p>Proxy authentication required</p>",
                  verified: proxyStatus === 200,
                  statusCode: 407,
                },
              },
              { status: proxyStatus },
            )
          : Response.json({
              data: "success",
              solution: {
                currentUrl: url,
                response: "<p>The target refused the request</p>",
                statusCode,
                verified: true,
              },
            });
      });
      try {
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: false,
          targetStatusCode: statusCode,
          requestModePreference: { prior: "absent", saved: true },
          scraperAttempts: [
            { mode: "browser", failureStage, targetStatusCode: 407 },
            { mode: "request", targetStatusCode: statusCode },
          ],
        });
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: false,
          targetStatusCode: statusCode,
          requestModePreference: { prior: "active", saved: false },
          scraperAttempts: [{ mode: "request", targetStatusCode: statusCode }],
        });
        expect(attempts).toBe(3);
      } finally {
        list.mockRestore();
      }
    },
  );

  it.each([
    { statusCode: 401, destination: "same-url", save: true },
    { statusCode: 401, destination: "different-path", save: false },
    { statusCode: 403, destination: "same-url", save: true },
    { statusCode: 403, destination: "different-path", save: false },
    { statusCode: 404, destination: "same-url", save: true },
    { statusCode: 404, destination: "different-path", save: true },
    { statusCode: 404, destination: "different-path-with-query", save: false },
    { statusCode: 404, destination: "different-query", save: false },
    { statusCode: 404, destination: "different-origin", save: false },
    { statusCode: 429, destination: "same-url", save: true },
    { statusCode: 429, destination: "different-path", save: false },
  ])(
    "saves request mode ($save) after a browser timeout and HTTP $statusCode at $destination",
    async ({ statusCode, destination, save }) => {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const list = spyOn(
        getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const deadline = new DOMException("Fixture deadline", "TimeoutError");
      const timeout = spyOn(AbortSignal, "timeout").mockImplementationOnce(() =>
        AbortSignal.abort(deadline),
      );
      const path = crypto.randomUUID();
      const base = `https://example.test/${path}`;
      const hasQuery =
        destination === "different-path-with-query" ||
        destination === "different-query";
      const url = hasQuery ? `${base}?view=full` : base;
      const destinations = {
        "same-url": url,
        "different-path": "https://example.test/not-found",
        "different-path-with-query": "https://example.test/not-found?view=full",
        "different-query": `${base}?view=summary`,
        "different-origin": `https://other.example.test/${path}`,
      };
      const modes: ScrapeAttempt["mode"][] = [];
      const fixture = Object.assign(
        async (
          ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
        ): Promise<Response> => {
          modes.push(
            typeof init?.body === "string" &&
              init.body.includes('"requestType"')
              ? "request"
              : "browser",
          );
          if (init?.signal?.aborted) {
            return Promise.reject(deadline);
          }
          return Response.json({
            data: "success",
            solution: {
              currentUrl: destinations[destination],
              response: "<p>The target refused the request</p>",
              statusCode,
              verified: true,
            },
          });
        },
        { preconnect: fetch.preconnect },
      );
      try {
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: false,
          targetStatusCode: statusCode,
          requestModePreference: { prior: "absent", saved: save },
        });
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: false,
          targetStatusCode: statusCode,
          requestModePreference: {
            prior: save ? "active" : "absent",
            saved: false,
          },
        });
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: false,
          targetStatusCode: statusCode,
        });
        const expectedModes: ScrapeAttempt["mode"][] = save
          ? ["browser", "request", "request", "request"]
          : ["browser", "request", "browser", "browser"];
        expect(modes).toEqual(expectedModes);
      } finally {
        timeout.mockRestore();
        list.mockRestore();
      }
    },
  );

  it("answers a verified 200 with an empty body as the site's empty response (prod QcokMklCh9bXmSHW)", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://example.test/${crypto.randomUUID()}/json?poll=1`;
    const fixture: typeof fetch = Object.assign(
      async () =>
        Response.json({
          data: "success",
          solution: {
            currentUrl: url,
            statusCode: 200,
            verified: true,
            response: "",
          },
        }),
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((input) =>
      fetchUrl(input, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          statusCode: 200,
          content: "",
          message: t("get.errors.target.emptyBody"),
        },
      });
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_NO_CONTENT,
        expect.objectContaining({
          phases: expect.arrayContaining([
            expect.objectContaining({ failureStage: "target-no-content" }),
          ]),
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("returns an unbilled 204 and reuses the request route that verified it", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://example.test/${crypto.randomUUID()}`;
    const modes: ScrapeAttempt["mode"][] = [];
    const fixture: typeof fetch = Object.assign(
      async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const requestMode =
          typeof init?.body === "string" && init.body.includes('"requestType"');
        modes.push(requestMode ? "request" : "browser");
        return requestMode
          ? Response.json({
              data: "success",
              solution: { currentUrl: url, statusCode: 204, verified: true },
            })
          : Response.json(
              {
                data: "error",
                error: "CODE-0021",
                solution: { statusCode: 204, verified: false },
              },
              { status: 500 },
            );
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((input) =>
      fetchUrl(input, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      for (let call = 0; call < 3; call++) {
        const result = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            fetchedUrl: url,
            statusCode: 204,
            content: "",
            message: expect.stringContaining("returned no content"),
          },
        });
      }
      expect(modes).toEqual(["browser", "request", "request", "request"]);
      const outcomes = info.mock.calls.map(([message]) => message);
      expect(
        outcomes.filter((name) => name === OperationalOutcome.FETCH_PAGE_NONE),
      ).toHaveLength(3);
      expect(
        outcomes.filter((name) => name !== OperationalOutcome.FETCH_PAGE_NONE),
      ).toHaveLength(3);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_NO_CONTENT,
        expect.objectContaining({
          phases: [
            expect.objectContaining({ failureStage: "target-no-content" }),
          ],
        }),
      );
      // The browser lane reported the same 204 that request mode verified
      // (prod cdwnc1): the site's own answer, not a supplier fault. The
      // outcome row keeps the browser phase.
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_NO_CONTENT,
        expect.objectContaining({
          phases: [
            expect.objectContaining({
              mode: "browser",
              proxyErrorCode: "CODE-0021",
              targetStatusCode: 204,
            }),
            expect.objectContaining({ failureStage: "target-no-content" }),
          ],
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it.each(rawDownloadCases)(
    "starts raw GitHub downloads in request mode after HTTP $primaryStatus",
    async ({ primaryStatus, modes }) => {
      const requests: ScrapeAttempt["mode"][] = [];
      const fixture = Object.assign(
        async (
          ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
        ): Promise<Response> => {
          requests.push(
            typeof init?.body === "string" &&
              init.body.includes('"requestType"')
              ? "request"
              : "browser",
          );
          const status = requests.length === 1 ? primaryStatus : 200;
          return Response.json(
            status === 200
              ? {
                  solution: {
                    response: "<pre>Saved raw file</pre>",
                    statusCode: 200,
                    verified: true,
                  },
                }
              : { data: "error", solution: { verified: false } },
            { status },
          );
        },
        { preconnect: fetch.preconnect },
      );

      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          "https://raw.githubusercontent.com/example/project/main/readme.md",
          fixture,
        );
      expect(requests).toEqual(modes);
      expect(result.ok).toBe(primaryStatus !== 429);
      expect(result.scraperAttempts?.map(({ mode }) => mode) ?? []).toEqual(
        modes,
      );
    },
  );

  it("decodes a large successful proxy envelope off the request thread", async () => {
    const html = "<p>Saved page</p>".repeat(8_000);
    const service = FetchUrlContentRepository.getFetchUrlService();
    const result = await service.fetchRawHtml(
      "https://example.test",
      proxyResponse(() =>
        Response.json({
          data: "success",
          solution: {
            response: html,
            verified: true,
            statusCode: 200,
          },
        }),
      ),
    );
    expect(result).toMatchObject({
      ok: true,
      data: { html, statusCode: 200, currentUrl: "https://example.test" },
      scraperAttempts: [
        {
          mode: "browser",
          proxyBodyRead: "complete",
          decodeMode: "worker",
          decodeMs: expect.any(Number),
          decodeWorkerEvidence: {
            outcome: "complete",
            queueMs: expect.any(Number),
            workerMs: expect.any(Number),
          },
        },
      ],
    });
  });

  it.each([
    { failure: "header deadline", stage: "proxy-headers" },
    { failure: "body deadline", stage: "proxy-body" },
    { failure: "missing target status", stage: "proxy-body" },
    { failure: "proxy authentication", stage: "proxy-result" },
    { failure: "supplier CODE-0059", stage: "proxy-status" },
    { failure: "unverified CODE-0002", stage: "proxy-result" },
    { failure: "supplier CODE-0019", stage: "proxy-status" },
  ])(
    "tries request mode first for an exact URL after recovery from $failure",
    async ({ failure, stage }) => {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const storage = getStorageAdapter();
      const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
      const write = spyOn(storage, "uploadFile").mockImplementation(() =>
        Promise.reject(new Error("Fixture cache disabled")),
      );
      const deadline = new DOMException("Fixture deadline", "TimeoutError");
      const bodyDeadline = new AbortController();
      const timeout = spyOn(AbortSignal, "timeout");
      if (failure === "header deadline") {
        timeout.mockImplementationOnce(() => AbortSignal.abort(deadline));
      } else if (failure === "body deadline") {
        timeout.mockImplementationOnce(() => bodyDeadline.signal);
      }
      const expiresAfterMs = 5 * 60 * 1000 + 1;
      let now = Date.now();
      const clock = spyOn(Date, "now").mockImplementation(() => now);
      const url = `https://example.test/${crypto.randomUUID()}?view=full`;
      const modes: ScrapeAttempt["mode"][] = [];
      const fixture = Object.assign(
        async (
          ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
        ): Promise<Response> => {
          modes.push(
            typeof init?.body === "string" &&
              init.body.includes('"requestType"')
              ? "request"
              : "browser",
          );
          if (init?.signal?.aborted) {
            return Promise.reject(deadline);
          }
          if (modes.length === 1) {
            if (failure === "body deadline") {
              return new Response(
                new ReadableStream({
                  pull(controller): void {
                    bodyDeadline.abort(deadline);
                    controller.error(deadline);
                  },
                }),
              );
            }
            if (failure === "supplier CODE-0059") {
              return Response.json(
                {
                  data: "error",
                  error: "CODE-0059",
                  solution: { verified: false, statusCode: 407 },
                },
                { status: 500 },
              );
            }
            if (failure === "unverified CODE-0002") {
              return Response.json({
                data: "error",
                error: "CODE-0002",
                solution: { verified: false },
              });
            }
            if (failure === "supplier CODE-0019") {
              return Response.json(
                { data: "error", error: "CODE-0019" },
                { status: 500 },
              );
            }
            return Response.json({
              data: "success",
              solution: {
                currentUrl: url,
                response: "<p>Not a verified target page</p>",
                statusCode:
                  failure === "proxy authentication" ? 407 : undefined,
                verified: true,
              },
            });
          }
          if (modes.length === 4) {
            return Response.json({ data: "error" }, { status: 500 });
          }
          return Response.json({
            data: "success",
            solution: {
              currentUrl: url,
              response: "<p>Recovered fixture page</p>",
              statusCode: 200,
              verified: true,
            },
          });
        },
        { preconnect: fetch.preconnect },
      );
      try {
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: true,
          requestModePreference: { prior: "absent", saved: true },
          scraperAttempts: [
            { mode: "browser", failureStage: stage },
            { mode: "request", ok: true },
          ],
        });
        const cacheReadsAfterRecovery = list.mock.calls.length;
        expect(cacheReadsAfterRecovery).toBe(1);
        const cachePrefix = list.mock.calls[0]?.[1]?.fileIdPrefix;
        expect(cachePrefix).toMatch(/^[a-f0-9]{8}-[a-f0-9]{4}-$/);
        expect(write).toHaveBeenCalledWith(
          expect.any(Buffer),
          expect.objectContaining({ fileIdPrefix: cachePrefix }),
        );
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: true,
          cacheLookup: { outcome: "hit", source: "memory" },
          data: { content: "Recovered fixture page" },
        });
        expect(list).toHaveBeenCalledTimes(cacheReadsAfterRecovery);
        expect(
          await service.fetchUrl(
            url.replace("?view=full", "?view=summary"),
            fixture,
          ),
        ).toMatchObject({ ok: true, scraperAttempts: [{ mode: "browser" }] });
        now += expiresAfterMs;
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: true,
          requestModePreference: {
            prior: "active",
            saved: false,
            remainingMsAtStart: expect.any(Number),
            retiredBy: "preferred-request-failed",
          },
          scraperAttempts: [
            { mode: "request", upstreamStatus: 500 },
            { mode: "browser", ok: true },
          ],
        });
        now += expiresAfterMs;
        expect(await service.fetchUrl(url, fixture)).toMatchObject({
          ok: true,
          scraperAttempts: [{ mode: "browser" }],
        });
        expect(modes).toEqual([
          "browser",
          "request",
          "browser",
          "request",
          "browser",
          "browser",
        ]);
      } finally {
        clock.mockRestore();
        timeout.mockRestore();
        write.mockRestore();
        list.mockRestore();
      }
    },
  );

  it("preserves the fallback and diagnostics for malformed large JSON", async () => {
    let calls = 0;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const result = await service.fetchRawHtml(
      "https://example.test",
      proxyResponse(() =>
        ++calls === 1
          ? new Response(`{"solution":"${"x".repeat(80_000)}`)
          : Response.json({
              solution: { response: "<p>Recovered page</p>", statusCode: 200 },
            }),
      ),
    );
    expect(result).toMatchObject({
      ok: true,
      data: { html: "<p>Recovered page</p>" },
      scraperAttempts: [
        {
          mode: "browser",
          proxyBodyRead: "invalid-json",
          decodeMode: "worker",
        },
        { mode: "request", proxyBodyRead: "complete", decodeMode: "inline" },
      ],
    });
  });

  it("distinguishes missing and differently encoded target statuses", async () => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    let attempts = 0;
    const result = await service.fetchRawHtml(
      "https://example.test",
      proxyResponse(() =>
        Response.json({
          data: "success",
          solution: {
            response: "Saved fixture body",
            verified: true,
            statusCode: ++attempts === 1 ? undefined : "200",
          },
        }),
      ),
    );

    // The request lane could not report a verified status either, so the
    // verified browser page without a status is the answer (prod KJUjRJn0).
    // It is the browser lane's page, not a request-mode recovery.
    expect(result).toMatchObject({
      ok: true,
      statuslessPageMode: "browser",
      data: { html: "Saved fixture body", statusCode: 200 },
      scraperAttempts: [
        {
          mode: "browser",
          ok: false,
          invalidTargetStatusShape: "missing",
          solutionVerified: true,
        },
        {
          mode: "request",
          ok: false,
          invalidTargetStatusShape: "numeric-string",
        },
      ],
    });
    // The page never rides along in the attempt log rows.
    expect(JSON.stringify(result.scraperAttempts)).not.toContain(
      "Saved fixture body",
    );
  });

  it("keeps a verified statusless browser page only when the request lane cannot verify a status", async () => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    let attempts = 0;
    const result = await service.fetchRawHtml(
      "https://example.test/missing",
      proxyResponse(() =>
        Response.json({
          data: "success",
          solution: {
            response: "Site error page",
            verified: true,
            statusCode: ++attempts === 1 ? undefined : 404,
            currentUrl: "https://example.test/missing",
          },
        }),
      ),
    );

    // The request lane's verified 404 stands over the assumed 200 (raw HTML
    // callers get the site's error page with its real status).
    expect(result).toMatchObject({
      ok: true,
      data: { html: "Site error page", statusCode: 404 },
    });
  });

  it.each([
    { first: "Saved fixture body", delivered: true },
    {
      first: "<html><title>Just a moment...</title></html>",
      delivered: false,
    },
  ])(
    "judges a verified statusless page by its content when the other lane only met a challenge",
    async ({ first, delivered }) => {
      let attempts = 0;
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          `https://challenged-${crypto.randomUUID()}.test`,
          proxyResponse(() =>
            Response.json({
              data: "success",
              solution: {
                verified: true,
                ...(++attempts === 1
                  ? { response: first }
                  : {
                      response: "<html><title>Just a moment...</title></html>",
                      statusCode: 200,
                    }),
              },
            }),
          ),
        );
      expect(result.scraperAttempts?.at(-1)).toMatchObject({
        challengeMarker: "interstitial-title",
      });
      expect(result).toMatchObject(
        delivered
          ? { ok: true, statuslessPageMode: "browser", data: { html: first } }
          : { ok: false, failureStage: "proxy-result" },
      );
    },
  );

  it("retains the proxy HTTP status and reported target status", async () => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    const result = await service.fetchRawHtml(
      "https://example.test",
      proxyResponse(() =>
        Response.json(
          { status: "success", solution: { statusCode: 407, verified: false } },
          { status: 500 },
        ),
      ),
    );

    expect(result).toMatchObject({
      ok: false,
      upstreamStatus: 500,
      targetStatusCode: 407,
      solutionVerified: false,
      proxyBodyRead: "complete",
      failureStage: "proxy-status",
    });
  });

  it("keeps the failed stage evidence when the next mode succeeds", async () => {
    let calls = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(() =>
          ++calls === 1
            ? Response.json(
                { solution: { statusCode: 407, verified: false } },
                { status: 500 },
              )
            : Response.json({
                solution: {
                  statusCode: 200,
                  response: "fixture",
                  currentUrl: "https://example.test",
                },
              }),
        ),
      );
    expect(result.ok).toBe(true);
    expect(result.scraperAttempts?.[0]).toMatchObject({
      mode: "browser",
      targetStatusCode: 407,
      solutionVerified: false,
      proxyBodyRead: "complete",
      headersMs: expect.any(Number),
      bodyMs: expect.any(Number),
    });
  });

  it("recovers a missing target response once in plain-request mode", async () => {
    const bodies: string[] = [];
    const signals: Array<AbortSignal | null | undefined> = [];
    const fetchImpl = Object.assign(
      async (
        ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
      ): Promise<Response> => {
        bodies.push(typeof init?.body === "string" ? init.body : "");
        signals.push(init?.signal);
        return bodies.length === 1
          ? Response.json(
              {
                solution: { verified: false, ipInfo: { city: "fixture-city" } },
              },
              { status: 500 },
            )
          : Response.json({
              solution: {
                statusCode: 200,
                currentUrl: "https://example.test",
                response: "fixture page",
              },
              timeElapsed: 11,
            });
      },
      { preconnect: fetch.preconnect },
    );
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        fetchImpl,
      );
    expect(result).toMatchObject({ ok: true, data: { html: "fixture page" } });
    expect(bodies).toHaveLength(2);
    expect(bodies[0]).not.toContain("requestType");
    expect(bodies[1]).toContain('"requestType":"request"');
    // Each mode runs under its own deadline.
    expect(signals[1]).not.toBe(signals[0]);
    expect(result.scraperAttempts?.map((a) => [a.mode, a.ok])).toEqual([
      ["browser", false],
      ["request", true],
    ]);
  });

  it.each([
    { upstreamStatus: 500, failureStage: "proxy-status" },
    { upstreamStatus: 200, failureStage: "proxy-result" },
  ])(
    "recovers an unverified target 405 from Scrappey HTTP $upstreamStatus",
    async ({ upstreamStatus, failureStage }) => {
      let attempts = 0;
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          "https://example.test",
          proxyResponse(() =>
            ++attempts === 1
              ? Response.json(
                  {
                    data: "error",
                    error: "CODE-0021 fixture provider details",
                    solution: { statusCode: 405, verified: false },
                  },
                  { status: upstreamStatus },
                )
              : Response.json({
                  data: "success",
                  solution: {
                    statusCode: 200,
                    response: "fixture page",
                    currentUrl: "https://example.test",
                    verified: true,
                  },
                }),
          ),
        );
      expect(result).toMatchObject({
        ok: true,
        data: { html: "fixture page", statusCode: 200 },
        scraperAttempts: [
          {
            mode: "browser",
            ok: false,
            upstreamStatus,
            targetStatusCode: 405,
            failureStage,
            solutionVerified: false,
            proxyErrorCode: "CODE-0021",
          },
          { mode: "request", ok: true },
        ],
      });
    },
  );

  it("reports the rejected schema field when a verified scraper response has no target status", async () => {
    let attempts = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(() => {
          attempts++;
          return Response.json({
            data: "success",
            solution: {
              verified: true,
              response: "fixture page",
              ...(attempts === 2 ? { statusCode: 200 } : {}),
            },
          });
        }),
      );
    expect(result).toMatchObject({
      ok: true,
      data: { html: "fixture page", statusCode: 200 },
      scraperAttempts: [
        {
          mode: "browser",
          ok: false,
          failureStage: "proxy-body",
          proxyPageIssues: ["solution.statusCode"],
        },
        { mode: "request", ok: true },
      ],
    });
  });

  it("keeps separate envelope statuses after a proxy refusal", async () => {
    let attempts = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(() => {
          attempts++;
          return Response.json(
            {
              status: "failed",
              solution: {
                verified: false,
                ...(attempts === 1 ? { statusCode: 407 } : {}),
              },
            },
            { status: 500, headers: { "x-request-id": `scrape-${attempts}` } },
          );
        }),
      );
    expect(result.scraperAttempts).toMatchObject([
      {
        mode: "browser",
        proxyBodyStatus: "failed",
        targetStatusCode: 407,
      },
      {
        mode: "request",
        proxyBodyStatus: "failed",
        solutionVerified: false,
      },
    ]);
  });

  it("retries an HTTP 200 Scrappey failure and keeps the outcomes without provider session IDs", async () => {
    const failedSession = "a38acee2-c175-40ef-a2e8-26c886b1e1b2";
    const servedSession = "c31d8154-0d23-4f49-b5d7-99b1d109865b";
    let calls = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test/page",
        proxyResponse(() => {
          calls++;
          return calls === 1
            ? Response.json(
                {
                  data: "error",
                  error: "CODE-0010 fixture provider details",
                  session: failedSession,
                  timeElapsed: 4100,
                  solution: {
                    verified: false,
                    statusCode: 200,
                    response: "<p>fixture verification page</p>",
                  },
                },
                { headers: { "cf-ray": "947fb8313e8fd6db-IAD" } },
              )
            : Response.json({
                data: "success",
                session: servedSession,
                timeElapsed: 800,
                solution: {
                  verified: true,
                  statusCode: 200,
                  response: "<p>fixture page</p>",
                },
              });
        }),
      );
    expect(result).toMatchObject({
      ok: true,
      data: {
        currentUrl: "https://example.test/page",
        html: "<p>fixture page</p>",
      },
    });
    expect(result.scraperAttempts).toMatchObject([
      {
        mode: "browser",
        ok: false,
        startedAt: expect.any(String),
        upstreamStatus: 200,
        failureStage: "proxy-result",
        proxyBodyStatus: "error",
        proxyErrorCode: "CODE-0010",
        proxyReportedElapsedMs: 4100,
        solutionVerified: false,
      },
      {
        mode: "request",
        ok: true,
        startedAt: expect.any(String),
        upstreamStatus: 200,
        proxyBodyStatus: "success",
        proxyReportedElapsedMs: 800,
      },
    ]);
    const phases = JSON.stringify(result.scraperAttempts);
    // The failed call keeps what Scrappey asks for; the served one keeps none.
    expect(result.scraperAttempts?.[0]?.supplierSessionId).toBe(failedSession);
    expect(result.scraperAttempts?.[0]?.supplierErrorBody).toContain(
      "fixture provider details",
    );
    expect(phases).not.toContain("fixture verification page");
    expect(phases).not.toContain(servedSession);
  });

  it("keeps the submitted command and bounded supplier error clues when both lanes return 500", async () => {
    let attempts = 0;
    const fetchImpl = Object.assign(
      async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        attempts++;
        const requestMode = attempts === 2;
        const requestBody: { cmd?: string; requestType?: string } = JSON.parse(
          String(init?.body),
        );
        expect(requestBody).toMatchObject({ cmd: "request.get" });
        expect(requestBody.requestType).toBe(
          requestMode ? "request" : undefined,
        );
        return Response.json(
          {
            data: "error",
            error: requestMode
              ? "CODE-0004 Invalid cmd command. private fixture"
              : "CODE-0059 Proxy connection reset. private fixture",
            solution: {
              verified: false,
              ...(requestMode ? {} : { statusCode: 407 }),
            },
          },
          { status: 500 },
        );
      },
      { preconnect: fetch.preconnect },
    );
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test/fixture",
        fetchImpl,
      );

    expect(result.ok).toBe(false);
    expect(attempts).toBe(2);
    expect(result.scraperAttempts).toMatchObject([
      {
        failureStage: "proxy-status",
        proxyErrorCode: "CODE-0059",
        providerStepEvidence: {
          command: "request.get",
          requestTypeField: "omitted",
          supplierRedirected: false,
          supplierError: {
            form: "text",
            mentionsProxy: true,
            networkHint: "reset",
            reportsInvalidCommand: false,
          },
        },
      },
      {
        failureStage: "proxy-status",
        proxyErrorCode: "CODE-0004",
        providerStepEvidence: {
          command: "request.get",
          requestTypeField: "request",
          supplierRedirected: false,
          supplierError: {
            form: "text",
            mentionsProxy: false,
            networkHint: null,
            reportsInvalidCommand: true,
          },
        },
      },
    ]);
    expect(
      result.scraperAttempts?.map((attempt) => attempt.supplierErrorBody),
    ).toEqual([
      expect.stringContaining("CODE-0059 Proxy connection reset"),
      expect.stringContaining("CODE-0004 Invalid cmd command"),
    ]);
    // The solution can carry the page and never reaches the log.
    expect(JSON.stringify(result.scraperAttempts)).not.toContain("solution\\");
  });

  it("keeps a Bun socket code when no scraper headers arrived", async () => {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        Object.assign(
          () =>
            Promise.reject(
              Object.assign(
                new Error(
                  "connection reset: https://example.test/?key=fixture",
                ),
                {
                  code: "ECONNRESET",
                  syscall: "read",
                },
              ),
            ),
          { preconnect: fetch.preconnect },
        ),
      );
    const transportFailure = {
      failureStage: "proxy-headers",
      transportErrorName: "Error",
      transportCode: "ECONNRESET",
      transportSyscall: "read",
      deadlineFired: false,
    };
    expect(result.scraperAttempts).toMatchObject([
      transportFailure,
      transportFailure,
    ]);
    expect(JSON.stringify(result)).not.toContain("key=fixture");
  });

  it("falls back to plain-request mode when the browser run sends no headers", async () => {
    const bodies: string[] = [];
    const fetchImpl = Object.assign(
      async (
        ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
      ): Promise<Response> => {
        bodies.push(typeof init?.body === "string" ? init.body : "");
        if (bodies.length === 1) {
          return Promise.reject(
            new DOMException("The operation timed out.", "TimeoutError"),
          );
        }
        return Response.json({
          solution: {
            statusCode: 200,
            currentUrl: "https://example.test/repo",
            response: "<p>fixture repo</p>",
          },
          timeElapsed: 900,
        });
      },
      { preconnect: fetch.preconnect },
    );
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test/repo",
        fetchImpl,
      );
    expect(result.ok).toBe(true);
    expect(result.scraperAttempts?.[0]).toMatchObject({
      mode: "browser",
      ok: false,
      failureStage: "proxy-headers",
      transportErrorName: "TimeoutError",
      deadlineFired: false,
    });
    expect(result.scraperAttempts?.[0]?.deadlineAbortMs).toBeUndefined();
    expect(bodies[1]).toContain('"requestType":"request"');
  });

  it("records deadline delivery and peer headers when a scraper attempt provides no headers", async () => {
    const deadline = new AbortController();
    const timeout = spyOn(AbortSignal, "timeout").mockReturnValueOnce(
      deadline.signal,
    );
    // The first browser call carries the mocked deadline (combined with the
    // hedge cancel signal), so it is the one that hangs.
    let calls = 0;
    const fetchImpl = Object.assign(
      () => {
        if (calls++ === 0) {
          const { promise, reject } = Promise.withResolvers<Response>();
          deadline.signal.addEventListener(
            "abort",
            () => reject(new DOMException("fixture deadline", "TimeoutError")),
            { once: true },
          );
          return promise;
        }
        return Promise.resolve(
          Response.json({
            data: "success",
            solution: { statusCode: 200, response: "<p>fixture page</p>" },
          }),
        );
      },
      { preconnect: fetch.preconnect },
    );
    const service = FetchUrlContentRepository.getFetchUrlService();
    try {
      const waiting = service.fetchRawHtml(
        "https://example.test/first",
        fetchImpl,
      );
      const overlapping = await service.fetchRawHtml(
        "https://example.test/second",
        fetchImpl,
      );
      deadline.abort();
      const result = await waiting;

      expect(overlapping.scraperAttempts).toMatchObject([
        { ok: true, otherAttemptsAtStart: 1, otherAttemptsAtFinish: 1 },
      ]);
      expect(result.scraperAttempts).toMatchObject([
        {
          ok: false,
          mode: "browser",
          failureStage: "proxy-headers",
          transportErrorName: "TimeoutError",
          deadlineFired: true,
          deadlineAbortMs: expect.any(Number),
          otherAttemptsAtStart: 0,
          otherAttemptsAtFinish: 0,
          providerStepEvidence: {
            peerHeadersDuringAttempt: { browser: 1, request: 0 },
          },
        },
        { ok: true, mode: "request", otherAttemptsAtStart: 0 },
      ]);
      expect(JSON.stringify(result.scraperAttempts)).not.toContain(
        "fixture deadline",
      );
    } finally {
      deadline.abort();
      timeout.mockRestore();
    }
  });

  it("reports a timeout on both modes as one timeout failure with both phases", async () => {
    const fetchImpl = Object.assign(
      (): Promise<Response> =>
        Promise.reject(
          new DOMException("The operation timed out.", "TimeoutError"),
        ),
      { preconnect: fetch.preconnect },
    );
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test/slow",
        fetchImpl,
      );
    expect(result).toMatchObject({
      ok: false,
      isTimeout: true,
      failureStage: "proxy-headers",
    });
    expect(result.scraperAttempts?.map((a) => a.mode)).toEqual([
      "browser",
      "request",
    ]);
  });

  it.each([521, 522])(
    "rejects target HTTP %i even when request mode returns HTML in a successful proxy response",
    async (targetStatusCode) => {
      let attempts = 0;
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          "https://example.test",
          proxyResponse(() => {
            attempts++;
            return attempts === 1
              ? Response.json(
                  { solution: { statusCode: 407 } },
                  { status: 500 },
                )
              : Response.json(
                  {
                    solution: {
                      statusCode: targetStatusCode,
                      response: "<p>Gateway error</p>",
                    },
                  },
                  { headers: { "x-request-id": "request-mode-fixture" } },
                );
          }),
        );

      expect(result).toMatchObject({
        ok: false,
        upstreamStatus: 200,
        targetStatusCode,
        failureStage: "target-status",
      });
      expect(result.scraperAttempts).toMatchObject([
        { mode: "browser", ok: false, targetStatusCode: 407 },
        { mode: "request", ok: false, targetStatusCode },
      ]);
    },
  );

  it("records a target 403 as a refusal and skips the second scrape", async () => {
    let attempts = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(() => {
          attempts++;
          return Response.json({ solution: { statusCode: 403 } });
        }),
      );

    expect(attempts).toBe(1);
    expect(result).toMatchObject({
      ok: false,
      targetStatusCode: 403,
      failureStage: "target-status",
    });
  });

  it.each([
    {
      statusCode: 400,
      verified: true,
      detail: "The site rejected the request",
    },
    {
      statusCode: 401,
      verified: true,
      detail: "Repeating the request will not help",
    },
    { statusCode: 403, verified: true, detail: "The site denied access" },
    {
      statusCode: 404,
      verified: true,
      detail: "The site has no page at this address",
    },
    {
      statusCode: 405,
      verified: true,
      detail: "The site rejected the GET request",
    },
  ])(
    "explains target HTTP $statusCode (verified: $verified) in the tool response",
    async ({ statusCode, verified, detail }) => {
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      let scrapes = 0;
      const fixture = proxyResponse(() => {
        scrapes++;
        return Response.json({
          data: "success",
          solution: {
            statusCode,
            verified,
            response: "fixture body",
            currentUrl:
              "https://example.test/private-landing?value=landing-fixture",
          },
        });
      });
      const serviceSpy = spyOn(service, "fetchUrl").mockImplementation((url) =>
        fetchUrl(url, fixture),
      );
      const logger = createEndpointLogger(false, "en-US");
      const reportOutcome = spyOn(logger, "info").mockImplementation(
        () => undefined,
      );
      const reportError = spyOn(logger, "error").mockImplementation(
        () => undefined,
      );
      const { t } = scopedTranslation.scopedT("en-US");
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          `https://example.test/${crypto.randomUUID()}/private-request?value=request-fixture`,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );

        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            message: expect.stringContaining(detail),
            statusCode,
            content: "",
          },
        });
        expect(reportError).not.toHaveBeenCalled();
        expect(reportOutcome).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({
            failureStage: "target-status",
            upstreamStatus: 200,
            targetStatusCode: statusCode,
            solutionVerified: verified,
            requestedPathTag: expect.stringMatching(/^[0-9a-f]{16}$/),
            scrapeCallerContext: {
              hasAssistantTurn: false,
              hasToolMessage: false,
              assistantTurnTag: null,
              toolMessageTag: null,
              headless: true,
              relayReceiver: false,
              subAgent: false,
            },
            phases: [
              expect.objectContaining({
                targetUrlEvidence: verified
                  ? {
                      reportedRelation: "different-path",
                      requestedPathDepth: 2,
                      requestedPathTag: expect.stringMatching(/^[0-9a-f]{16}$/),
                      requestedHasQuery: true,
                    }
                  : undefined,
              }),
            ],
          }),
        );
        const recordedOutcome = JSON.stringify(reportOutcome.mock.calls);
        expect(recordedOutcome).not.toContain("private-request");
        expect(recordedOutcome).not.toContain("private-landing");
        expect(recordedOutcome).not.toContain("request-fixture");
        expect(recordedOutcome).not.toContain("landing-fixture");
        expect(scrapes).toBe(1);
      } finally {
        reportOutcome.mockRestore();
        reportError.mockRestore();
        serviceSpy.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it.each([
    { statusCode: 404, detail: "has no page at this address" },
    { statusCode: 500, detail: "Try another source or retry later" },
    { statusCode: 503, detail: "Try another source or retry later" },
    { statusCode: 502, detail: "Try another source or retry later" },
    { statusCode: 504, detail: "Try another source or retry later" },
    { statusCode: 451, detail: "Try another source or retry later" },
    { statusCode: 565, detail: "Try another source or retry later" },
    { statusCode: 522, detail: "timed out" },
    { statusCode: 404, detail: "has no page at this address", proxyAuth: true },
    {
      statusCode: 429,
      detail: "Try another source or retry later",
      proxyAuth: true,
    },
  ])(
    "returns a verified fallback $statusCode and still reports the browser failure",
    async ({ detail, statusCode, proxyAuth }) => {
      const toolCallId = `call-${crypto.randomUUID()}`;
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
      const deadline = new DOMException("Fixture deadline", "TimeoutError");
      const timeout = proxyAuth
        ? undefined
        : spyOn(AbortSignal, "timeout").mockImplementationOnce(() =>
            AbortSignal.abort(deadline),
          );
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      let attempts = 0;
      const fixture: typeof fetch = Object.assign(
        async () => {
          if (++attempts === 1) {
            if (proxyAuth) {
              return Response.json(
                {
                  data: "error",
                  error: "CODE-0059",
                  solution: { verified: false, statusCode: 407 },
                },
                { status: 500 },
              );
            }
            return Promise.reject(deadline);
          }
          return Response.json({
            data: "success",
            solution: {
              verified: true,
              statusCode,
              currentUrl: "https://example.test/redirected",
            },
          });
        },
        { preconnect: fetch.preconnect },
      );
      const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
        fetchUrl(url, fixture),
      );
      const logger = createEndpointLogger(false, "en-US");
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      const url = `https://example.test/${crypto.randomUUID()}`;
      const failureStage = proxyAuth ? "proxy-status" : "proxy-headers";
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
        );
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: {
            fetchedUrl: url,
            statusCode,
            content: "",
            message: expect.stringContaining(detail),
          },
        });
        expect(info).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({
            phases: [
              expect.objectContaining({
                mode: "browser",
                failureStage,
              }),
              expect.objectContaining({
                mode: "request",
                failureStage: "target-status",
              }),
            ],
          }),
        );
        expect(error).toHaveBeenCalledTimes(1);
        const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
        expect(lanes).toMatchObject({
          winningLane: "request",
          siteRefusalStatus: statusCode,
        });
        expect(lanes?.scrappeyDeadlineRecorded).toBe(
          proxyAuth ? undefined : true,
        );
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({
            scraperMode: "browser",
            failureStage,
            failureKind: proxyAuth ? "proxy-authentication" : "deadline",
            isTimeout: !proxyAuth,
            siteRefusal: { statusCode },
            ...(proxyAuth
              ? { targetStatusCode: 407, upstreamStatus: 500 }
              : {}),
          }),
        );
      } finally {
        timeout?.mockRestore();
        error.mockRestore();
        info.mockRestore();
        scrape.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it.each([
    { fallback: "timeout", expectedStatus: 503 },
    { fallback: "proxy-outage", expectedStatus: 503 },
    { fallback: "scraper-quota", expectedStatus: undefined },
  ])(
    "retains a verified browser response when fallback ends in $fallback",
    async ({ fallback, expectedStatus }) => {
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      let attempts = 0;
      const toolCallId = `scraper-fallback-${crypto.randomUUID()}`;
      const fixture: typeof fetch = Object.assign(
        async () => {
          if (++attempts === 1) {
            return Response.json(
              {
                data: "success",
                solution: { verified: true, statusCode: 503 },
              },
              { headers: { "x-request-id": "browser-status-receipt" } },
            );
          }
          if (fallback === "timeout") {
            return Promise.reject(
              new DOMException("Fixture deadline", "TimeoutError"),
            );
          }
          return Response.json(
            { data: "error", error: "CODE-0031" },
            {
              status: fallback === "proxy-outage" ? 500 : 429,
              headers: { "x-request-id": "request-failure-receipt" },
            },
          );
        },
        { preconnect: fetch.preconnect },
      );
      const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
        fetchUrl(url, fixture),
      );
      const logger = createEndpointLogger(false, "en-US");
      const report = spyOn(logger, "error").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          `https://example.test/${crypto.randomUUID()}`,
          undefined,
          logger,
          t,
          { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
        );
        if (expectedStatus === undefined) {
          expect(result).toMatchObject({
            success: true,
            isErrorResponse: true,
            data: { message: expect.stringContaining("story/self-host") },
          });
        } else {
          expect(result).toMatchObject({
            success: true,
            isErrorResponse: true,
            data: { statusCode: expectedStatus, content: "" },
          });
        }
        expect(attempts).toBe(2);
        const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
        expect(lanes).toBeDefined();
        expect(JSON.stringify(lanes)).not.toContain("request-failure-receipt");
        expect(report).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({
            ...(expectedStatus === undefined
              ? {}
              : { siteRefusal: { statusCode: expectedStatus } }),
            phases: [
              expect.objectContaining({
                mode: "browser",
                solutionVerified: true,
                targetStatusCode: 503,
              }),
              expect.objectContaining({
                mode: "request",
                failureStage:
                  fallback === "timeout" ? "proxy-headers" : "proxy-status",
              }),
            ],
          }),
        );
      } finally {
        report.mockRestore();
        scrape.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it("presents a header deadline right after the same host refused with 403 as the site's refusal (prod yM6fG744 21:01)", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const host = `${crypto.randomUUID()}.example.test`;
    const refused = proxyResponse(() =>
      Response.json({
        data: "success",
        solution: { statusCode: 403, verified: true, response: "denied" },
      }),
    );
    const quietLane = (
      mode: ScrapeAttempt["mode"],
      peers: number,
    ): ScrapeAttempt => ({
      mode,
      ok: false,
      startedAt: new Date().toISOString(),
      elapsedMs: mode === "browser" ? 50_001 : 25_002,
      deadlineMs: mode === "browser" ? 50_000 : 25_000,
      deadlineFired: true,
      failureStage: "proxy-headers",
      transportErrorName: "TimeoutError",
      providerStepEvidence: {
        command: "request.get",
        requestTypeField: mode === "request" ? "request" : "omitted",
        peerHeadersDuringAttempt: { browser: peers, request: peers },
      },
    });
    const timedOut = (peers: number): ReturnType<typeof fetchUrl> =>
      Promise.resolve({
        ok: false,
        error: "Scrappey request timed out",
        isTimeout: true,
        deadlineFired: true,
        failureStage: "proxy-headers",
        scraperAttempts: [
          quietLane("browser", peers),
          quietLane("request", peers),
        ],
      });
    const serviceSpy = spyOn(service, "fetchUrl")
      .mockImplementationOnce((url) => fetchUrl(url, refused))
      .mockImplementationOnce(() => timedOut(1))
      .mockImplementationOnce(() => timedOut(0));
    const logger = createEndpointLogger(false, "en-US");
    const reportOutcome = spyOn(logger, "info").mockImplementation(
      () => undefined,
    );
    const reportError = spyOn(logger, "error").mockImplementation(
      () => undefined,
    );
    const { t } = scopedTranslation.scopedT("en-US");
    const fetchPage = (
      path: string,
    ): ReturnType<typeof FetchUrlContentRepository.fetchUrl> =>
      FetchUrlContentRepository.fetchUrl(
        `https://${host}/${path}`,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
    try {
      expect(await fetchPage("guessed-page")).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 403 },
      });
      // Other fetches received scraper headers meanwhile: the site holds us.
      expect(await fetchPage("next-guess")).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          message: expect.stringContaining(
            "The site denied access (HTTP 403). Repeating the request will not help.",
          ),
          statusCode: 403,
        },
      });
      expect(reportError).not.toHaveBeenCalled();
      expect(reportOutcome).toHaveBeenLastCalledWith(
        "[Fetch URL] Site returned a refusal",
        expect.objectContaining({
          failureKind: "blocked-after-refusal",
          blockedAfterRefusal: {
            statusCode: 403,
            msSinceRefusal: expect.any(Number),
          },
        }),
      );
      // No scraper headers anywhere: that is a supplier outage, still an error.
      expect(await fetchPage("third-guess")).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { message: expect.stringContaining("story/self-host") },
      });
      expect(reportError).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({ failureKind: "deadline" }),
      );
    } finally {
      serviceSpy.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("shows a scraper outage after both modes fail and keeps the proxy details in the log", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const browserSession = "11111111-1111-4111-8111-111111111111";
    const requestSession = "22222222-2222-4222-8222-222222222222";
    let attempts = 0;
    const fixture = proxyResponse(() => {
      attempts++;
      return Response.json(
        {
          data: "error",
          error: attempts === 1 ? "CODE-0059" : "CODE-0031",
          session: attempts === 1 ? browserSession : requestSession,
          solution: {
            verified: false,
            ...(attempts === 1 ? { statusCode: 407 } : {}),
          },
        },
        { status: 500 },
      );
    });
    const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
      fetchUrl(url, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const reportError = spyOn(logger, "error").mockImplementation(
      () => undefined,
    );
    const { t } = scopedTranslation.scopedT("en-US");
    const clock = spyOn(performance, "now").mockReturnValue(0);
    setSystemTime(new Date("2031-03-04T00:00:00.000Z"));
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        // Own host: no other test's remembered refusal skips the direct lane.
        `https://outage-${crypto.randomUUID()}.test/page`,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { message: expect.stringContaining("story/self-host") },
      });
      // Both scraper lanes, then the direct lane's robots.txt, which answered
      // 500 here: RFC 9309 complete disallow, the page is never requested.
      expect(attempts).toBe(3);
      // The "Fetch URL error" row is the record; the HTTP layer adds no
      // "API Error" companion for it (prod zJjeV3HL).
      expect(result.success && result.isErrorResponse).toBe(true);
      expect(reportError).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          failureStage: "proxy-status",
          failureKind: "http-500-CODE-0031",
          upstreamStatus: 500,
          occurrenceEvidence: expect.objectContaining({
            firstMode: "browser",
            firstProxyCode: "CODE-0059",
            firstUpstreamStatus: 500,
            firstReportedTargetStatus: 407,
            firstSolutionVerified: false,
            finalMode: "request",
            finalProxyCode: "CODE-0031",
            finalUpstreamStatus: 500,
            finalReportedTargetStatus: null,
            finalSolutionVerified: false,
            directOutcome: "robots-unavailable",
            directRobotsStatus: 500,
            verifiedTargetStatus: null,
            targetRefusalPresented: false,
          }),
          directLane: expect.objectContaining({
            outcome: "robots-unavailable",
            robotsStatus: 500,
          }),
          phases: [
            expect.objectContaining({
              mode: "browser",
              proxyErrorCode: "CODE-0059",
              targetStatusCode: 407,
              solutionVerified: false,
              upstreamStatus: 500,
            }),
            expect.objectContaining({
              mode: "request",
              proxyErrorCode: "CODE-0031",
              solutionVerified: false,
              upstreamStatus: 500,
            }),
          ],
        }),
      );
    } finally {
      setSystemTime();
      clock.mockRestore();
      reportError.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("fetches directly only after both scraper lanes failed at the supplier, honestly and without credentials", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const origin = `https://direct-${crypto.randomUUID()}.test`;
    const url = `${origin}/article?id=1`;
    const calls: { lane: string; headers: Headers; credentials?: string }[] =
      [];
    const fixture: typeof fetch = Object.assign(
      async (
        ...[input, init]: [input: RequestInfo | URL, init?: RequestInit]
      ) => {
        const target = String(input);
        const headers = new Headers(init?.headers);
        if (target.startsWith("https://publisher.scrappey.com/")) {
          const lane = String(init?.body).includes('"requestType":"request"')
            ? "request"
            : "browser";
          calls.push({ lane, headers });
          return Response.json(
            {
              data: "error",
              error: "CODE-0031",
              solution: { verified: false },
            },
            { status: 500 },
          );
        }
        if (new URL(target).pathname === "/robots.txt") {
          calls.push({
            lane: "robots",
            headers,
            credentials: init?.credentials,
          });
          return new Response("User-agent: *\nDisallow: /private\n", {
            headers: { "content-type": "text/plain" },
          });
        }
        calls.push({ lane: "direct", headers, credentials: init?.credentials });
        return new Response("<main><p>Direct page body</p></main>", {
          headers: { "content-type": "text/html; charset=utf-8" },
        });
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
      () => Promise.reject(new Error("Fixture cache disabled")),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const context = rootlessToolExecutionContext();
    context.callerToolCallId = "direct-recovery";
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        context,
      );
      expect(result).toMatchObject({
        success: true,
        data: { statusCode: 200, content: "Direct page body" },
      });
      expect(calls.map(({ lane }) => lane)).toEqual([
        "browser",
        "request",
        "robots",
        "direct",
      ]);
      for (const call of calls.slice(2)) {
        expect(call.headers.get("user-agent")).toContain("unbottled-fetch/1.0");
        expect(call.headers.get("cookie")).toBeNull();
        expect(call.headers.get("authorization")).toBeNull();
        expect(call.credentials).toBe("omit");
      }
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "direct-recovery" })).toMatchObject({
        winningLane: "direct",
        fetchMs: expect.any(Number),
        directLaneMs: expect.any(Number),
      });
      // One delivered page is one row that names every failed supplier call.
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          provider: "scrappey",
          recovered: true,
          failureStage: "proxy-status",
          failureKind: "http-500-CODE-0031",
          scraperMode: "browser",
          failedAttemptCount: 2,
          failedAttempts: [
            expect.objectContaining({ mode: "browser", proxyErrorCode: "CODE-0031" }),
            expect.objectContaining({ mode: "request", proxyErrorCode: "CODE-0031" }),
          ],
        }),
      );
      const directRecovery = error.mock.calls[0]?.[1];
      expect(takeOccurrenceEvidence([directRecovery]).evidence).toMatchObject({
        failedAttemptCount: 2,
        failedMode: "browser",
        failedPool: "normal",
        failedStage: "proxy-status",
        failedProxyCode: "CODE-0031",
        failedUpstreamStatus: 500,
        recoveredBy: "direct",
        recoveredElapsedMs: expect.any(Number),
        verifiedTargetStatus: 200,
      });
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_DIRECT,
        expect.objectContaining({
          directLane: expect.objectContaining({
            outcome: "recovered",
            robotsStatus: 200,
            status: 200,
            contentType: "text/html",
          }),
          phases: [
            expect.objectContaining({ mode: "browser", ok: false }),
            expect.objectContaining({ mode: "request", ok: false }),
          ],
        }),
      );
      expect(JSON.stringify(info.mock.calls)).not.toContain(url);
      expect(JSON.stringify(info.mock.calls)).not.toContain("Direct page body");

      // The robots refusal is presented while the prior scraper failures
      // keep their evidence. The page itself is never requested.
      calls.length = 0;
      error.mockClear();
      context.callerToolCallId = "no-recovery";
      // A fresh host: the recovered one is direct-first from now on.
      const disallowed = await FetchUrlContentRepository.fetchUrl(
        `https://direct-${crypto.randomUUID()}.test/private/report`,
        undefined,
        logger,
        t,
        context,
      );
      expect(disallowed).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { message: t("get.errors.robotsDisallowed") },
      });
      expect(calls.map(({ lane }) => lane)).toEqual([
        "browser",
        "request",
        "robots",
      ]);
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          directLane: expect.objectContaining({ outcome: "robots-disallowed" }),
        }),
      );
      const failedTiming = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: "no-recovery" });
      expect(failedTiming?.winningLane).toBeUndefined();
      expect(failedTiming?.directLane).toMatchObject({
        outcome: "robots-disallowed",
        robotsStatus: 200,
      });
      expect(failedTiming?.fetchMs).toBeGreaterThanOrEqual(0);
    } finally {
      error.mockRestore();
      info.mockRestore();
      upload.mockRestore();
      list.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("counts a kept statusless page as its own outcome, not a request-mode recovery", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://statusless-${crypto.randomUUID()}.test/page`;
    const fixture: typeof fetch = Object.assign(
      async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) =>
        String(init?.body).includes('"requestType":"request"')
          ? Response.json(
              {
                data: "error",
                error: "CODE-0031",
                solution: { verified: false },
              },
              { status: 500 },
            )
          : Response.json({
              data: "success",
              solution: {
                response: "<main><p>Statusless page body</p></main>",
                verified: true,
                currentUrl: url,
              },
            }),
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const upload = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
      () => Promise.reject(new Error("Fixture cache disabled")),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result.success).toBe(true);
      const outcomes = info.mock.calls.map(([message]) => message);
      expect(outcomes).toContain(OperationalOutcome.FETCH_STATUSLESS_PAGE);
      expect(outcomes).not.toContain(OperationalOutcome.FETCH_REQUEST);
      expect(outcomes).not.toContain(OperationalOutcome.FETCH_BROWSER);
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.FETCH_STATUSLESS_PAGE,
        expect.objectContaining({ pageLane: "browser" }),
      );
    } finally {
      info.mockRestore();
      upload.mockRestore();
      list.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("answers with the site's status when only our direct fetch reached the site", async () => {
    // Prod 832da6df 12-11 17:32: both scraper lanes failed at the supplier,
    // the site answered our own fetch 429; the caller was told the service
    // failed. The supplier failure keeps its error row.
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const origin = `https://limited-${crypto.randomUUID()}.test`;
    const url = `${origin}/article`;
    const fixture: typeof fetch = Object.assign(
      async (...[input]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const target = String(input);
        if (target.startsWith("https://publisher.scrappey.com/")) {
          return Response.json(
            {
              data: "error",
              error: "CODE-0002",
              solution: { verified: false },
            },
            { status: 500 },
          );
        }
        return new Response("Too many requests", { status: 429 });
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        data: {
          statusCode: 429,
          message: expect.stringContaining(
            t("get.errors.target.httpStatus", { status: "429" }),
          ),
        },
      });
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          directLane: expect.objectContaining({
            outcome: "http-status",
            status: 429,
          }),
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
      list.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("tries the direct lane when the request lane got a bot challenge", async () => {
    // Prod iyXlKILosKDb3MJC 2026-12-19: a reCAPTCHA page with status 200 at
    // the scraper's exit IP is not the site's answer to the request.
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://challenged-${crypto.randomUUID()}.test/books/page`;
    const targets: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (
        ...[input, init]: [input: RequestInfo | URL, init?: RequestInit]
      ) => {
        const target = String(input);
        targets.push(target);
        if (target.endsWith("/robots.txt")) {
          return new Response(null, { status: 404 });
        }
        if (!target.startsWith("https://publisher.scrappey.com/")) {
          return new Response(
            "<html><head><title>Article</title></head><body><p>Real article text for the reader.</p></body></html>",
            { headers: { "content-type": "text/html" } },
          );
        }
        return String(init?.body).includes('"requestType":"request"')
          ? Response.json({
              data: "success",
              solution: {
                verified: true,
                statusCode: 200,
                currentUrl: url,
                response: "<html><title>Just a moment...</title></html>",
              },
            })
          : Response.json(
              {
                data: "error",
                error: "CODE-0031",
                solution: { verified: false },
              },
              { status: 500 },
            );
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({ success: true });
      expect(JSON.stringify(result)).toContain("Real article text");
      expect(targets).toContain(url);
      // Scraper failures stay errors, marked as recovered by the direct lane.
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          recovered: true,
          recoveredBy: "direct",
          failedAttempts: expect.arrayContaining([
            expect.objectContaining({
              mode: "request",
              targetStatusCode: 200,
              // Names the marker, so a misread real page shows in the row.
              challengeMarker: "interstitial-title",
            }),
          ]),
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("skips the direct lane when a scraper lane verified the site's status", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://verified-${crypto.randomUUID()}.test/missing`;
    const targets: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (
        ...[input, init]: [input: RequestInfo | URL, init?: RequestInit]
      ) => {
        targets.push(String(input));
        return String(init?.body).includes('"requestType":"request"')
          ? Response.json({
              data: "success",
              solution: { verified: true, statusCode: 404, currentUrl: url },
            })
          : Response.json(
              {
                data: "error",
                error: "CODE-0031",
                solution: { verified: false },
              },
              { status: 500 },
            );
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      expect(
        await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        ),
      ).toMatchObject({ success: true, data: { statusCode: 404 } });
      expect(targets).toHaveLength(2);
      expect(
        targets.every((target) =>
          target.startsWith("https://publisher.scrappey.com/"),
        ),
      ).toBe(true);
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it.each([
    [
      "Target host DNS lookup failed: net::ERR_NAME_NOT_RESOLVED",
      "dns",
      "No website was found",
    ],
    ["Target server TLS handshake failed", "tls", "secure connection"],
    ["Target connection reset (ECONNRESET)", "reset", "was reset"],
    ["Target site timed out", "timeout", "timed out"],
    ["CODE-0024: Proxy timeout", "proxy", "The service could not fetch"],
  ])(
    "routes a saved supplier outcome %s to the appropriate result",
    async (reason, kind, message) => {
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      const fixture = proxyResponse(() =>
        Response.json({
          data: "error",
          error: reason,
          solution: { verified: false },
        }),
      );
      const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
        fetchUrl(url, fixture),
      );
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          `https://example.test/${crypto.randomUUID()}`,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        if (kind === "proxy") {
          expect(result).toMatchObject({
            success: true,
            isErrorResponse: true,
            data: { message: expect.stringContaining(message) },
          });
          expect(error).toHaveBeenCalledWith(
            "Fetch URL error",
            expect.objectContaining({
              failureStage: "proxy-result",
              failureKind: "CODE-0024",
              attemptCount: 2,
            }),
          );
          expect(info.mock.calls).toEqual([
            [
              OperationalOutcome.FETCH_PAGE_NONE,
              { requestedUrlTag: expect.any(String) },
            ],
          ]);
        } else {
          expect(result).toMatchObject({
            success: true,
            isErrorResponse: true,
            data: {
              content: "",
              message: expect.stringContaining(message),
            },
          });
          expect(error).not.toHaveBeenCalled();
          expect(info).toHaveBeenCalledWith(
            "[Fetch URL] Site returned a refusal",
            expect.objectContaining({
              failureStage: "target-network",
              failureKind: kind,
              attemptCount: 2,
            }),
          );
        }
      } finally {
        error.mockRestore();
        info.mockRestore();
        scrape.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it("correlates a scraper header timeout and a later recovery by path", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const failedAttempt = {
      mode: "browser",
      ok: false,
      failureStage: "proxy-headers",
      startedAt: "2026-12-01T22:12:00.000Z",
      elapsedMs: 50_002,
      deadlineMs: 50_000,
      deadlineFired: true,
    } satisfies ScrapeAttempt;
    const scrape = spyOn(service, "fetchUrl")
      .mockResolvedValueOnce({
        ok: false,
        error: "Scrappey request timed out",
        isTimeout: true,
        failureStage: "proxy-headers",
        scraperAttempts: [failedAttempt],
      })
      .mockResolvedValueOnce({
        ok: true,
        data: {
          url: "https://example.test/fixture-recovery",
          content: "fixture body",
          statusCode: 200,
          timeElapsed: 50,
          timestamp: 0,
        },
        scraperAttempts: [
          failedAttempt,
          {
            mode: "request",
            ok: true,
            startedAt: "2026-12-01T22:12:50.002Z",
            elapsedMs: 1200,
            deadlineMs: 25_000,
            deadlineFired: false,
          },
        ],
      });
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const context = rootlessToolExecutionContext();
    context.aiMessageId = "fixture-assistant-turn";
    context.currentToolMessageId = "fixture-first-tool";
    try {
      await FetchUrlContentRepository.fetchUrl(
        "https://example.test/fixture-recovery?value=first-fixture",
        undefined,
        logger,
        t,
        context,
      );
      context.currentToolMessageId = "fixture-second-tool";
      await FetchUrlContentRepository.fetchUrl(
        "https://example.test/fixture-recovery?value=second-fixture",
        undefined,
        logger,
        t,
        context,
      );
      const requestedPathTag = "c5f91a7eb82428c9";
      expect(error.mock.calls).toEqual([
        [
          "Fetch URL error",
          expect.objectContaining({
            requestedPathTag,
            scrapeCallerContext: expect.objectContaining({
              assistantTurnTag: expect.stringMatching(/^[0-9a-f]{16}$/),
              toolMessageTag: expect.stringMatching(/^[0-9a-f]{16}$/),
            }),
          }),
        ],
        [
          "Fetch URL error",
          expect.objectContaining({
            requestedPathTag,
            recovered: true,
            failureStage: "proxy-headers",
            failureKind: "deadline",
          }),
        ],
      ]);
      expect(info.mock.calls).toEqual([
        [
          OperationalOutcome.FETCH_PAGE_NONE,
          { requestedUrlTag: expect.any(String) },
        ],
        [
          OperationalOutcome.FETCH_PAGE_REQUEST,
          { requestedUrlTag: expect.any(String) },
        ],
        [
          "Fetch URL recovered via scraper request mode",
          expect.objectContaining({
            requestedPathTag,
            failureKind: "deadline",
          }),
        ],
      ]);
      const evidence = JSON.stringify([
        ...info.mock.calls,
        ...error.mock.calls,
      ]);
      expect(evidence).not.toContain("fixture-recovery");
      expect(evidence).not.toContain("first-fixture");
      expect(evidence).not.toContain("second-fixture");
      expect(evidence).not.toContain(context.aiMessageId);
      expect(evidence).not.toContain(context.currentToolMessageId);
    } finally {
      info.mockRestore();
      error.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it.each(["request", "browser"] satisfies ScrapeAttempt["mode"][])(
    "counts a %s hedge win separately when the other lane was intentionally cancelled",
    async (winningMode) => {
      const cancelledMode = winningMode === "request" ? "browser" : "request";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const scrape = spyOn(service, "fetchUrl").mockResolvedValue({
        ok: true,
        data: {
          url: "https://example.test/fixture-hedge",
          content: "fixture body",
          statusCode: 200,
          timeElapsed: 13,
          timestamp: 0,
        },
        scraperAttempts: [
          {
            mode: cancelledMode,
            ok: false,
            cancelledByHedge: true,
            startedAt: "2026-12-01T22:12:00.000Z",
            elapsedMs: 13_000,
            deadlineMs: 25_000,
            deadlineFired: false,
          },
          {
            mode: winningMode,
            ok: true,
            startedAt: "2026-12-01T22:12:12.000Z",
            elapsedMs: 1_000,
            deadlineMs: 25_000,
            deadlineFired: false,
          },
        ],
      });
      const logger = createEndpointLogger(false, "en-US");
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          "https://example.test/fixture-hedge",
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(result.success).toBe(true);
        const outcomes = info.mock.calls.map(([message]) => message);
        expect(outcomes).not.toContain(OperationalOutcome.FETCH_REQUEST);
        expect(outcomes).not.toContain(OperationalOutcome.FETCH_BROWSER);
        expect(info).toHaveBeenCalledWith(
          OperationalOutcome.FETCH_HEDGE_WON,
          expect.objectContaining({ winningMode, cancelledMode }),
        );
        expect(error).not.toHaveBeenCalled();
      } finally {
        info.mockRestore();
        error.mockRestore();
        scrape.mockRestore();
      }
    },
  );

  it("reports conversion failure after a verified scraper response", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const html = "<p>Private fixture page text</p>";
    const target = `https://example.test/${crypto.randomUUID()}`;
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const fixture = proxyResponse(() =>
      Response.json({
        data: "success",
        solution: { response: html, verified: true, statusCode: 200 },
      }),
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
      fetchUrl(url, fixture),
    );
    const convert = spyOn(
      htmlConversion,
      "convertHtmlInWorker",
    ).mockResolvedValue({
      ok: false,
      conversionStatus: "worker-failed",
      error: "Failed to convert fetched HTML to Markdown",
    });
    const logger = createEndpointLogger(false, "en-US");
    const report = spyOn(logger, "error").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        target,
        undefined,
        logger,
        t,
        {
          ...rootlessToolExecutionContext(),
          callerToolCallId: "conversion-fixture-call",
        },
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
      if (!result.success) {
        expect(httpFailureSource(result)).toMatchObject({
          stage: "handler-result",
          denialCode: "fetch-html-conversion-failed",
          evidence: { status: "worker-failed", inputChars: html.length },
        });
      }
      expect(convert).toHaveBeenCalledWith(html, target);
      expect(report).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          occurrenceEvidence: expect.objectContaining({
            toolCallTag: expect.stringMatching(/^[\w-]{12}$/),
            failureStage: "html-conversion",
            conversionStatus: "worker-failed",
            conversionInputChars: html.length,
          }),
          htmlConversionDetail: {
            elapsedMs: expect.any(Number),
            inputChars: html.length,
            status: "worker-failed",
          },
          phases: [
            expect.objectContaining({
              ok: true,
              solutionVerified: true,
              targetStatusCode: 200,
            }),
          ],
        }),
      );
      expect(JSON.stringify(report.mock.calls)).not.toContain(html);
    } finally {
      report.mockRestore();
      convert.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("retains HTTP error HTML for raw page classifiers", async () => {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(() =>
          Response.json({
            data: "error",
            solution: {
              verified: false,
              currentUrl: "https://example.test",
              response: "<p>Forbidden</p>",
              statusCode: 403,
            },
          }),
        ),
      );

    expect(result).toMatchObject({
      ok: true,
      data: { html: "<p>Forbidden</p>", statusCode: 403 },
    });
  });

  it("does not re-send a target refusal or our own key/quota failure", () => {
    expect(
      shouldRetryScrapeMode({ upstreamStatus: 500, targetStatusCode: 404 }),
    ).toBe(false);
    expect(
      shouldRetryScrapeMode({ upstreamStatus: 500, targetStatusCode: 429 }),
    ).toBe(false);
    expect(
      shouldRetryScrapeMode({
        upstreamStatus: 429,
        targetStatusCode: 405,
        solutionVerified: false,
      }),
    ).toBe(false);
    expect(shouldRetryScrapeMode({ upstreamStatus: 401 })).toBe(false);
    expect(shouldRetryScrapeMode({ upstreamStatus: 402 })).toBe(false);
    expect(shouldRetryScrapeMode({ upstreamStatus: 429 })).toBe(false);
    expect(
      shouldRetryScrapeMode({ upstreamStatus: 400, isCallerError: true }),
    ).toBe(false);
    expect(shouldRetryScrapeMode({})).toBe(true);
    expect(
      shouldRetryScrapeMode({ upstreamStatus: 500, targetStatusCode: 407 }),
    ).toBe(true);
    expect(
      shouldRetryScrapeMode({ upstreamStatus: 500, targetStatusCode: 307 }),
    ).toBe(true);
    expect(shouldRetryScrapeMode({ upstreamStatus: 502 })).toBe(true);
    expect(shouldRetryScrapeMode({ upstreamStatus: 200 })).toBe(true);
  });

  it("reports a repeated unverified scrape without copying upstream location data", async () => {
    let attempts = 0;
    const fetchImpl = Object.assign(
      async () => {
        attempts++;
        return Response.json(
          { solution: { verified: false, ipInfo: { city: "fixture-city" } } },
          { status: 500 },
        );
      },
      { preconnect: fetch.preconnect },
    );
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        fetchImpl,
      );
    expect(attempts).toBe(2);
    expect(result).toMatchObject({
      ok: false,
      upstreamStatus: 500,
      solutionVerified: false,
    });
    expect(JSON.stringify(result)).toContain("No target HTTP status reported");
    expect(JSON.stringify(result)).not.toContain("fixture-city");
  });

  it("records bounded framing evidence when reading the proxy body fails", async () => {
    let attempts = 0;
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(
          () =>
            new Response(
              new ReadableStream({
                start(controller): void {
                  controller.error(new Error("fixture body stream reset"));
                },
              }),
              {
                status: 502,
                headers:
                  ++attempts === 1
                    ? { "content-length": "32768", "content-encoding": "GZip" }
                    : {
                        "content-length": "429e3",
                        "content-encoding": "private-fixture",
                      },
              },
            ),
        ),
      );

    expect(result).toMatchObject({
      ok: false,
      upstreamStatus: 502,
      proxyBodyRead: "stream-error",
      proxyBodyEncoding: "other",
      failureStage: "proxy-status",
      scraperAttempts: [
        {
          mode: "browser",
          proxyBodyDeclaredBytes: 32_768,
          proxyBodyEncoding: "gzip",
        },
        {
          mode: "request",
          proxyBodyDeclaredBytes: undefined,
          proxyBodyEncoding: "other",
        },
      ],
    });
    expect(JSON.stringify(result)).not.toContain("private-fixture");
  });

  it("retains scraper correlation headers when a successful response cannot be parsed", async () => {
    const result =
      await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
        "https://example.test",
        proxyResponse(
          () =>
            new Response("{", {
              headers: {
                "x-request-id": "fixture-incomplete-json",
                "content-length": "1",
              },
            }),
        ),
      );

    expect(result).toMatchObject({
      ok: false,
      proxyBodyDeclaredBytes: 1,
      proxyBodyEncoding: "identity",
      upstreamStatus: 200,
      proxyBodyRead: "invalid-json",
      failureStage: "proxy-body",
    });
  });

  it.each([
    {
      // prod KJUjRJn0: verified browser page without a target status.
      lane: "statusless verified page",
      verified: 404,
      logsError: false,
      browser: () =>
        Response.json({
          data: "success",
          solution: { verified: true, response: "<p>Site error page</p>" },
        }),
    },
    {
      // prod cdwnc1 04:11: CODE-0021 wrapped the site's 307.
      lane: "CODE-0021 with the site's status",
      verified: 403,
      logsError: false,
      browser: () =>
        Response.json(
          {
            data: "error",
            error: "CODE-0021",
            solution: { verified: false, statusCode: 307 },
          },
          { status: 500 },
        ),
    },
    {
      // prod FFGHtYod: recaptcha answered the browser with 407.
      lane: "anti-bot 407",
      verified: 403,
      logsError: false,
      browser: () =>
        Response.json({
          data: "success",
          solution: {
            verified: true,
            statusCode: 407,
            detectedAntibotProviders: { primaryProvider: "recaptcha" },
          },
        }),
    },
    {
      // No anti-bot verdict behind the 407: maybe the supplier's own proxy.
      lane: "anti-bot 407 before a verified 404",
      verified: 404,
      logsError: true,
      browser: () =>
        Response.json({
          data: "success",
          solution: {
            verified: true,
            statusCode: 407,
            detectedAntibotProviders: { primaryProvider: "recaptcha" },
          },
        }),
    },
  ])(
    "keeps a browser $lane out of fetch errors only when it carried the site's answer",
    async ({ verified, logsError, browser }) => {
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      const url = `https://example.test/site-answer-${crypto.randomUUID()}`;
      const modes: string[] = [];
      const fixture: typeof fetch = Object.assign(
        async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
          const mode =
            typeof init?.body === "string" &&
            init.body.includes('"requestType":"request"')
              ? "request"
              : "browser";
          modes.push(mode);
          return mode === "browser"
            ? browser()
            : Response.json({
                data: "success",
                solution: {
                  verified: true,
                  statusCode: verified,
                  currentUrl: url,
                },
              });
        },
        { preconnect: fetch.preconnect },
      );
      const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
        fetchUrl(target, fixture),
      );
      const list = spyOn(
        getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(result).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: { statusCode: verified, content: "" },
        });
        expect(modes).toEqual(["browser", "request"]);
        expect(error).toHaveBeenCalledTimes(logsError ? 1 : 0);
        expect(info).toHaveBeenCalledWith(
          "[Fetch URL] Site returned a refusal",
          expect.objectContaining({
            failureKind: `http-${verified}`,
            phases: [
              expect.objectContaining({ mode: "browser", ok: false }),
              expect.objectContaining({
                mode: "request",
                targetStatusCode: verified,
              }),
            ],
          }),
        );
        expect(JSON.stringify(info.mock.calls)).not.toContain(
          "Site error page",
        );
      } finally {
        error.mockRestore();
        info.mockRestore();
        list.mockRestore();
        scrape.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it("reuses request mode on repeat exact-URL fetches after browser CODE-0021 fails and request verifies 404", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://example.test/code-0021-${crypto.randomUUID()}`;
    const modes: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const mode =
          typeof init?.body === "string" &&
          init.body.includes('"requestType":"request"')
            ? "request"
            : "browser";
        modes.push(mode);
        if (mode === "browser") {
          return Response.json(
            {
              data: "error",
              error: "CODE-0021",
              solution: { verified: false },
            },
            { status: 500 },
          );
        }
        return Response.json({
          data: "success",
          solution: {
            verified: true,
            statusCode: 404,
            currentUrl: url,
          },
        });
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const first = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(first).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 404, fetchedUrl: url },
      });
      expect(modes).toEqual(["browser", "request"]);
      expect(error).toHaveBeenCalledTimes(1);

      const second = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(second).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 404, fetchedUrl: url },
      });
      // Repeat request goes straight to request mode with no browser failure.
      expect(modes).toEqual(["browser", "request", "request"]);
      expect(error).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("reuses request mode on repeat exact-URL fetches after browser CODE-0053 407 fails and request verifies 404", async () => {
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const url = `https://example.test/code-0053-${crypto.randomUUID()}`;
    const modes: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const mode =
          typeof init?.body === "string" &&
          init.body.includes('"requestType":"request"')
            ? "request"
            : "browser";
        modes.push(mode);
        if (mode === "browser") {
          return Response.json(
            {
              data: "error",
              error: "CODE-0053",
              solution: { verified: false, statusCode: 407 },
            },
            { status: 500 },
          );
        }
        return Response.json({
          data: "success",
          solution: {
            verified: true,
            statusCode: 404,
            currentUrl: url,
          },
        });
      },
      { preconnect: fetch.preconnect },
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const first = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(first).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 404, fetchedUrl: url },
      });
      expect(modes).toEqual(["browser", "request"]);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          occurrenceEvidence: expect.objectContaining({
            firstProxyCode: "CODE-0053",
            finalMode: "request",
            verifiedTargetStatus: 404,
            requestPreferenceSaved: true,
          }),
        }),
      );

      const second = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(second).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 404, fetchedUrl: url },
      });
      // Repeat request goes straight to request mode with no browser 407 failure.
      expect(modes).toEqual(["browser", "request", "request"]);
      expect(error).toHaveBeenCalledTimes(1);
    } finally {
      error.mockRestore();
      info.mockRestore();
      scrape.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });
});

/**
 * Prod 2026-12-06 (kHcXkgXx1GUp5HH9): browser mode sat at its 50 s deadline
 * with no headers on first-visit hosts while request mode answered in
 * 2.8-4 s. A quiet browser now gets request mode beside it.
 */
function laneFetch(
  request: (body: string) => Promise<Response>,
  browser: (signal: AbortSignal | null | undefined) => Promise<Response>,
  seen: ScrapeAttempt["mode"][],
  direct: (target: URL) => Promise<Response> = () =>
    Promise.resolve(new Response("Forbidden", { status: 403 })),
): typeof fetch {
  return Object.assign(
    (...[input, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
      const target = new URL(String(input));
      if (target.hostname !== "publisher.scrappey.com") {
        return direct(target);
      }
      const body = String(init?.body);
      const lane = body.includes('"requestType":"request"')
        ? "request"
        : "browser";
      seen.push(lane);
      return lane === "request" ? request(body) : browser(init?.signal);
    },
    { preconnect: fetch.preconnect },
  );
}

const page = (marker: string): Promise<Response> =>
  Promise.resolve(
    Response.json({
      data: "success",
      solution: { statusCode: 200, response: `<p>${marker}</p>` },
    }),
  );

function onFixtureAbort(
  signal: AbortSignal | null | undefined,
  onAbort: () => void,
): void {
  // Abort events are dispatched once, even if a fixture starts listening late.
  if (signal?.aborted) {
    onAbort();
  } else {
    signal?.addEventListener("abort", onAbort, { once: true });
  }
}

function hanging(signal: AbortSignal | null | undefined): Promise<Response> {
  const { promise, reject } = Promise.withResolvers<Response>();
  onFixtureAbort(signal, () =>
    reject(new DOMException("cancelled", "AbortError")),
  );
  return promise;
}

async function browserAfterHedge(marker: string): Promise<Response> {
  await Bun.sleep(30);
  return page(marker);
}

function withShortHedge(): () => void {
  const service = FetchUrlContentRepository.getFetchUrlService();
  Object.defineProperty(service, "BROWSER_QUIET_HEDGE_MS", {
    value: 5,
    configurable: true,
  });
  return () => {
    Object.defineProperty(service, "BROWSER_QUIET_HEDGE_MS", {
      value: 12_000,
      configurable: true,
    });
  };
}

/** Puts the quiet mark past any test: a lane waiting for it times the test out. */
function withoutHedge(): void {
  Object.defineProperty(
    FetchUrlContentRepository.getFetchUrlService(),
    "BROWSER_QUIET_HEDGE_MS",
    { value: 3_600_000, configurable: true },
  );
}

describe("Quiet browser hedge", () => {
  it("retries an unsolved request-mode challenge on the premium proxy pool while the browser is quiet (prod 01WZYSiY_a6BbeGc)", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const url = `https://premium-${crypto.randomUUID()}.test/posts/1`;
    const bodies: string[] = [];
    const browserCancelled: boolean[] = [];
    const fixture: typeof fetch = Object.assign(
      (...[input, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const target = new URL(String(input));
        if (target.hostname !== "publisher.scrappey.com") {
          return Promise.resolve(new Response("Forbidden", { status: 403 }));
        }
        const body = String(init?.body);
        bodies.push(body);
        if (!body.includes('"requestType":"request"')) {
          onFixtureAbort(init?.signal, () => browserCancelled.push(true));
          return hanging(init?.signal);
        }
        return Promise.resolve(
          body.includes('"premiumProxy":true')
            ? Response.json({
                data: "success",
                solution: {
                  currentUrl: url,
                  response: "<main>Creator post behind the challenge</main>",
                  statusCode: 200,
                  verified: true,
                },
              })
            : Response.json(
                {
                  data: "error",
                  error:
                    "Cloudflare was not solved on requestType request, cookies invalid, solve again: CODE-0004",
                  solution: { verified: false },
                },
                { status: 500 },
              ),
        );
      },
      { preconnect: fetch.preconnect },
    );
    const service = FetchUrlContentRepository.getFetchUrlService();
    try {
      const result = await service.fetchUrl(url, fixture);
      expect(result).toMatchObject({ ok: true });
      expect(bodies).toHaveLength(3);
      expect(bodies[1]).not.toContain("premiumProxy");
      expect(bodies[2]).toContain('"premiumProxy":true');
      expect(result.scraperAttempts?.map((attempt) => attempt.ok)).toEqual([
        false,
        false,
        true,
      ]);
      // The premium answer ends the quiet browser lane.
      expect(browserCancelled).toEqual([true]);
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("reuses a verified request winner after its cached page expires", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const url = `https://request-winner-${crypto.randomUUID()}.test/page`;
    const seen: ScrapeAttempt["mode"][] = [];
    const fixture = laneFetch(
      async () =>
        Response.json({
          data: "success",
          solution: {
            currentUrl: url,
            response: "<main>Verified request page</main>",
            statusCode: 200,
            verified: true,
          },
        }),
      hanging,
      seen,
    );
    const service = FetchUrlContentRepository.getFetchUrlService();
    const now = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(now);
    try {
      const first = await service.fetchUrl(url, fixture);
      expect(first).toMatchObject({
        ok: true,
        requestModePreference: { saved: true },
      });
      expect(seen).toEqual(["browser", "request"]);

      clock.mockReturnValue(now + 6 * 60 * 1000);
      const second = await service.fetchUrl(url, fixture);
      expect(second).toMatchObject({
        ok: true,
        requestModePreference: { prior: "active" },
      });
      expect(seen).toEqual(["browser", "request", "request"]);
    } finally {
      clock.mockRestore();
      list.mockRestore();
      restore();
    }
  });

  it("takes our own fetch's page while the preferred request lane is silent and cancels the lane without an error (prod yM6fG744NllD3z5M 12-24)", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const url = `https://silent-request-${crypto.randomUUID()}.test/page`;
    const seen: ScrapeAttempt["mode"][] = [];
    const service = FetchUrlContentRepository.getFetchUrlService();
    const now = Date.now();
    const clock = spyOn(Date, "now").mockReturnValue(now);
    try {
      const winner = laneFetch(
        async () =>
          Response.json({
            data: "success",
            solution: {
              currentUrl: url,
              response: "<main>Verified request page</main>",
              statusCode: 200,
              verified: true,
            },
          }),
        hanging,
        seen,
      );
      expect(await service.fetchUrl(url, winner)).toMatchObject({
        ok: true,
        requestModePreference: { saved: true },
      });
      clock.mockReturnValue(now + 6 * 60 * 1000);
      seen.length = 0;
      const requestCancelled: boolean[] = [];
      const silent: typeof fetch = Object.assign(
        (...[input, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
          const target = new URL(String(input));
          if (target.hostname === "publisher.scrappey.com") {
            seen.push("request");
            onFixtureAbort(init?.signal, () => requestCancelled.push(true));
            return hanging(init?.signal);
          }
          return Promise.resolve(
            target.pathname === "/robots.txt"
              ? new Response(null, { status: 404 })
              : new Response(
                  "<html><head><title>Page</title></head><body><p>Direct lane page text.</p></body></html>",
                  { headers: { "content-type": "text/html" } },
                ),
          );
        },
        { preconnect: fetch.preconnect },
      );
      const second = await service.fetchUrl(url, silent);
      expect(second).toMatchObject({ ok: true });
      expect(seen).toEqual(["request"]);
      expect(requestCancelled).toEqual([true]);
      expect(second.scraperAttempts).toHaveLength(1);
      expect(second.scraperAttempts?.[0]).toMatchObject({
        mode: "request",
        ok: false,
        cancelledByHedge: true,
      });
    } finally {
      clock.mockRestore();
      list.mockRestore();
      restore();
    }
  });

  it("sends other pages of a host whose challenge request mode cannot pass straight to the browser, and attributes the supplier time (prod kHcXkg 15:51)", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const host = `challenge-host-${crypto.randomUUID()}.test`;
    const seen: ScrapeAttempt["mode"][] = [];
    const unsolved = (): Promise<Response> =>
      Promise.resolve(
        Response.json(
          {
            data: "error",
            error:
              "Cloudflare was not solved on requestType request, cookies invalid, solve again: ",
            timeElapsed: 1863,
            solution: { verified: false },
          },
          { status: 500 },
        ),
      );
    const solvedBrowser = async (): Promise<Response> => {
      await Bun.sleep(30);
      return Response.json(
        {
          data: "success",
          timeElapsed: 20,
          solution: {
            statusCode: 200,
            verified: true,
            response: "<main>Challenge-protected article</main>",
            detectedAntibotProviders: { primaryProvider: "cloudflare" },
          },
        },
        { headers: { "x-request-id": "browser-solver-receipt" } },
      );
    };
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, laneFetch(unsolved, solvedBrowser, seen)),
    );
    const logger = createEndpointLogger(false, "en-US");
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    try {
      const first = await service.fetchUrl(`https://${host}/first`, fetch);
      expect(first).toMatchObject({
        ok: true,
        laneMemory: "none",
        scraperAttempts: [
          { mode: "browser", ok: true, supplierAntibotProvider: "cloudflare" },
          {
            mode: "request",
            ok: false,
            providerStepEvidence: {
              supplierError: { reportsUnsolvedChallenge: true },
            },
          },
          // The premium-pool retry of the unsolved challenge, also refused.
          {
            mode: "request",
            ok: false,
            providerStepEvidence: { premiumProxy: true },
          },
        ],
      });
      expect(seen).toEqual(["browser", "request", "request"]);

      // The host's next page skips the request call, even at the hedge mark.
      const toolCallId = `call-${crypto.randomUUID()}`;
      const second = await FetchUrlContentRepository.fetchUrl(
        `https://${host}/second`,
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      expect(second.success).toBe(true);
      expect(seen).toEqual(["browser", "request", "request", "browser"]);
      const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
      expect(lanes).toMatchObject({
        winningLane: "browser",
        laneMemory: "browser-host",
        supplierMs: 20,
        supplierAntibotProvider: "cloudflare",
      });
      expect(lanes?.otherLane).toBeUndefined();
      expect(lanes?.supplierTransitMs).toBeGreaterThanOrEqual(0);
      expect(lanes?.ownMs).toBeGreaterThanOrEqual(0);
      // Read once: a later step of the turn cannot pick up a stale entry.
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId })).toBeUndefined();
    } finally {
      info.mockRestore();
      scrape.mockRestore();
      list.mockRestore();
      restore();
    }
  });

  it("remembers a challenge host when the browser answers before the premium retry (prod 01WZYSiY_a6BbeGc consolemods 13:19)", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const host = `premium-slow-${crypto.randomUUID()}.test`;
    const seen: ScrapeAttempt["mode"][] = [];
    let requestCalls = 0;
    const unsolved = async (): Promise<Response> => {
      requestCalls += 1;
      // The premium retry answers after the browser lane did.
      if (requestCalls > 1) {
        await Bun.sleep(150);
      }
      return Response.json(
        {
          data: "error",
          error:
            "Cloudflare was not solved on requestType request, cookies invalid, solve again: CODE-0004",
          solution: { verified: false },
        },
        { status: 500 },
      );
    };
    const solvedBrowser = async (): Promise<Response> => {
      await Bun.sleep(40);
      return Response.json({
        data: "success",
        solution: {
          statusCode: 200,
          verified: true,
          response: "<main>Challenge-protected forum page</main>",
        },
      });
    };
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fixture = laneFetch(unsolved, solvedBrowser, seen);
    try {
      const first = await service.fetchUrl(`https://${host}/first`, fixture);
      expect(first).toMatchObject({ ok: true, laneMemory: "none" });
      expect(seen).toEqual(["browser", "request", "request"]);

      const second = await service.fetchUrl(`https://${host}/second`, fixture);
      expect(second).toMatchObject({ ok: true, laneMemory: "browser-host" });
      expect(seen).toEqual(["browser", "request", "request", "browser"]);

      const deadline = service.BROWSER_DEADLINE_MS;
      Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
        value: 30,
        configurable: true,
      });
      try {
        const recover = (url: string) =>
          service.fetchUrl(
            url,
            laneFetch(
              (body) =>
                body.includes('"premiumProxy":true')
                  ? Promise.resolve(
                      Response.json({
                        data: "success",
                        solution: {
                          currentUrl: url,
                          statusCode: 200,
                          verified: true,
                          response: "<main>Verified request page</main>",
                        },
                      }),
                    )
                  : unsolved(),
              hanging,
              seen,
            ),
          );
        expect(await recover(`https://${host}/third`)).toMatchObject({
          ok: true,
          laneMemory: "browser-host",
          scraperAttempts: [
            {
              mode: "browser",
              failureStage: "proxy-headers",
              deadlineFired: true,
            },
            { mode: "request", ok: true, providerStepEvidence: { premiumProxy: true } },
          ],
          data: { content: "Verified request page", statusCode: 200 },
          requestModePreference: { saved: false },
        });
        expect(await recover(`https://${host}/fourth`)).toMatchObject({
          ok: true,
          laneMemory: "browser-host",
          scraperAttempts: [
            { mode: "browser", deadlineFired: true },
            { mode: "request", ok: true, providerStepEvidence: { premiumProxy: true } },
          ],
        });
      } finally {
        Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
          value: deadline,
          configurable: true,
        });
      }
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("tries direct first for the observed URL and replans from fresh lane results", async () => {
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const host = `challenge-wall-${crypto.randomUUID()}.test`;
    const seen: string[] = [];
    const service = FetchUrlContentRepository.getFetchUrlService();
    const browser = (): Promise<Response> => {
      seen.push("render");
      return page("The browser recovered");
    };
    const fixture = laneFetch(
      () => page("Request lane page"),
      browser,
      [],
      (target) => {
        if (target.pathname === "/robots.txt") {
          return Promise.resolve(new Response(null, { status: 404 }));
        }
        seen.push(target.pathname);
        return Promise.resolve(new Response("Forbidden", { status: 403 }));
      },
    );
    try {
      await service.memory.rememberChallengeWall(`https://${host}/first`);
      const other = await service.fetchUrl(`https://${host}/second`, fixture);
      expect(other).toMatchObject({
        ok: true,
        requestModePreference: { directFirst: null },
      });
      expect(seen).toEqual(["render"]);

      seen.length = 0;
      const reprobe = await service.fetchUrl(`https://${host}/first`, fixture);
      expect(reprobe).toMatchObject({
        ok: true,
        requestModePreference: {
          directFirst: {
            source: "challenge-wall",
            outcome: "http-status",
            status: 403,
          },
        },
      });
      expect(seen).toEqual(["/first", "render"]);
    } finally {
      list.mockRestore();
    }
  });

  it("counts a challenge wall only when an unsolved challenge and no supplier outage explain every lane", () => {
    const wall = {
      outcome: "http-status",
      status: 403,
      elapsedMs: 28,
      deadlineMs: 25_000,
    } as const;
    const browser: ScrapeAttempt = {
      mode: "browser",
      ok: false,
      startedAt: "",
      elapsedMs: 50_000,
      deadlineMs: 50_000,
      deadlineFired: true,
    };
    const request: ScrapeAttempt = {
      mode: "request",
      ok: false,
      startedAt: "",
      elapsedMs: 5_000,
      deadlineMs: 25_000,
      deadlineFired: false,
      providerStepEvidence: {
        command: "request.get",
        requestTypeField: "request",
        supplierError: {
          form: "text",
          networkHint: null,
          mentionsProxy: false,
          reportsInvalidCommand: false,
          reportsUnsolvedChallenge: true,
        },
      },
    };
    const outage: ScrapeAttempt = {
      ...request,
      providerStepEvidence: {
        command: "request.get",
        requestTypeField: "request",
      },
    };
    expect(challengeWallBeatScrapers(wall, [browser, request, request])).toBe(
      true,
    );
    expect(challengeWallBeatScrapers(wall, [browser, outage])).toBe(false);
    expect(challengeWallBeatScrapers(wall, [browser])).toBe(false);
    expect(
      challengeWallBeatScrapers({ ...wall, status: 404 }, [browser, request]),
    ).toBe(false);
  });

  it("remembers a host whose request lane won with a verified 203 page", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const url = `https://non-authoritative-${crypto.randomUUID()}.test/article`;
    const seen: ScrapeAttempt["mode"][] = [];
    const fixture = laneFetch(
      async () =>
        Response.json({
          data: "success",
          solution: {
            currentUrl: url,
            response: "<main>Mirror page</main>",
            statusCode: 203,
            verified: true,
          },
        }),
      hanging,
      seen,
    );
    const service = FetchUrlContentRepository.getFetchUrlService();
    try {
      expect(await service.fetchUrl(url, fixture)).toMatchObject({
        ok: true,
        requestModePreference: { saved: true },
      });
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("starts the request lane at once for other pages of a host whose browser stayed quiet (prod kHcXkg)", async () => {
    const restore = withShortHedge();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const host = `quiet-host-${crypto.randomUUID()}.test`;
    const seen: ScrapeAttempt["mode"][] = [];
    const fixture = (url: string): typeof fetch =>
      laneFetch(
        async () =>
          Response.json({
            data: "success",
            solution: {
              currentUrl: url,
              response: "<main>Verified request page</main>",
              statusCode: 200,
              verified: true,
            },
          }),
        hanging,
        seen,
      );
    const service = FetchUrlContentRepository.getFetchUrlService();
    try {
      const firstUrl = `https://${host}/first`;
      expect(await service.fetchUrl(firstUrl, fixture(firstUrl))).toMatchObject(
        { ok: true, requestModePreference: { saved: true } },
      );
      // A quiet mark that never falls: only the host memory can start the next
      // page's request lane.
      withoutHedge();
      const secondUrl = `https://${host}/second`;
      const second = await service.fetchUrl(secondUrl, fixture(secondUrl));
      expect(second).toMatchObject({
        ok: true,
        requestModePreference: { prior: "absent" },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
          { mode: "request", ok: true },
        ],
      });
      expect(seen).toEqual(["browser", "request", "browser", "request"]);

      // Another host still waits for its own quiet mark.
      const otherRestore = withShortHedge();
      const other = await service.fetchRawHtml(
        `https://fast-other-${crypto.randomUUID()}.test/page`,
        laneFetch(
          () => page("request lane"),
          () => page("browser"),
          seen,
        ),
      );
      otherRestore();
      expect(other.ok && other.data.html).toContain("browser");
      expect(seen.slice(4)).toEqual(["browser"]);
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("returns the request result before a cancelled browser transport settles", async () => {
    const restore = withShortHedge();
    const seen: ScrapeAttempt["mode"][] = [];
    const aborted = Promise.withResolvers<void>();
    const browser = Promise.withResolvers<Response>();
    try {
      const fetchResult =
        FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          `https://cancel-${crypto.randomUUID()}.test/page`,
          laneFetch(
            () => page("request ready"),
            (signal) => {
              onFixtureAbort(signal, () => aborted.resolve());
              return browser.promise;
            },
            seen,
          ),
        );
      const result = await Promise.race([
        fetchResult,
        aborted.promise.then(async () => {
          await Bun.sleep(0);
          return null;
        }),
      ]);
      expect(result?.ok && result.data.html).toContain("request ready");
      expect(result?.scraperAttempts).toMatchObject([
        { mode: "browser", ok: false, cancelledByHedge: true },
        { mode: "request", ok: true },
      ]);
      expect(seen).toEqual(["browser", "request"]);
    } finally {
      browser.reject(new DOMException("cancelled", "AbortError"));
      restore();
    }
  });

  it("keeps reading a cancelled lane's answer once its headers arrived, so its receipt survives (prod dGSfBngSWzxanUwe)", async () => {
    // Prod 2026-12-19 07:42: the browser lane won while the request lane
    // read its 200 answer; the cut read left the charge without a receipt.
    const restore = withShortHedge();
    const seen: ScrapeAttempt["mode"][] = [];
    const release = Promise.withResolvers<void>();
    const bodyCancelled = mock(() => undefined);
    const bodyRead = Promise.withResolvers<void>();
    let requestSignal: AbortSignal | null | undefined;
    const encoder = new TextEncoder();
    const fixture: typeof fetch = Object.assign(
      (...[input, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        const target = new URL(String(input));
        if (target.hostname !== "publisher.scrappey.com") {
          return Promise.resolve(new Response("Forbidden", { status: 403 }));
        }
        if (!String(init?.body).includes('"requestType":"request"')) {
          seen.push("browser");
          return browserAfterHedge("browser lane");
        }
        seen.push("request");
        requestSignal = init?.signal;
        let sent = false;
        return Promise.resolve(
          new Response(
            new ReadableStream<Uint8Array>({
              async pull(controller): Promise<void> {
                if (!sent) {
                  sent = true;
                  controller.enqueue(encoder.encode('{"data":"success",'));
                  return;
                }
                await release.promise;
                controller.enqueue(
                  encoder.encode(
                    '"session":"request-lane-session","solution":{"statusCode":200,"response":"<p>late</p>"}}',
                  ),
                );
                controller.close();
                bodyRead.resolve();
              },
              cancel: bodyCancelled,
            }),
            { headers: { "content-type": "application/json" } },
          ),
        );
      },
      { preconnect: fetch.preconnect },
    );
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          `https://hedge-loser-${crypto.randomUUID()}.test/page`,
          fixture,
        );
      expect(result.ok && result.data.html).toContain("browser lane");
      expect(seen).toEqual(["browser", "request"]);
      expect(requestSignal?.aborted).toBe(false);
      release.resolve();
      await bodyRead.promise;
      expect(bodyCancelled).not.toHaveBeenCalled();
    } finally {
      release.resolve();
      restore();
    }
  });

  it("ends a cancelled lane's answer at its deadline when the body stalls", async () => {
    const restore = withShortHedge();
    const service = FetchUrlContentRepository.getFetchUrlService();
    const deadline = service.REQUEST_MODE_DEADLINE_MS;
    const grace = service.BODY_READ_GRACE_MS;
    const setLimits = (deadlineMs: number, graceMs: number): void => {
      Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
        value: deadlineMs,
        configurable: true,
      });
      Object.defineProperty(service, "BODY_READ_GRACE_MS", {
        value: graceMs,
        configurable: true,
      });
    };
    setLimits(400, 400);
    const ended = Promise.withResolvers<string>();
    const fixture: typeof fetch = Object.assign(
      (...[input, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
        if (new URL(String(input)).hostname !== "publisher.scrappey.com") {
          return Promise.resolve(new Response("Forbidden", { status: 403 }));
        }
        if (!String(init?.body).includes('"requestType":"request"')) {
          return browserAfterHedge("browser lane");
        }
        const signal = init?.signal;
        return Promise.resolve(
          new Response(
            new ReadableStream<Uint8Array>({
              start(controller): void {
                signal?.addEventListener("abort", () => {
                  controller.error(signal.reason);
                  ended.resolve("ended");
                });
              },
            }),
            { headers: { "content-type": "application/json" } },
          ),
        );
      },
      { preconnect: fetch.preconnect },
    );
    try {
      const result = await service.fetchRawHtml(
        `https://hedge-stall-${crypto.randomUUID()}.test/page`,
        fixture,
      );
      expect(result.ok && result.data.html).toContain("browser lane");
      expect(
        await Promise.race([
          ended.promise,
          Bun.sleep(3000).then(() => "still open"),
        ]),
      ).toBe("ended");
    } finally {
      setLimits(deadline, grace);
      restore();
    }
  });

  it("takes the request lane when the browser stays quiet and cancels the browser", async () => {
    const restore = withShortHedge();
    const seen: ScrapeAttempt["mode"][] = [];
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          `https://quiet-${crypto.randomUUID()}.test/page`,
          laneFetch(() => page("request lane"), hanging, seen),
        );
      expect(result.ok).toBe(true);
      expect(result.ok && result.data.html).toContain("request lane");
      expect(seen).toEqual(["browser", "request"]);
      expect(result.scraperAttempts).toMatchObject([
        {
          mode: "browser",
          ok: false,
          cancelledByHedge: true,
          deadlineFired: false,
        },
        { mode: "request", ok: true, hedgeStartedAtMs: expect.any(Number) },
      ]);
    } finally {
      restore();
    }
  });

  it("lets our own fetch stand in for a hedged request lane that failed at the supplier, without waiting for the quiet browser (prod cWfOefSy 12:49)", async () => {
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    const directPaths: string[] = [];
    const browserAborted = Promise.withResolvers<void>();
    const url = `https://stand-in-${crypto.randomUUID()}.test/thread/1`;
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          url,
          laneFetch(
            () =>
              Promise.resolve(
                Response.json(
                  {
                    data: "error",
                    error:
                      "Cloudflare was not solved on requestType request, cookies invalid, solve again: ",
                    solution: { verified: false },
                  },
                  { status: 500 },
                ),
              ),
            (signal) => {
              onFixtureAbort(signal, () => browserAborted.resolve());
              return hanging(signal);
            },
            seen,
            (target) => {
              directPaths.push(target.pathname);
              return Promise.resolve(
                target.pathname === "/robots.txt"
                  ? new Response("User-agent: *\nAllow: /\n", {
                      headers: { "content-type": "text/plain" },
                    })
                  : new Response("<main><p>Forum thread body</p></main>", {
                      headers: { "content-type": "text/html; charset=utf-8" },
                    }),
              );
            },
          ),
        );
      expect(result).toMatchObject({
        ok: true,
        directLane: { outcome: "recovered", status: 200 },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
          { mode: "request", ok: false, failureStage: "proxy-status" },
          {
            mode: "request",
            ok: false,
            failureStage: "proxy-status",
            providerStepEvidence: { premiumProxy: true },
          },
        ],
      });
      expect(result.ok && result.data.content).toContain("Forum thread body");
      expect(seen).toEqual(["browser", "request", "request"]);
      expect(directPaths).toEqual(["/robots.txt", "/thread/1"]);
      await browserAborted.promise;
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("answers with download guidance when our stand-in fetch finds a binary file, without waiting for the quiet browser (prod b-eDW_6IS9 14:17)", async () => {
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://stand-in-file-${crypto.randomUUID()}.test/report.pdf`,
          laneFetch(
            () =>
              Promise.resolve(
                Response.json(
                  { error: "Scrappey failure", code: "CODE-0004" },
                  { status: 500 },
                ),
              ),
            hanging,
            seen,
            (target) =>
              Promise.resolve(
                target.pathname === "/robots.txt"
                  ? new Response("", { status: 404 })
                  : new Response(new Uint8Array([37, 80, 68, 70, 45]), {
                      headers: { "content-type": "application/pdf" },
                    }),
              ),
          ),
        );
      expect(result).toMatchObject({
        ok: false,
        directOnlyReason: "unsupported-content-type",
        directLane: { outcome: "unsupported-content-type" },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
          { mode: "request", ok: false },
        ],
      });
      expect(seen).toEqual(["browser", "request"]);
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("stops waiting for the quiet browser when our stand-in fetch reads a robots disallow (prod yM6fG744 20:43)", async () => {
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    const directPaths: string[] = [];
    const browserAborted = Promise.withResolvers<void>();
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://stand-in-robots-${crypto.randomUUID()}.test/land/offer`,
          laneFetch(
            () =>
              Promise.resolve(
                Response.json(
                  { error: "Scrappey failure", code: "CODE-0004" },
                  { status: 500 },
                ),
              ),
            (signal) => {
              onFixtureAbort(signal, () => browserAborted.resolve());
              return hanging(signal);
            },
            seen,
            (target) => {
              directPaths.push(target.pathname);
              return Promise.resolve(
                target.pathname === "/robots.txt"
                  ? new Response(
                      "User-agent: *\nAllow: /\nDisallow: /land/\n",
                      {
                        headers: { "content-type": "text/plain" },
                      },
                    )
                  : new Response("<main>should not be read</main>", {
                      headers: { "content-type": "text/html" },
                    }),
              );
            },
          ),
        );
      expect(result).toMatchObject({
        ok: false,
        directLane: {
          outcome: "robots-disallowed",
          robotsPolicy: { decision: "disallow-pattern" },
        },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
          { mode: "request", ok: false },
        ],
      });
      expect(seen).toEqual(["browser", "request"]);
      expect(directPaths).toEqual(["/robots.txt"]);
      await browserAborted.promise;
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("stops waiting for the quiet browser when robots.txt answers our stand-in fetch with a 5xx (prod yM6fG744 12-19)", async () => {
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    const directPaths: string[] = [];
    const browserAborted = Promise.withResolvers<void>();
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://stand-in-522-${crypto.randomUUID()}.test/page`,
          laneFetch(
            () =>
              Promise.resolve(
                Response.json(
                  { error: "Scrappey failure", code: "CODE-0004" },
                  { status: 500 },
                ),
              ),
            (signal) => {
              onFixtureAbort(signal, () => browserAborted.resolve());
              return hanging(signal);
            },
            seen,
            (target) => {
              directPaths.push(target.pathname);
              return Promise.resolve(
                new Response("origin down", { status: 522 }),
              );
            },
          ),
        );
      expect(result).toMatchObject({
        ok: false,
        directLane: {
          outcome: "robots-unavailable",
          robotsUnavailableReason: "server-error",
          robotsStatus: 522,
        },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
          { mode: "request", ok: false },
        ],
      });
      expect(directPaths).toEqual(["/robots.txt"]);
      await browserAborted.promise;
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("keeps waiting for the browser when the site answers our stand-in fetch with a refusal", async () => {
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    const directPaths: string[] = [];
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://stand-in-refused-${crypto.randomUUID()}.test/page`,
          laneFetch(
            () =>
              Promise.resolve(
                Response.json(
                  { error: "Scrappey failure", code: "CODE-0004" },
                  { status: 500 },
                ),
              ),
            () => browserAfterHedge("rendered by browser"),
            seen,
            (target) => {
              directPaths.push(target.pathname);
              return Promise.resolve(
                target.pathname === "/robots.txt"
                  ? new Response("", { status: 404 })
                  : new Response("Forbidden", { status: 403 }),
              );
            },
          ),
        );
      expect(result.ok && result.data.content).toContain("rendered by browser");
      expect(result).toMatchObject({
        scraperAttempts: [
          { mode: "browser", ok: true },
          { mode: "request", ok: false },
        ],
      });
      expect(result.ok && result.directLane).toBeUndefined();
      expect(seen).toEqual(["browser", "request"]);
      expect(directPaths).toEqual(["/robots.txt", "/page"]);
    } finally {
      list.mockRestore();
      restore();
    }
  });

  it("keeps a fast browser answer without starting request mode", async () => {
    const restore = withShortHedge();
    const seen: ScrapeAttempt["mode"][] = [];
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchRawHtml(
          `https://fast-${crypto.randomUUID()}.test/page`,
          laneFetch(
            () => page("request lane"),
            () => page("browser"),
            seen,
          ),
        );
      expect(result.ok && result.data.html).toContain("browser");
      expect(seen).toEqual(["browser"]);
    } finally {
      restore();
    }
  });

  it("keeps hedging after a supplier error in request mode", async () => {
    const restore = withShortHedge();
    const host = `browser-only-${crypto.randomUUID()}.test`;
    const seen: ScrapeAttempt["mode"][] = [];
    try {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const first = await service.fetchRawHtml(
        `https://${host}/a`,
        laneFetch(
          () =>
            Promise.resolve(
              Response.json(
                { error: "Scrappey failure", code: "CODE-0004" },
                { status: 500 },
              ),
            ),
          () => browserAfterHedge("browser"),
          seen,
        ),
      );
      expect(first.ok && first.data.html).toContain("browser");
      expect(seen).toEqual(["browser", "request"]);

      seen.length = 0;
      const second = await service.fetchRawHtml(
        `https://${host}/b`,
        laneFetch(() => page("request recovered"), hanging, seen),
      );
      expect(second.ok && second.data.html).toContain("request recovered");
      expect(seen).toEqual(["browser", "request"]);
    } finally {
      restore();
    }
  });

  it("cancels a quiet browser when the hedged request verifies 404 and logs refusal at info only", async () => {
    const restore = withShortHedge();
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const seen: ScrapeAttempt["mode"][] = [];
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const url = `https://missing-${crypto.randomUUID()}.test/gone`;
    const notFound = (): Promise<Response> =>
      Promise.resolve(
        Response.json(
          {
            solution: {
              verified: true,
              statusCode: 404,
              currentUrl: url,
              response: "<html><body>Not Found</body></html>",
            },
            timeElapsed: 420,
            data: "success",
          },
          { status: 200 },
        ),
      );
    const fixture = laneFetch(notFound, hanging, seen);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          fetchedUrl: url,
          statusCode: 404,
          content: "",
        },
      });
      expect(seen).toEqual(["browser", "request"]);
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[Fetch URL] Site returned a refusal",
        expect.objectContaining({
          failureStage: "target-status",
          targetStatusCode: 404,
          phases: [
            expect.objectContaining({
              mode: "browser",
              cancelledByHedge: true,
              deadlineFired: false,
            }),
            expect.objectContaining({
              mode: "request",
              failureStage: "target-status",
              targetStatusCode: 404,
            }),
          ],
        }),
      );
    } finally {
      scrape.mockRestore();
      error.mockRestore();
      info.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
      restore();
    }
  });

  it("remembers a verified 403 for that URL and still hedges on other paths", async () => {
    const restore = withShortHedge();
    const seen: ScrapeAttempt["mode"][] = [];
    const url = `https://waf-${crypto.randomUUID()}.test/page`;
    const forbidden = (): Promise<Response> =>
      Promise.resolve(
        Response.json(
          {
            solution: {
              verified: true,
              statusCode: 403,
              currentUrl: url,
              response: "<html><body>Forbidden</body></html>",
            },
            timeElapsed: 120,
            data: "success",
          },
          { status: 200 },
        ),
      );
    try {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const result = await service.fetchUrl(
        url,
        laneFetch(forbidden, () => browserAfterHedge("browser ok"), seen),
      );
      expect(result.ok && result.data.content).toContain("browser ok");
      expect(seen).toEqual(["browser", "request"]);

      seen.length = 0;
      const sameUrl = await service.fetchRawHtml(
        url,
        laneFetch(forbidden, () => browserAfterHedge("browser ok"), seen),
      );
      expect(sameUrl.ok && sameUrl.data.html).toContain("browser ok");
      expect(seen).toEqual(["browser"]);

      seen.length = 0;
      const otherPath = await service.fetchRawHtml(
        `${url}/other`,
        laneFetch(() => page("request lane"), hanging, seen),
      );
      expect(otherPath.ok && otherPath.data.html).toContain("request lane");
      expect(seen).toEqual(["browser", "request"]);
    } finally {
      restore();
    }
  });

  it("cancels a quiet browser when the hedged request verifies Cloudflare origin TLS 526 (prod yM6fG744NllD3z5M)", async () => {
    const restore = withShortHedge();
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const seen: ScrapeAttempt["mode"][] = [];
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const url = `https://invalid-cert-${crypto.randomUUID()}.test/page`;
    const invalidSsl = (): Promise<Response> =>
      Promise.resolve(
        Response.json(
          {
            solution: {
              verified: true,
              statusCode: 526,
              currentUrl: url,
              response: "<html><body>Invalid SSL certificate</body></html>",
            },
            timeElapsed: 2170,
            data: "success",
          },
          { status: 200 },
        ),
      );
    const fixture = laneFetch(invalidSsl, hanging, seen);
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: {
          fetchedUrl: url,
          statusCode: 526,
          content: "",
        },
      });
      expect(seen).toEqual(["browser", "request"]);
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[Fetch URL] Site returned a refusal",
        expect.objectContaining({
          failureStage: "target-status",
          targetStatusCode: 526,
          phases: [
            expect.objectContaining({
              mode: "browser",
              cancelledByHedge: true,
              deadlineFired: false,
            }),
            expect.objectContaining({
              mode: "request",
              failureStage: "target-status",
              targetStatusCode: 526,
            }),
          ],
        }),
      );
    } finally {
      scrape.mockRestore();
      error.mockRestore();
      info.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
      restore();
    }
  });

  it.each([
    { path: "/v1", redirect: false, status: 403, reuse: true },
    { path: "/", redirect: true, status: 404, reuse: true },
    { path: "/v1", redirect: true, status: 404, reuse: false },
    { path: "/?id=fixture", redirect: true, status: 404, reuse: false },
  ])(
    "reuses request mode ($reuse) when a missing browser status is followed by a verified $status for $path, redirect=$redirect",
    async ({ path, redirect, status, reuse }) => {
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      const seen: ScrapeAttempt["mode"][] = [];
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      const url = `https://missing-status-${crypto.randomUUID()}.test${path}`;
      const missingStatusBrowser = (): Promise<Response> =>
        Promise.resolve(
          Response.json(
            {
              solution: {
                verified: true,
                currentUrl: url,
                response: "<html><body></body></html>",
              },
              timeElapsed: 1200,
              data: "success",
            },
            { status: 200 },
          ),
        );
      const verifiedRequest = (): Promise<Response> =>
        Promise.resolve(
          Response.json(
            {
              solution: {
                verified: true,
                statusCode: status,
                currentUrl: redirect
                  ? "https://destination.example.test/"
                  : url,
                response: "<html><body>Fixture refusal</body></html>",
              },
              timeElapsed: 400,
              data: "success",
            },
            { status: 200 },
          ),
        );
      const fixture = laneFetch(verifiedRequest, missingStatusBrowser, seen);
      const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
        fetchUrl(target, fixture),
      );
      try {
        const first = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(first).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: { fetchedUrl: url, statusCode: status, content: "" },
        });
        expect(seen).toEqual(["browser", "request"]);
        // The statusless browser page was held aside; the verified status is
        // the outcome (prod KJUjRJn0), logged as the site's refusal.
        expect(error).not.toHaveBeenCalled();

        seen.length = 0;

        const second = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(second).toMatchObject({
          success: true,
          isErrorResponse: true,
          data: { fetchedUrl: url, statusCode: status, content: "" },
        });
        expect(seen).toEqual(reuse ? ["request"] : ["browser", "request"]);
        expect(error).not.toHaveBeenCalled();
      } finally {
        scrape.mockRestore();
        error.mockRestore();
        info.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
      }
    },
  );

  it("finishes reading a response body whose HTTP 200 headers arrive right before the headers deadline", async () => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    const storage = getStorageAdapter();
    const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
    const write = spyOn(storage, "uploadFile").mockImplementation(() =>
      Promise.reject(new Error("Fixture cache disabled")),
    );
    const originalRequestDeadline = service.REQUEST_MODE_DEADLINE_MS;
    const originalBodyGrace = service.BODY_READ_GRACE_MS;
    Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
      value: 35,
      configurable: true,
    });
    Object.defineProperty(service, "BODY_READ_GRACE_MS", {
      value: 150,
      configurable: true,
    });
    const url = `https://github.com/org/repo/raw/${crypto.randomUUID()}.txt`;
    const bodyText = JSON.stringify({
      data: "success",
      solution: {
        currentUrl: url,
        response: "<main>Completed after headers arrived near deadline</main>",
        statusCode: 200,
        verified: true,
      },
      timeElapsed: 45,
    });
    const fixture = Object.assign(
      async (
        ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
      ): Promise<Response> => {
        // Headers arrive 20 ms into the 35 ms deadline (only 15 ms remaining).
        await Bun.sleep(20);
        const signal = init?.signal;
        return new Response(
          new ReadableStream<Uint8Array>({
            start(controller): void {
              const onAbort = (): void => {
                controller.error(
                  signal?.reason instanceof Error
                    ? signal.reason
                    : new DOMException(
                        "The operation timed out.",
                        "TimeoutError",
                      ),
                );
              };
              onFixtureAbort(signal, onAbort);
              // Body completes 40 ms after headers (past the 35 ms headers
              // deadline, well within the 150 ms body-read grace).
              setTimeout(() => {
                signal?.removeEventListener("abort", onAbort);
                if (!signal?.aborted) {
                  controller.enqueue(new TextEncoder().encode(bodyText));
                  controller.close();
                }
              }, 40);
            },
          }),
          { status: 200, headers: { "content-type": "application/json" } },
        );
      },
      { preconnect: globalThis.fetch.preconnect },
    );
    try {
      const result = await service.fetchUrl(url, fixture);
      expect(result).toMatchObject({
        ok: true,
        data: {
          statusCode: 200,
          content: "Completed after headers arrived near deadline",
        },
      });
    } finally {
      Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
        value: originalRequestDeadline,
        configurable: true,
      });
      Object.defineProperty(service, "BODY_READ_GRACE_MS", {
        value: originalBodyGrace,
        configurable: true,
      });
      list.mockRestore();
      write.mockRestore();
    }
  });

  it.each([
    { subscription: "before abort", lateSubscription: false },
    { subscription: "after abort", lateSubscription: true },
  ])(
    "reports proxyBodyRead deadline when the stalled body subscribes $subscription",
    async ({ lateSubscription }) => {
      const service = FetchUrlContentRepository.getFetchUrlService();
      const storage = getStorageAdapter();
      const list = spyOn(storage, "listFilesByThread").mockResolvedValue([]);
      const write = spyOn(storage, "uploadFile").mockImplementation(() =>
        Promise.reject(new Error("Fixture cache disabled")),
      );
      const originalRequestDeadline = service.REQUEST_MODE_DEADLINE_MS;
      const originalBrowserDeadline = service.BROWSER_DEADLINE_MS;
      const originalBodyGrace = service.BODY_READ_GRACE_MS;
      Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
        value: 25,
        configurable: true,
      });
      Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
        value: 25,
        configurable: true,
      });
      // Our own fetch reads the same stalled body.
      const originalDirectDeadline = service.DIRECT_DEADLINE_MS;
      Object.defineProperty(service, "DIRECT_DEADLINE_MS", {
        value: 25,
        configurable: true,
      });
      Object.defineProperty(service, "BODY_READ_GRACE_MS", {
        value: 40,
        configurable: true,
      });
      const url = `https://github.com/org/repo/raw/${crypto.randomUUID()}.txt`;
      const fixture = Object.assign(
        async (
          ...[, init]: [input: RequestInfo | URL, init?: RequestInit]
        ): Promise<Response> => {
          // Headers at once: after a wait, a slow machine passes the deadline
          // before the body listens for it, and the body never ends.
          await Promise.resolve();
          const signal = init?.signal;
          return new Response(
            new ReadableStream<Uint8Array>({
              async start(controller): Promise<void> {
                if (lateSubscription) {
                  // Force the missed-event ordering without relying on timer delays.
                  await new Promise<void>((resolve) =>
                    onFixtureAbort(signal, resolve),
                  );
                }
                onFixtureAbort(signal, () => {
                  controller.error(
                    signal?.reason instanceof Error
                      ? signal.reason
                      : new DOMException(
                          "The operation timed out.",
                          "TimeoutError",
                        ),
                  );
                });
              },
            }),
            { status: 200, headers: { "content-type": "application/json" } },
          );
        },
        { preconnect: globalThis.fetch.preconnect },
      );
      try {
        const result = await service.fetchUrl(url, fixture);
        expect(result).toMatchObject({
          ok: false,
          failureStage: "proxy-body",
          proxyBodyRead: "deadline",
          deadlineFired: true,
        });
      } finally {
        Object.defineProperty(service, "DIRECT_DEADLINE_MS", {
          value: originalDirectDeadline,
          configurable: true,
        });
        Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
          value: originalRequestDeadline,
          configurable: true,
        });
        Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
          value: originalBrowserDeadline,
          configurable: true,
        });
        Object.defineProperty(service, "BODY_READ_GRACE_MS", {
          value: originalBodyGrace,
          configurable: true,
        });
        list.mockRestore();
        write.mockRestore();
      }
    },
  );

  it("counts a scraper caller error for curl and warns for our clients", async () => {
    // Prod KNanWBxhB-EYYNPO: curl asked for http://localtest.me (a public
    // name for 127.0.0.1); the scraper answered 400 and so did we.
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const fixture = proxyResponse(() =>
      Response.json({ error: "Invalid url" }, { status: 400 }),
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((input) =>
      fetchUrl(input, fixture),
    );
    const { t } = scopedTranslation.scopedT("en-US");
    const run = async (userAgent: string) => {
      const logger = createEndpointLogger(false, "en-US");
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
      const request = new NextRequest(
        "https://example.test/api/en-US/vibe/agent/fetch-url-content",
        { headers: { "user-agent": userAgent, cookie: "lead_id=fixture" } },
      );
      setHttpSecurityContext(logger, request.headers, undefined, request);
      const result = await FetchUrlContentRepository.fetchUrl(
        `http://localtest.me/${crypto.randomUUID()}`,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.BAD_REQUEST,
      });
      return { info, warn };
    };
    try {
      const curl = await run("curl/8.22.0");
      expect(curl.warn).not.toHaveBeenCalledWith(
        "Fetch URL error",
        expect.anything(),
      );
      expect(curl.info).toHaveBeenCalledWith(
        OperationalOutcome.HTTP_TOOL_REQUEST_REJECTED,
        expect.objectContaining({ isCallerError: true }),
      );
      const app = await run("okhttp/4.12.0");
      expect(app.warn).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({ isCallerError: true }),
      );
    } finally {
      scrape.mockRestore();
      list.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
    }
  });

  it("keeps both lane receipts on recovered CODE-0053 failures and remembers the host as quiet-browser", async () => {
    const restore = withShortHedge();
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const write = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
      () => Promise.reject(new Error("Fixture cache disabled")),
    );
    // The page's clock stands still: a lane's deadline is the mode's own, never
    // cut by what a slow machine used before the lane started.
    const clock = spyOn(performance, "now").mockReturnValue(1_000);
    const host = `recovered-code53-${crypto.randomUUID()}.test`;
    const firstUrl = `https://${host}/first`;
    const secondUrl = `https://${host}/second`;
    const sessionId = crypto.randomUUID();
    const seen: ScrapeAttempt["mode"][] = [];
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");

    let currentUrl = firstUrl;
    const fixture = laneFetch(
      async () => {
        await Bun.sleep(25);
        return Response.json(
          {
            data: "success",
            timeElapsed: 18,
            solution: {
              currentUrl,
              response: "<main>Recovered page content</main>",
              statusCode: 200,
              verified: true,
            },
          },
          { headers: { "x-request-id": "fixture-success-request" } },
        );
      },
      async (signal) => {
        // The sibling page's browser never answers: nothing but the host memory
        // starts its request lane.
        if (currentUrl === secondUrl) {
          return hanging(signal);
        }
        // Stay quiet past the 5 ms hedge mark, then fail with CODE-0053 407.
        await Bun.sleep(15);
        return Response.json(
          {
            data: "error",
            session: sessionId,
            error: "CODE-0053",
            timeElapsed: 14,
            solution: { verified: false, statusCode: 407 },
          },
          { status: 500 },
        );
      },
      seen,
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    try {
      const first = await FetchUrlContentRepository.fetchUrl(
        firstUrl,
        undefined,
        logger,
        t,
        rootlessToolExecutionContext(),
      );
      expect(first.success).toBe(true);
      expect(seen).toEqual(["browser", "request"]);
      expect(error).toHaveBeenCalledTimes(1);
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          provider: "scrappey",
          recovered: true,
          recoveredBy: "request",
          scraperMode: "browser",
          startedAt: expect.any(String),
          deadlineMs: service.BROWSER_DEADLINE_MS,
          deadlineFired: false,
          failureStage: "proxy-status",
          failureKind: "proxy-authentication",
          upstreamStatus: 500,
          targetStatusCode: 407,
          solutionVerified: false,
          proxyErrorCode: "CODE-0053",
          proxyBodyStatus: "error",
          proxyBodyRead: "complete",
          proxyReportedElapsedMs: 14,
          otherAttemptsAtStart: expect.any(Number),
          otherAttemptsAtFinish: expect.any(Number),
          providerStepEvidence: expect.objectContaining({
            command: "request.get",
            requestTypeField: "omitted",
          }),
          laneMemory: "none",
          requestModePreference: expect.objectContaining({ saved: true }),
          recoveryLane: expect.objectContaining({
            mode: "request",
            solutionVerified: true,
            targetStatusCode: 200,
            targetUrlRelation: "same-url",
            supplierRequestId: "fixture-success-request",
          }),
          targetHost: host,
        }),
      );
      const scraperRecovery = error.mock.calls[0]?.[1];
      const { evidence } = takeOccurrenceEvidence([scraperRecovery]);
      expect(evidence).toMatchObject({
        failedAttemptCount: 1,
        failedMode: "browser",
        failedPool: "normal",
        failedStage: "proxy-status",
        failedProxyCode: "CODE-0053",
        failedUpstreamStatus: 500,
        failedElapsedMs: expect.any(Number),
        failedSupplierElapsedMs: 14,
        failedSupplierSession: "returned",
        failedSupplierSessionId: sessionId,
        recoveredBy: "request",
        recoveredElapsedMs: expect.any(Number),
        recoveredSupplierRequestId: "fixture-success-request",
        recoveredTargetUrlRelation: "same-url",
        verifiedTargetStatus: 200,
        requestPreferenceSaved: true,
      });

      // The sibling page on the same host must start both lanes via the
      // quiet-browser-host memory: its quiet mark never falls.
      withoutHedge();
      currentUrl = secondUrl;
      seen.length = 0;
      const toolCallId = `quiet-sibling-${crypto.randomUUID()}`;
      const second = await FetchUrlContentRepository.fetchUrl(
        secondUrl,
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      expect(second.success).toBe(true);
      expect(seen).toEqual(["browser", "request"]);
      expect(takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId })).toMatchObject({
        winningLane: "request",
        laneMemory: "quiet-browser-host",
      });
    } finally {
      scrape.mockRestore();
      error.mockRestore();
      info.mockRestore();
      list.mockRestore();
      write.mockRestore();
      clock.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
      restore();
    }
  });

  it("starts both lanes on a host whose browser lane reports no status (prod 12-19 ntfy polls)", async () => {
    const service = FetchUrlContentRepository.getFetchUrlService();
    const host = `poll-${crypto.randomUUID()}.example.test`;
    const seen: string[] = [];
    const fixture: typeof fetch = Object.assign(
      async (
        ...[input, init]: [input: RequestInfo | URL, init?: RequestInit]
      ) => {
        const body = typeof init?.body === "string" ? init.body : "";
        const url = String(input);
        if (!url.includes("scrappey")) {
          return new Response("", { status: 404 });
        }
        const target = /"url":"([^"]+)"/.exec(body)?.[1] ?? "";
        const requestMode = body.includes('"requestType"');
        seen.push(requestMode ? "request" : "browser");
        return Response.json({
          data: "success",
          solution: requestMode
            ? {
                currentUrl: target,
                statusCode: 200,
                verified: true,
                response: '{"event":"open"}',
              }
            : // The browser lane's page without the site's status.
              { currentUrl: target, verified: true, response: "<html></html>" },
        });
      },
      { preconnect: fetch.preconnect },
    );
    const first = await service.fetchUrl(
      `https://${host}/topic/json?since=1`,
      fixture,
    );
    expect(first.ok).toBe(true);
    expect(seen).toEqual(["browser", "request"]);
    // A new ?since= is a new URL; the host memory still applies.
    const second = await service.fetchUrl(
      `https://${host}/topic/json?since=2`,
      fixture,
    );
    expect(second.ok).toBe(true);
    if (second.ok) {
      expect(second.laneMemory).toBe("quiet-browser-host");
    }
  });

  it.each(["deadline", "CODE-0002"])(
    "keeps the recovery receipt when the hedged request fails with %s",
    async (failure) => {
      const restore = withShortHedge();
      const apiKey = agentEnv.SCRAPPEY_API_KEY;
      agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
      const service = FetchUrlContentRepository.getFetchUrlService();
      const fetchUrl = service.fetchUrl.bind(service);
      const originalRequestDeadline = service.REQUEST_MODE_DEADLINE_MS;
      Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
        value: 20,
        configurable: true,
      });
      const list = spyOn(
        getStorageAdapter(),
        "listFilesByThread",
      ).mockResolvedValue([]);
      const write = spyOn(getStorageAdapter(), "uploadFile").mockImplementation(
        () => Promise.reject(new Error("Fixture cache disabled")),
      );
      const host = `recovered-deadline-${crypto.randomUUID()}.test`;
      const url = `https://${host}/repo`;
      const logger = createEndpointLogger(false, "en-US");
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const { t } = scopedTranslation.scopedT("en-US");
      const requestSettled = Promise.withResolvers<void>();
      const fixture: typeof fetch = Object.assign(
        async (...[, init]: [input: RequestInfo | URL, init?: RequestInit]) => {
          const isRequest =
            typeof init?.body === "string" &&
            init.body.includes('"requestType":"request"');
          if (isRequest) {
            try {
              if (failure === "deadline") {
                return await hanging(init?.signal);
              }
              return Response.json(
                {
                  data: "error",
                  error: "CODE-0002",
                  solution: { verified: false, statusCode: 202 },
                },
                { status: 500 },
              );
            } finally {
              // Let the service record the request failure before the browser wins.
              setImmediate(requestSettled.resolve);
            }
          }
          await requestSettled.promise;
          return Response.json({
            data: "success",
            timeElapsed: 40,
            solution: {
              currentUrl: url,
              response: "<main>Browser recovered page</main>",
              statusCode: 200,
              verified: true,
            },
          });
        },
        { preconnect: fetch.preconnect },
      );
      const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
        fetchUrl(target, fixture),
      );
      try {
        const result = await FetchUrlContentRepository.fetchUrl(
          url,
          undefined,
          logger,
          t,
          rootlessToolExecutionContext(),
        );
        expect(result.success).toBe(true);
        expect(error).toHaveBeenCalledWith(
          "Fetch URL error",
          expect.objectContaining({
            provider: "scrappey",
            recovered: true,
            recoveredBy: "browser",
            scraperMode: "request",
            startedAt: expect.any(String),
            deadlineMs: 20,
            ...(failure === "deadline"
              ? {
                  deadlineFired: true,
                  failureStage: "proxy-headers",
                  failureKind: "deadline",
                  isTimeout: true,
                }
              : {
                  deadlineFired: false,
                  failureStage: "proxy-status",
                  failureKind: "http-500-CODE-0002",
                  proxyErrorCode: "CODE-0002",
                  targetStatusCode: 202,
                  isTimeout: false,
                }),
            otherAttemptsAtStart: expect.any(Number),
            otherAttemptsAtFinish: expect.any(Number),
            providerStepEvidence: expect.objectContaining({
              command: "request.get",
              requestTypeField: "request",
              ...(failure === "deadline" && {
                peerHeadersDuringAttempt: expect.objectContaining({
                  browser: expect.any(Number),
                  request: expect.any(Number),
                }),
              }),
            }),
            recoveryLane: expect.objectContaining({
              mode: "browser",
              solutionVerified: true,
              targetStatusCode: 200,
              targetUrlRelation: "same-url",
            }),
            targetHost: host,
          }),
        );
      } finally {
        Object.defineProperty(service, "REQUEST_MODE_DEADLINE_MS", {
          value: originalRequestDeadline,
          configurable: true,
        });
        scrape.mockRestore();
        error.mockRestore();
        info.mockRestore();
        list.mockRestore();
        write.mockRestore();
        agentEnv.SCRAPPEY_API_KEY = apiKey;
        restore();
      }
    },
  );

  it("attributes concurrent browser wait after a non-terminal request refusal to Scrappey rather than ownMs", async () => {
    const restore = withShortHedge();
    const apiKey = agentEnv.SCRAPPEY_API_KEY;
    agentEnv.SCRAPPEY_API_KEY = "test-scrappey-key";
    const service = FetchUrlContentRepository.getFetchUrlService();
    const fetchUrl = service.fetchUrl.bind(service);
    const originalBrowserDeadline = service.BROWSER_DEADLINE_MS;
    Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
      value: 120,
      configurable: true,
    });
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const url = `https://slow-refusal-${crypto.randomUUID()}.test/page`;
    const toolCallId = `refusal-span-${crypto.randomUUID()}`;
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const { t } = scopedTranslation.scopedT("en-US");
    const seen: ScrapeAttempt["mode"][] = [];
    const fixture = laneFetch(
      async () => {
        await Bun.sleep(10);
        return Response.json({
          data: "success",
          timeElapsed: 8,
          solution: {
            currentUrl: url,
            response: "<html><body>Unprocessable</body></html>",
            statusCode: 422,
            verified: true,
          },
        });
      },
      hanging,
      seen,
    );
    const scrape = spyOn(service, "fetchUrl").mockImplementation((target) =>
      fetchUrl(target, fixture),
    );
    try {
      const result = await FetchUrlContentRepository.fetchUrl(
        url,
        undefined,
        logger,
        t,
        { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
      );
      expect(result).toMatchObject({
        success: true,
        isErrorResponse: true,
        data: { statusCode: 422, fetchedUrl: url },
      });
      expect(seen).toEqual(["browser", "request"]);
      const lanes = takeFetchUrlTurnTiming({ threadId: undefined, callerToolCallId: toolCallId });
      expect(lanes).toMatchObject({
        winningLane: "request",
        siteRefusalStatus: 422,
        // A failed losing lane says how it failed (prod 12-19 WRymB-Jor8P6Wzxp).
        otherLane: {
          mode: "browser",
          outcome: "failed",
        },
      });
      // The browser sat until its deadline after the request had its 422.
      const browserMs = lanes?.otherLane?.elapsedMs;
      if (lanes === undefined || browserMs === undefined) {
        expect.unreachable("browser lane time missing");
      }
      expect(browserMs).toBeGreaterThanOrEqual(100);
      // However slow this machine is, that wait is never counted as ours.
      expect(lanes.ownMs).toBeLessThanOrEqual(
        Math.max(0, lanes.fetchMs - browserMs),
      );
    } finally {
      Object.defineProperty(service, "BROWSER_DEADLINE_MS", {
        value: originalBrowserDeadline,
        configurable: true,
      });
      scrape.mockRestore();
      error.mockRestore();
      info.mockRestore();
      list.mockRestore();
      agentEnv.SCRAPPEY_API_KEY = apiKey;
      restore();
    }
  });
});

it("names a site's expired certificate as the answer when the scraper lanes failed and our own fetch refused the certificate", async () => {
  const apiKey = agentEnv.SCRAPPEY_API_KEY;
  agentEnv.SCRAPPEY_API_KEY = "local-proxy-fixture";
  const service = FetchUrlContentRepository.getFetchUrlService();
  const fetchUrl = service.fetchUrl.bind(service);
  service.clearScrappeyAccountHold();
  const list = spyOn(
    getStorageAdapter(),
    "listFilesByThread",
  ).mockResolvedValue([]);
  const fixture: typeof fetch = Object.assign(
    async (input: RequestInfo | URL) => {
      const target = String(input);
      if (target.startsWith("https://publisher.scrappey.com/")) {
        return Response.json(
          { data: "error", error: "CODE-0031" },
          { status: 500 },
        );
      }
      if (target.endsWith("/robots.txt")) {
        return new Response("", { status: 404 });
      }
      const failure = new TypeError("fetch failed");
      Object.assign(failure, { code: "CERT_HAS_EXPIRED" });
      throw failure;
    },
    { preconnect: fetch.preconnect },
  );
  const scrape = spyOn(service, "fetchUrl").mockImplementation((url) =>
    fetchUrl(url, fixture),
  );
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const url = `https://expired-certificate.example.test/${crypto.randomUUID()}`;
  const context = rootlessToolExecutionContext();
  context.callerToolCallId = `expired-certificate-${crypto.randomUUID()}`;
  try {
    const result = await FetchUrlContentRepository.fetchUrl(
      url,
      undefined,
      logger,
      t,
      context,
    );
    expect(result).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: {
        fetchedUrl: url,
        content: "",
        message: expect.stringContaining("secure connection"),
      },
    });
    expect(error).not.toHaveBeenCalled();
    expect(info).toHaveBeenCalledWith(
      "[Fetch URL] Site returned a refusal",
      expect.objectContaining({
        directLane: expect.objectContaining({
          outcome: "transport-error",
          transportError: { name: "TypeError", code: "CERT_HAS_EXPIRED" },
        }),
        failureKind: "tls",
      }),
    );
  } finally {
    error.mockRestore();
    info.mockRestore();
    scrape.mockRestore();
    list.mockRestore();
    agentEnv.SCRAPPEY_API_KEY = apiKey;
  }
});

describe("Early direct probe", () => {
  const enable = (on: boolean): void => {
    Object.defineProperty(
      FetchUrlContentRepository.getFetchUrlService(),
      "EARLY_DIRECT_PROBE",
      { value: on, configurable: true },
    );
  };
  const directPage = (body: string) => (target: URL) =>
    Promise.resolve(
      target.pathname === "/robots.txt"
        ? new Response("User-agent: *\nAllow: /\n", {
            headers: { "content-type": "text/plain" },
          })
        : new Response(body, {
            headers: { "content-type": "text/html; charset=utf-8" },
          }),
    );

  it("answers an ordinary page from our own fetch at once and cancels the quiet browser", async () => {
    enable(true);
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    const browserAborted = Promise.withResolvers<void>();
    const text = "An ordinary article sentence about something. ".repeat(20);
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://early-${crypto.randomUUID()}.test/article`,
          laneFetch(
            () => Promise.reject(new Error("request lane must not start")),
            (signal) => {
              onFixtureAbort(signal, () => browserAborted.resolve());
              return hanging(signal);
            },
            seen,
            directPage(`<main><p>${text}</p></main>`),
          ),
        );
      expect(result).toMatchObject({
        ok: true,
        directLane: { outcome: "recovered", status: 200 },
        scraperAttempts: [
          { mode: "browser", ok: false, cancelledByHedge: true },
        ],
      });
      expect(seen).toEqual(["browser"]);
      await browserAborted.promise;
    } finally {
      enable(false);
      list.mockRestore();
    }
  });

  it("leaves a script shell with almost no text to the browser lane", async () => {
    enable(true);
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const seen: ScrapeAttempt["mode"][] = [];
    try {
      const result =
        await FetchUrlContentRepository.getFetchUrlService().fetchUrl(
          `https://early-shell-${crypto.randomUUID()}.test/app`,
          laneFetch(
            () => Promise.reject(new Error("request lane must not start")),
            () => browserAfterHedge("Rendered by the browser"),
            seen,
            directPage(
              '<html><body><div id="root"></div><script src="/app.js"></script></body></html>',
            ),
          ),
        );
      expect(result.ok && result.data.content).toContain(
        "Rendered by the browser",
      );
      expect(result).not.toMatchObject({
        directLane: { outcome: "recovered" },
      });
      expect(seen).toEqual(["browser"]);
    } finally {
      enable(false);
      list.mockRestore();
    }
  });

  it("goes straight to the premium pool when our own fetch met a challenge, and remembers the host when only the browser passes it (prod 01WZYSiY_a6BbeGc civitai)", async () => {
    enable(true);
    const restore = withShortHedge();
    const list = spyOn(
      getStorageAdapter(),
      "listFilesByThread",
    ).mockResolvedValue([]);
    const host = `early-challenge-${crypto.randomUUID()}.test`;
    const lanes: string[] = [];
    let premiumPasses = false;
    const fixture: typeof fetch = Object.assign(
      async (
        ...[input, init]: [input: RequestInfo | URL, init?: RequestInit]
      ) => {
        const target = new URL(String(input));
        if (target.hostname !== "publisher.scrappey.com") {
          return new Response("<html>Just a moment...</html>", {
            status: target.pathname === "/robots.txt" ? 404 : 403,
            headers: { "cf-mitigated": "challenge" },
          });
        }
        const body = String(init?.body);
        if (!body.includes('"requestType":"request"')) {
          lanes.push("browser");
          return premiumPasses
            ? hanging(init?.signal)
            : browserAfterHedge("Behind the challenge");
        }
        lanes.push(
          body.includes('"premiumProxy":true') ? "premium" : "request",
        );
        return premiumPasses
          ? page("Premium page")
          : Response.json(
              {
                data: "error",
                error:
                  "Cloudflare was not solved on requestType request, cookies invalid, solve again: CODE-0004",
                solution: { verified: false },
              },
              { status: 500 },
            );
      },
      { preconnect: fetch.preconnect },
    );
    const service = FetchUrlContentRepository.getFetchUrlService();
    try {
      expect(
        await service.fetchUrl(`https://${host}/one`, fixture),
      ).toMatchObject({ ok: true });
      expect(lanes).toEqual(["browser", "premium"]);
      expect(
        await service.fetchUrl(`https://${host}/two`, fixture),
      ).toMatchObject({
        ok: true,
        laneMemory: "browser-host",
      });
      expect(lanes).toEqual(["browser", "premium", "browser"]);

      premiumPasses = true;
      lanes.length = 0;
      expect(
        await service.fetchUrl(`https://other-${host}/one`, fixture),
      ).toMatchObject({ ok: true });
      expect(lanes).toEqual(["browser", "premium"]);
    } finally {
      restore();
      enable(false);
      list.mockRestore();
    }
  });
});

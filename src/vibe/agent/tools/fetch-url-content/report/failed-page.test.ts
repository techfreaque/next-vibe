import { expect, it, mock, spyOn } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";

import type { DirectLaneEvidence } from "../direct-fetch";
import { scopedTranslation } from "../i18n";
import { describeSupplierError } from "../scrappey-envelope";
import { FetchUrlService } from "../scraper/service";
import type { FetchUrlOutcome, ScrapeAttempt } from "../scraper/types";
import { reportFailedPage } from "./failed-page";

const { t } = scopedTranslation.scopedT(defaultLocale);
const url = "https://example.test/article";
const browser: ScrapeAttempt = {
  mode: "browser",
  ok: false,
  startedAt: "2026-12-30T12:00:00Z",
  elapsedMs: 1,
  deadlineMs: 50_000,
  deadlineFired: false,
};
const deadline: ScrapeAttempt = {
  ...browser,
  failureStage: "proxy-headers",
  deadlineFired: true,
};
const directRefusal: DirectLaneEvidence = {
  outcome: "http-status",
  phase: "target-body",
  robotsStatus: 200,
  status: 403,
  deadlineMs: 25_000,
  elapsedMs: 100,
};

async function report(
  result: Extract<FetchUrlOutcome, { ok: false }>,
  phases: ScrapeAttempt[],
  fetchService = new FetchUrlService(),
) {
  const rememberChallenge = spyOn(
    fetchService.memory,
    "rememberChallengeWall",
  ).mockResolvedValue(undefined);
  const logger = createEndpointLogger(false, defaultLocale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const recordLaneTiming = mock();
  const response = await reportFailedPage({
    result,
    phases,
    fetchService,
    url,
    startedAt: Date.now(),
    targetHost: "example.test",
    requestedPathTag: undefined,
    requestedUrlTag: undefined,
    toolCallTag: undefined,
    scrapeCallerContext: {
      hasAssistantTurn: false,
      hasToolMessage: false,
      assistantTurnTag: null,
      toolMessageTag: null,
      headless: false,
      relayReceiver: false,
      subAgent: false,
    },
    lastCompletedLane: phases.at(-1),
    recordLaneTiming,
    logger,
    t,
    toolExecutionContext: rootlessToolExecutionContext(),
    caller: undefined,
    locale: defaultLocale,
  });
  return { response, error, info, recordLaneTiming, rememberChallenge };
}

function cause(failureStage: string, failureKind: string) {
  return expect.objectContaining({
    failureStage,
    failureKind,
    occurrenceEvidence: expect.objectContaining({ failureStage, failureKind }),
  });
}

it("reports a verified site 503 and retains the independent browser deadline", async () => {
  const verified503: ScrapeAttempt = {
    ...browser,
    mode: "request",
    failureStage: "target-status",
    upstreamStatus: 200,
    targetStatusCode: 503,
    solutionVerified: true,
  };
  const { response, error, info, recordLaneTiming } = await report(
    { ...verified503, ok: false, error: "Site unavailable" },
    [deadline, verified503],
  );
  expect(response).toMatchObject({
    success: true,
    isErrorResponse: true,
    data: { statusCode: 503, content: "" },
  });
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    "Fetch URL error",
    cause("proxy-headers", "deadline"),
  );
  expect(info).toHaveBeenCalledWith(
    "[Fetch URL] Site returned a refusal",
    cause("target-status", "http-503"),
  );
  expect(recordLaneTiming).toHaveBeenCalledWith(verified503, "request", 503, true);
});

it.each([
  { siteMs: 33_118, status: 502, errors: 0 },
  { siteMs: 4000, status: 502, errors: 1 },
  { siteMs: 33_118, status: 403, errors: 1 },
])(
  "counts a silent lane as the supplier's fault unless the site failed slower ($status after $siteMs ms)",
  async ({ siteMs, status, errors }) => {
    const answered: ScrapeAttempt = {
      ...browser,
      failureStage: "target-status",
      upstreamStatus: 200,
      targetStatusCode: status,
      solutionVerified: true,
      proxyReportedElapsedMs: siteMs,
    };
    const silent: ScrapeAttempt = {
      ...deadline,
      mode: "request",
      elapsedMs: 25_001,
      deadlineMs: 25_000,
    };
    const { response, error, info } = await report(
      { ...silent, ok: false, error: "Request timed out", isTimeout: true },
      [answered, silent],
    );
    expect(response).toMatchObject({
      success: true,
      data: { statusCode: status },
    });
    expect(error).toHaveBeenCalledTimes(errors);
    expect(info).toHaveBeenCalledWith(
      "[Fetch URL] Site returned a refusal",
      cause("target-status", `http-${status}`),
    );
  },
);

it.each([true, false])(
  "reports a direct 403 beside a supplier challenge (explicit challenge: %s)",
  async (explicitChallenge) => {
    const request: ScrapeAttempt = {
      ...browser,
      mode: "request",
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0004",
      providerStepEvidence: {
        command: "request.get",
        requestTypeField: "request",
        supplierError: describeSupplierError(
          explicitChallenge ? "Cloudflare was not solved" : "Invalid command",
        ),
      },
    };
    const { response, error, info, rememberChallenge } = await report(
      {
        ...request,
        ok: false,
        error: "Supplier error",
        directLane: { ...directRefusal, challengeMarker: "cloudflare-challenge" },
      },
      [deadline, request],
    );
    expect(response).toMatchObject({
      success: true,
      isErrorResponse: true,
      data: { statusCode: 403 },
    });
    expect(error).toHaveBeenCalledTimes(1);
    expect(error).toHaveBeenCalledWith(
      "Fetch URL error",
      explicitChallenge
        ? cause("proxy-headers", "deadline")
        : cause("proxy-status", "http-500-CODE-0004"),
    );
    expect(info).toHaveBeenCalledWith(
      "[Fetch URL] Site returned a refusal",
      cause("target-status", "http-403"),
    );
    expect(rememberChallenge).toHaveBeenCalledTimes(explicitChallenge ? 1 : 0);
  },
);

it.each([true, false])(
  "treats a provisional 403 as a site answer only for the corroborated attempt (statusless sibling: %s)",
  async (statuslessSibling) => {
    const provisional: ScrapeAttempt = {
      ...browser,
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0002",
      targetStatusCode: 403,
      solutionVerified: false,
    };
    const statusless: ScrapeAttempt = {
      ...provisional,
      mode: "request",
      targetStatusCode: undefined,
    };
    const { response, error, info } = await report(
      {
        ...(statuslessSibling ? statusless : provisional),
        ok: false,
        error: "Supplier error",
        directLane: directRefusal,
      },
      statuslessSibling ? [provisional, statusless] : [provisional],
    );
    expect(response).toMatchObject({ success: true, data: { statusCode: 403 } });
    expect(error).toHaveBeenCalledTimes(statuslessSibling ? 1 : 0);
    if (statuslessSibling) {
      expect(error).toHaveBeenCalledWith(
        "Fetch URL error",
        expect.objectContaining({
          scraperMode: "request",
          targetStatusCode: undefined,
          occurrenceEvidence: expect.objectContaining({
            failureStage: "proxy-status",
            failureKind: "http-500-CODE-0002",
          }),
        }),
      );
    }
    expect(info).toHaveBeenCalledWith(
      "[Fetch URL] Site returned a refusal",
      cause("target-status", "http-403"),
    );
  },
);

it("presents a retrieved robots disallow and retains only an independent supplier deadline", async () => {
  const cancelled: ScrapeAttempt = {
    ...browser,
    mode: "request",
    cancelledByHedge: true,
  };
  const outcome = {
    ok: false,
    error: "Blocked by robots",
    directLane: {
      ...directRefusal,
      outcome: "robots-disallowed",
      phase: "robots-body",
      robotsPolicy: { scope: "wildcard", decision: "disallow-pattern" },
    },
  } satisfies Extract<FetchUrlOutcome, { ok: false }>;
  const { response, error, info } = await report(outcome, [deadline, cancelled]);
  expect(response).toMatchObject({
    success: true,
    isErrorResponse: true,
    data: { message: t("get.errors.robotsDisallowed") },
  });
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.FETCH_ROBOTS_DISALLOWED,
    expect.objectContaining({
      refusalDetail: expect.objectContaining({ targetRefusalPresented: true }),
    }),
  );
  expect(error).toHaveBeenCalledWith(
    "Fetch URL error",
    cause("proxy-headers", "deadline"),
  );
  expect((await report(outcome, [cancelled])).error).not.toHaveBeenCalled();
});

it.each([
  { remembered: true },
  { remembered: false },
])(
  "answers a blocked scraper with the host's recent 403 and keeps the error (remembered: $remembered)",
  async ({ remembered }) => {
    const blocked: ScrapeAttempt = {
      ...browser,
      failureStage: "proxy-status",
      upstreamStatus: 500,
      proxyErrorCode: "CODE-0002",
    };
    const service = new FetchUrlService();
    if (remembered) {
      service.memory.rememberHostRefusal(url, 403);
    }
    const { response, error } = await report(
      { ...blocked, ok: false, error: "Supplier error" },
      [blocked],
      service,
    );
    expect(error).toHaveBeenCalledWith(
      "Fetch URL error",
      cause("proxy-status", "http-500-CODE-0002"),
    );
    const denied = t("get.errors.target.accessDenied");
    expect(JSON.stringify(response).includes(denied)).toBe(remembered);
  },
);

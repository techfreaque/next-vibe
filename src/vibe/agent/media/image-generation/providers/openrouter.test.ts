import { describe, expect, spyOn, test } from "bun:test";

import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { toolCancelledError } from "next-vibe/execute-tool/tool-cancel";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { FIXTURE_REPLAY_HEADER } from "../../../ai-stream/testing/fetch-cache";
import { agentEnv } from "../../../env";
import {
  generateWithOpenRouter,
  loggableProviderReason,
  resolveReferenceRedirect,
} from "./openrouter";

describe("loggableProviderReason", () => {
  test("keeps the provider's reason with links masked (prod 7h1ml7Kt Seedream 400)", () => {
    expect(
      loggableProviderReason(
        [
          "Provider returned error",
          '{"error":{"message":"image size must be at most 10MB: https://cdn.example.com/a.png"}}',
        ],
        "a cat on a red sofa, cinematic light",
      ),
    ).toBe(
      'Provider returned error | {"error":{"message":"image size must be at most 10MB: <url>"}}',
    );
  });

  test("drops a reason that echoes the prompt", () => {
    const prompt = "a very private prompt about something personal";
    expect(
      loggableProviderReason([`Invalid prompt: ${prompt}`], prompt),
    ).toBeNull();
  });

  test("returns null without any reason", () => {
    expect(loggableProviderReason([undefined, ""], "prompt text")).toBeNull();
  });
});

test("keeps the provider receipt for a terminal image refusal", async () => {
  const previousKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "test-key";
  const providerJobId = "req-image-refusal-fixture";
  const requests: string[] = [];
  const dispatch = (input: RequestInfo | URL): Promise<Response> => {
    requests.push(String(input));
    return Promise.resolve(
      Response.json(
        { error: { code: 403, message: "Content policy violation" } },
        { status: 403, headers: { "x-request-id": providerJobId } },
      ),
    );
  };
  try {
    const result = await generateWithOpenRouter({
      providerModel: "qwen/qwen-image-3-pro",
      prompt: "Offline image fixture",
      logger: createEndpointLogger(false, "en-US"),
      locale: "en-US",
      fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({
      success: true,
      data: { imageUrl: "", providerJobId, refusal: { kind: "contentPolicy" } },
    });
    expect(requests).toEqual(["https://openrouter.ai/api/v1/images"]);
  } finally {
    agentEnv.OPENROUTER_API_KEY = previousKey;
  }
});

test("keeps a Meta content-management rejection as a terminal supplier refusal", async () => {
  const previousKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "test-key";
  const logger = createEndpointLogger(false, "en-US");
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  let requests = 0;
  const fetchImpl = Object.assign(
    (): Promise<Response> => {
      requests++;
      return Promise.resolve(Response.json({
        error: {
          code: 400,
          message: "The response was filtered due to the prompt triggering our content management policy.",
          metadata: { provider_name: "Meta" },
        },
      }, {
        status: 400,
        headers: {
          "cf-ray": "fixture-meta-edge",
          date: "Thu, 01 Jan 2026 00:00:00 GMT",
        },
      }));
    },
    { preconnect: fetch.preconnect },
  );
  try {
    expect(await generateWithOpenRouter({
      providerModel: "meta/muse-image-2", prompt: "Offline image fixture",
      logger, locale: "en-US", fetchImpl,
    })).toMatchObject({
      success: true,
      data: { imageUrl: "", refusal: { kind: "contentPolicy" } },
    });
    expect(requests).toBe(1);
    expect(error).toHaveBeenCalledWith(
      "[OpenRouter Image] Request refused",
      expect.objectContaining({
        upstreamProvider: "Meta",
        failureKind: "contentPolicy",
        status: 400,
        providerJobId: null,
        providerResponseDate: "2026-01-01T00:00:00.000Z",
        edgeRequestId: "fixture-meta-edge",
      }),
    );
  } finally {
    error.mockRestore();
    agentEnv.OPENROUTER_API_KEY = previousKey;
  }
});

test.each([false, true])(
  "reports the delivered image's request ratio after a ratio rejection: %s",
  async (rejectRatio) => {
    const previousKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const submittedRatios: (string | undefined)[] = [];
    const fetchImpl = Object.assign(
      (_input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const request: { aspect_ratio?: string } = JSON.parse(String(init?.body));
        submittedRatios.push(request.aspect_ratio);
        if (rejectRatio && submittedRatios.length === 1) {
          return Promise.resolve(
            Response.json(
              { error: { code: 400, message: "Invalid aspect_ratio" } },
              { status: 400, headers: { "cf-ray": "fixture-rejected-edge" } },
            ),
          );
        }
        return Promise.resolve(
          Response.json(
            { data: [{ url: "https://example.com/image.png" }], usage: { cost: 0.035 } },
            { headers: { "cf-ray": "fixture-delivered-edge" } },
          ),
        );
      },
      { preconnect: fetch.preconnect },
    );
    try {
      const result = await generateWithOpenRouter({
        providerModel: "recraft/recraft-v4.1",
        prompt: "Offline image fixture",
        aspectRatio: "9:16",
        inputMediaUrl: "https://example.com/reference.png",
        logger: createEndpointLogger(false, "en-US"),
        locale: "en-US",
        fetchImpl,
      });
      expect(submittedRatios).toEqual(rejectRatio ? ["9:16", undefined] : ["9:16"]);
      expect(result.success && result.data.submittedSize).toBe(
        rejectRatio ? undefined : "9:16",
      );
      expect(result.success && result.data.providerEdgeId).toBe("fixture-delivered-edge");
    } finally {
      agentEnv.OPENROUTER_API_KEY = previousKey;
    }
  },
);

describe("reference redirects (prod 7h1ml7KtzCostxw4)", () => {
  const original = "https://203.0.113.10/share/cat.png";
  const target = "https://203.0.113.11/files/cat.png";
  const pageFetch = (input: RequestInfo | URL): Promise<Response> =>
    Promise.resolve(
      String(input).startsWith("https://203.0.113.10/")
        ? new Response(null, { status: 302, headers: { location: target } })
        : new Response(new Uint8Array([1, 2, 3]), {
            status: 200,
            headers: { "content-type": "image/png" },
          }),
    );

  test("resolves a redirecting reference to the URL that answers", async () => {
    expect(
      await resolveReferenceRedirect(
        original,
        Object.assign(pageFetch, { preconnect: fetch.preconnect }),
      ),
    ).toEqual({ url: target, redirectHops: 1 });
  });

  test("leaves a reference without a redirect alone", async () => {
    expect(
      await resolveReferenceRedirect(
        target,
        Object.assign(pageFetch, { preconnect: fetch.preconnect }),
      ),
    ).toBeNull();
  });

  test("resends once with the resolved URL after the upstream refused the redirect", async () => {
    const previousKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const sentReferences: string[] = [];
    const dispatch = (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      if (!String(input).startsWith("https://openrouter.ai/")) {
        return pageFetch(input);
      }
      if (String(input) === "https://openrouter.ai/api/v1/generation?id=gen-1") {
        return Promise.resolve(Response.json({ data: { total_cost: 0.02 } }));
      }
      const body = z
        .object({
          input_references: z.array(
            z.object({ image_url: z.object({ url: z.string() }) }),
          ),
        })
        .parse(JSON.parse(String(init?.body)));
      const sent = body.input_references[0]?.image_url.url ?? "";
      sentReferences.push(sent);
      return Promise.resolve(
        sent === original
          ? new Response(
              JSON.stringify({
                error: {
                  code: 400,
                  message:
                    "Black Forest Labs submit returned 400: Unable to extract dimensions from input image: input URL fetch failed: returned HTTP 302",
                },
              }),
              { status: 400 },
            )
          : new Response(
              JSON.stringify({
                id: "gen-1",
                data: [{ b64_json: "AAAA", media_type: "image/png" }],
              }),
              { status: 200 },
            ),
      );
    };
    try {
      const result = await generateWithOpenRouter({
        providerModel: "black-forest-labs/flux-3-image-klein",
        prompt: "make it blue",
        logger: createEndpointLogger(false, "en-US"),
        locale: "en-US",
        inputMediaUrl: original,
        fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      });
      expect(sentReferences).toEqual([original, target]);
      expect(result).toMatchObject({ success: true, data: { upstreamCostUsd: 0.02 } });
    } finally {
      agentEnv.OPENROUTER_API_KEY = previousKey;
    }
  });
});

describe("transient 5xx retry (prod EUzD-EvJt9_JuJto)", () => {
  test("retries once on HTTP 503 when no alternate route is available and recovers", async () => {
    const previousKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    let attempts = 0;
    const dispatch = (input: RequestInfo | URL): Promise<Response> => {
      if (String(input).startsWith("https://openrouter.ai/api/v1/generation")) {
        return Promise.resolve(Response.json({ data: { total_cost: 0.01 } }));
      }
      attempts += 1;
      if (attempts === 1) {
        return Promise.resolve(
          Response.json(
            {
              error: {
                code: 503,
                message: "The backend is temporarily unavailable. Please retry.",
                metadata: { provider_name: "Meta" },
              },
            },
            {
              status: 503,
              headers: {
                "x-request-id": "req-503-1",
                [FIXTURE_REPLAY_HEADER]: "true",
              },
            },
          ),
        );
      }
      return Promise.resolve(
        Response.json(
          {
            id: "gen-recovered",
            data: [{ b64_json: "AAAA", media_type: "image/png" }],
          },
          { status: 200 },
        ),
      );
    };
    try {
      const result = await generateWithOpenRouter({
        providerModel: "meta/muse-image-2",
        prompt: "Offline image fixture",
        logger,
        locale: "en-US",
        nextRouteAvailable: false,
        fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      });
      expect(attempts).toBe(2);
      expect(result).toMatchObject({
        success: true,
        data: { providerJobId: "gen-recovered", upstreamCostUsd: 0.01 },
      });
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[OpenRouter Image] Retrying after transient upstream HTTP 5xx",
        expect.objectContaining({
          model: "meta/muse-image-2",
          status: 503,
          providerJobId: "req-503-1",
        }),
      );
    } finally {
      error.mockRestore();
      info.mockRestore();
      agentEnv.OPENROUTER_API_KEY = previousKey;
    }
  });

  test("says a picture was unreadable and logs what an inline one held", async () => {
    const previousKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    const dispatch = (): Promise<Response> =>
      Promise.resolve(
        Response.json(
          {
            error: {
              code: 422,
              message:
                "Black Forest Labs submit returned 422: Value error, Error processing images[0]",
              metadata: { provider_name: "Black Forest Labs" },
            },
          },
          { status: 422, headers: { [FIXTURE_REPLAY_HEADER]: "true" } },
        ),
      );
    const gif = Buffer.from("GIF89a\x2c\x01\x18\x01", "latin1");
    try {
      const result = await generateWithOpenRouter({
        providerModel: "black-forest-labs/flux-3-image-klein",
        prompt: "Offline image fixture",
        logger,
        locale: "en-US",
        inputMediaUrl: `data:image/png;base64,${gif.toString("base64")}`,
        fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      });
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(error).toHaveBeenCalledWith(
        "[OpenRouter Image] API error",
        expect.objectContaining({
          streamFailureEvidence: expect.objectContaining({
            requestFailureClass: "undecodable-reference",
            referenceContentType: "image/gif",
            referenceDeclaredType: "image/png",
            referenceBytes: 10,
            referenceWidth: 300,
            referenceHeight: 280,
          }),
        }),
      );
    } finally {
      error.mockRestore();
      agentEnv.OPENROUTER_API_KEY = previousKey;
    }
  });

  test("hands HTTP 503 straight back when an alternate route is available for failover", async () => {
    const previousKey = agentEnv.OPENROUTER_API_KEY;
    agentEnv.OPENROUTER_API_KEY = "test-key";
    const logger = createEndpointLogger(false, "en-US");
    const error = spyOn(logger, "error").mockImplementation(() => undefined);
    let attempts = 0;
    const dispatch = (): Promise<Response> => {
      attempts += 1;
      return Promise.resolve(
        Response.json(
          {
            error: {
              code: 503,
              message: "The backend is temporarily unavailable. Please retry.",
              metadata: { provider_name: "Meta" },
            },
          },
          { status: 503, headers: { [FIXTURE_REPLAY_HEADER]: "true" } },
        ),
      );
    };
    try {
      const result = await generateWithOpenRouter({
        providerModel: "meta/muse-image-2",
        prompt: "Offline image fixture",
        logger,
        locale: "en-US",
        nextRouteAvailable: true,
        fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      });
      expect(attempts).toBe(1);
      expect(result.success).toBe(false);
      expect(error).toHaveBeenCalledWith(
        "[OpenRouter Image] API error",
        expect.objectContaining({ status: 503, failureKind: "outage" }),
      );
    } finally {
      error.mockRestore();
      agentEnv.OPENROUTER_API_KEY = previousKey;
    }
  });
});

test.each([
  { name: "a person's Stop", reason: toolCancelledError(), stopped: true },
  { name: "a lost connection", reason: new Error("ECONNRESET"), stopped: false },
])("tells $name during an image request from a provider failure", async (run) => {
  const previousKey = agentEnv.OPENROUTER_API_KEY;
  agentEnv.OPENROUTER_API_KEY = "test-key";
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const errors = spyOn(logger, "error").mockImplementation(() => undefined);
  const controller = new AbortController();
  const dispatch = (): Promise<Response> => {
    controller.abort(toolCancelledError());
    return Promise.reject(run.stopped ? controller.signal.reason : run.reason);
  };
  try {
    const result = await generateWithOpenRouter({
      providerModel: "qwen/qwen-image-3-pro",
      prompt: "Offline image fixture",
      logger,
      locale: "en-US",
      signal: controller.signal,
      fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
    });
    expect(result).toMatchObject({
      success: false,
      errorType: run.stopped
        ? ErrorResponseTypes.VALIDATION_ERROR
        : ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    expect(errors).toHaveBeenCalledTimes(run.stopped ? 0 : 1);
    if (run.stopped) {
      expect(info).toHaveBeenCalledWith(
        OperationalOutcome.MEDIA_USER_CANCELLED,
        expect.objectContaining({
          provider: "OpenRouter",
          cancelSource: "tool-control",
          openRequest: expect.objectContaining({ phase: "before-headers" }),
        }),
      );
    }
  } finally {
    agentEnv.OPENROUTER_API_KEY = previousKey;
  }
});

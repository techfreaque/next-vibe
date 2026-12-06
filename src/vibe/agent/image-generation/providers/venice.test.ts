import { afterEach, beforeEach, expect, it, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { agentEnv } from "../../env";
import { ImageSize } from "../enum";
import { generateWithVenice } from "./venice";

let originalKey: typeof agentEnv.VENICE_AI_API_KEY;
beforeEach(() => {
  originalKey = agentEnv.VENICE_AI_API_KEY;
  agentEnv.VENICE_AI_API_KEY = "local-provider-fixture";
});
afterEach(() => {
  agentEnv.VENICE_AI_API_KEY = originalKey;
});

it.each([
  ["chroma", "9:16", "1024x1536"],
  ["chroma", undefined, "1024x1536"],
  ["lustify-v8", "9:16", "1024x1792"],
  ["lustify-v8", undefined, "1024x1792"],
])(
  "maps %s portrait preset (%s) before dispatch",
  async (model, aspectRatio, expectedSize) => {
    const handler = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      expect(String(input)).toBe(
        "https://api.venice.ai/api/v1/images/generations",
      );
      const body: { size: string } = JSON.parse(String(init?.body));
      expect(body.size).toBe(expectedSize);
      if (model === "chroma" && body.size === "1024x1792") {
        return Response.json({ error: "Bad Request" }, { status: 400 });
      }
      return Response.json(
        { data: [{ b64_json: "AAAA" }] },
        { headers: { "cf-ray": "0123456789abcdef-FRA" } },
      );
    };
    const result = await generateWithVenice({
      providerModel: model,
      prompt: "fixture",
      size: ImageSize.PORTRAIT_1792,
      aspectRatio,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger: createEndpointLogger(false, "en-US"),
    });
    expect(result).toMatchObject({
      success: true,
      data: {
        submittedSize: expectedSize,
        providerEdgeId: "0123456789abcdef-FRA",
      },
    });
  },
);

it("sends an explicitly requested edit ratio and leaves the source ratio automatic otherwise", async () => {
  for (const aspectRatio of ["9:16", undefined]) {
    let sent = false;
    const handler = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      expect(String(input)).toBe("https://api.venice.ai/api/v1/image/edit");
      const body: { aspect_ratio?: string } = JSON.parse(String(init?.body));
      expect(body.aspect_ratio).toBe(aspectRatio);
      sent = true;
      return new Response(new Uint8Array([1]), {
        headers: {
          "content-type": "image/webp",
          "cf-ray": "0123456789abcdef-FRA",
        },
      });
    };
    const result = await generateWithVenice({
      providerModel: "firered-image-edit",
      prompt: "x".repeat(1501),
      size: "1024x1024",
      inputMediaUrl: "data:image/png;base64,AAAA",
      aspectRatio,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger: createEndpointLogger(false, "en-US"),
    });
    expect(sent).toBe(true);
    expect(result).toMatchObject({
      success: true,
      data: {
        providerEdgeId: "0123456789abcdef-FRA",
        veniceResponseEvidence: {
          status: 200,
          contentViolation: null,
          blurred: null,
        },
      },
    });
  }
});

it.each(["lustify-v8", "chroma"])(
  "retains %s's wire size and Venice content decision on a successful response",
  async (providerModel) => {
    const handler = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      expect(new URL(String(input)).pathname).toBe(
        "/api/v1/images/generations",
      );
      const body: { size: string; moderation: string } = JSON.parse(
        String(init?.body),
      );
      expect(body.size).toBe("1024x1536");
      expect(body.moderation).toBe("low");
      return Response.json(
        { data: [{ b64_json: "AAAA" }] },
        {
          headers: {
            "x-venice-is-content-violation": "true",
            "x-venice-is-blurred": "false",
          },
        },
      );
    };
    const result = await generateWithVenice({
      providerModel,
      prompt: "fixture",
      size: ImageSize.PORTRAIT_1792,
      aspectRatio: "3:4",
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger: createEndpointLogger(false, "en-US"),
    });
    expect(result).toMatchObject({
      success: true,
      data: {
        submittedSize: "1024x1536",
        veniceResponseEvidence: {
          status: 200,
          contentViolation: true,
          blurred: false,
        },
      },
    });
  },
);

it.each([1500, 1501, 1716])(
  "enforces the Venice generations contract for a %i-character prompt",
  async (promptLength) => {
    const logger = createEndpointLogger(false, "en-US");
    const logged = spyOn(logger, "error").mockImplementation(() => undefined);
    const prompt = "x".repeat(promptLength);
    const handler = async (
      input: RequestInfo | URL,
      init?: RequestInit,
    ): Promise<Response> => {
      expect(String(input)).toBe(
        "https://api.venice.ai/api/v1/images/generations",
      );
      const body: { prompt: string } = JSON.parse(String(init?.body));
      expect(body.prompt).toBe(prompt);
      return Response.json({ data: [{ b64_json: "AAAA" }] });
    };
    const dispatch = spyOn({ handler }, "handler");
    const result = await generateWithVenice({
      providerModel: "lustify-v8",
      prompt,
      size: ImageSize.SQUARE_1024,
      logger,
      locale: "en-US",
      fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
    });

    if (promptLength === 1500) {
      expect(result.success).toBe(true);
      expect(dispatch).toHaveBeenCalledTimes(1);
      expect(logged).not.toHaveBeenCalled();
    } else {
      expect(dispatch).not.toHaveBeenCalled();
      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType?.errorKey).toBe(
          ErrorResponseTypes.VALIDATION_ERROR.errorKey,
        );
        expect(result.message).toContain("Shorten the Venice image prompt");
        expect(result.message).toContain(String(promptLength));
      }
      expect(logged).toHaveBeenCalledWith(
        "[Venice Images] Generation prompt exceeds endpoint limit",
        expect.objectContaining({
          model: "lustify-v8",
          promptLength,
          promptLimit: 1500,
          promptUtf8Bytes: Buffer.byteLength(prompt),
          requestedSize: ImageSize.SQUARE_1024,
          providerDispatched: false,
        }),
      );
    }
  },
);

it.each([1500, 1501, 1540])(
  "enforces Qwen Edit's model limit before dispatch for a %i-character prompt",
  async (promptLength) => {
    const logger = createEndpointLogger(false, "en-US");
    const logged = spyOn(logger, "error").mockImplementation(() => undefined);
    const handler = async (input: RequestInfo | URL): Promise<Response> => {
      expect(String(input)).toBe("https://api.venice.ai/api/v1/image/edit");
      return new Response(new Uint8Array([1]));
    };
    const dispatch = spyOn({ handler }, "handler");
    const result = await generateWithVenice({
      providerModel: "qwen-edit-uncensored",
      prompt: "x".repeat(promptLength),
      size: ImageSize.SQUARE_1024,
      inputMediaUrl: "data:image/png;base64,AAAA",
      fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger,
    });
    if (promptLength === 1500) {
      expect(result.success).toBe(true);
      expect(dispatch).toHaveBeenCalledTimes(1);
      expect(logged).not.toHaveBeenCalled();
    } else {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      expect(result.success ? null : result.message).toContain(
        "Shorten the Venice image prompt",
      );
      expect(dispatch).not.toHaveBeenCalled();
      expect(logged).toHaveBeenCalledWith(
        "[Venice Images] Edit prompt exceeds model limit",
        expect.objectContaining({
          model: "qwen-edit-uncensored",
          promptLength,
          promptLimit: 1500,
          providerDispatched: false,
        }),
      );
    }
  },
);

it("retries a busy model once before reporting an outage (prod 11-25 chroma 503)", async () => {
  let calls = 0;
  const handler = async (): Promise<Response> => {
    calls += 1;
    if (calls === 1) {
      return Response.json(
        { error: "The model is at capacity. Please try again later." },
        { status: 503, headers: { "retry-after": "0.01" } },
      );
    }
    return Response.json({ data: [{ b64_json: "AAAA" }] });
  };
  const result = await generateWithVenice({
    providerModel: "chroma",
    prompt: "fixture",
    size: "1024x1024",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    locale: "en-US",
    logger: createEndpointLogger(false, "en-US"),
  });
  expect(calls).toBe(2);
  expect(result.success).toBe(true);
});

it.each([
  [
    "Your prompt violates the content policy of Venice.ai or the model provider: private fixture",
    "contentPolicy",
    "prompt",
    "venice-or-model-provider",
  ],
  ["Unsupported image dimensions", "other", null, null],
])(
  "classifies a Venice 422 from its stated reason",
  async (reason, kind, subject, authority) => {
    for (const edit of [false, true]) {
      const logger = createEndpointLogger(false, "en-US");
      const logged = spyOn(logger, "error").mockImplementation(() => undefined);
      let calls = 0;
      const handler = async (input: RequestInfo | URL): Promise<Response> => {
        expect(new URL(String(input)).pathname).toBe(
          edit ? "/api/v1/image/edit" : "/api/v1/images/generations",
        );
        calls++;
        return Response.json({ error: reason }, { status: 422 });
      };
      const result = await generateWithVenice({
        providerModel: edit ? "qwen-edit-uncensored" : "mai-image-2-7",
        prompt: "private fixture",
        size: "1024x1024",
        inputMediaUrl: edit ? "data:image/png;base64,AAAA" : null,
        fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
        locale: "en-US",
        logger,
      });
      expect(calls).toBe(1);
      expect(result.success).toBe(false);
      expect(logged).toHaveBeenCalledWith(
        edit ? "[Venice Images] Edit API error" : "[Venice Images] API error",
        expect.objectContaining({
          status: 422,
          failureKind: kind,
          reportedPolicySubject: subject,
          reportedPolicyAuthority: authority,
          providerStepEvidence: expect.objectContaining(
            edit
              ? { referenceKind: "inline", referenceBase64Chars: 4 }
              : { firstStatus: 422, retryDelayMs: null, responseWasJson: true },
          ),
        }),
      );
      expect(JSON.stringify(logged.mock.calls)).not.toContain("private fixture");
      expect(result.success ? "" : result.message).not.toContain(
        "private fixture",
      );
    }
  },
);

it.each([
  { body: "<html>private fixture</html>", bodyKind: "non-json" },
  { body: "null", bodyKind: "json-without-message" },
  { body: "", bodyKind: "empty" },
])("retains the response shape of a $bodyKind edit failure", async ({ body, bodyKind }) => {
  const logger = createEndpointLogger(false, "en-US");
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const png = Buffer.alloc(24);
  png.set([0x89, 0x50, 0x4e, 0x47]);
  png.writeUInt32BE(4, 16);
  png.writeUInt32BE(3, 20);
  const handler = async (): Promise<Response> =>
    new Response(body, {
      status: 422,
      headers: { "x-venice-request-id": "fixture-edit" },
    });

  const result = await generateWithVenice({
    providerModel: "qwen-edit-uncensored",
    prompt: "fixture",
    size: ImageSize.SQUARE_1024,
    inputMediaUrl: `data:image/png;base64,${png.toString("base64")}`,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    locale: "en-US",
    logger,
  });

  expect(result.success).toBe(false);
  expect(logged).toHaveBeenCalledWith(
    "[Venice Images] Edit API error",
    expect.objectContaining({
      status: 422,
      providerStepEvidence: expect.objectContaining({
        providerJobId: "fixture-edit",
        responseBodyKind: bodyKind,
        responseBytes: Buffer.byteLength(body),
        referenceDimensions: { width: 4, height: 3 },
      }),
    }),
  );
  expect(JSON.stringify(logged.mock.calls)).not.toContain("private fixture");
});

it("keeps the submitted fields Venice rejected without logging its validation values", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = async (): Promise<Response> =>
    Response.json({
      error: "Invalid request parameters",
      details: {
        _errors: [],
        aspect_ratio: { _errors: ["private validation detail"] },
        prompt: { _errors: [] },
        arbitrary_key: { _errors: ["unrecognized field"] },
      },
    }, { status: 400 });

  const result = await generateWithVenice({
    providerModel: "qwen-edit-uncensored",
    prompt: "fixture",
    size: ImageSize.SQUARE_1024,
    inputMediaUrl: "data:image/png;base64,AAAA",
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    locale: "en-US",
    logger,
  });
  expect(result.success ? null : result.message).toContain(
    "Invalid request parameters",
  );
  expect(result.success ? null : result.message).not.toContain("[object Object]");
  expect(logged).toHaveBeenCalledWith(
    "[Venice Images] Edit API error",
    expect.objectContaining({
      status: 400,
      providerStepEvidence: expect.objectContaining({
        responseBodyKind: "json",
        invalidFields: ["aspect_ratio"],
      }),
    }),
  );
  expect(JSON.stringify(logged.mock.calls)).not.toContain("private validation detail");
});

it("groups an invalid app upload reference without retaining its path", async () => {
  const originalAppUrl = coreEnv.NEXT_PUBLIC_APP_URL;
  const logger = createEndpointLogger(false, "en-US");
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const origin = "https://93.184.215.14";
  const reference = `${origin}/files/uploads/2000/01/01/fixture/private-image.png`;
  const handler = async (input: RequestInfo | URL): Promise<Response> => {
    expect(String(input)).toBe(reference);
    return new Response(null, { status: 404 });
  };
  const dispatch = spyOn({ handler }, "handler");
  try {
    coreEnv.NEXT_PUBLIC_APP_URL = origin;
    const result = await generateWithVenice({
      providerModel: "qwen-edit-uncensored",
      prompt: "fixture",
      size: ImageSize.SQUARE_1024,
      inputMediaUrl: reference,
      fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(dispatch).toHaveBeenCalledTimes(1);
    expect(logged).toHaveBeenCalledWith(
      "[Venice Images] Reference image fetch failed",
      expect.objectContaining({
        status: 404,
        ownPathKind: "files-uploads",
        ownPathDepth: 7,
      }),
    );
    expect(JSON.stringify(logged.mock.calls)).not.toContain("private-image");
  } finally {
    coreEnv.NEXT_PUBLIC_APP_URL = originalAppUrl;
  }
});

it("names an unloadable reference link instead of a provider error", async () => {
  const reference = "https://93.184.215.14/missing.png";
  const logger = createEndpointLogger(false, "en-US");
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const handler = async (input: RequestInfo | URL): Promise<Response> => {
    expect(String(input)).toBe(reference);
    return new Response("missing", { status: 404 });
  };
  const result = await generateWithVenice({
    providerModel: "firered-image-edit",
    prompt: "fixture",
    size: "1024x1024",
    inputMediaUrl: reference,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    locale: "en-US",
    logger,
  });
  expect(result.success).toBe(false);
  expect(result.success ? "" : result.message).toContain("HTTP 404");
  expect(result.success ? null : result.errorType?.errorKey).toBe(
    "errorTypes.not_found",
  );
  expect(logged).toHaveBeenCalledWith(
    "[Venice Images] Reference image fetch failed",
    expect.objectContaining({
      status: 404,
      providerStepEvidence: { redirectHops: 0, guardRefusal: null },
    }),
  );
});

it("reports a reference redirect refused by the guard without fetching its target", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const logged = spyOn(logger, "error").mockImplementation(() => undefined);
  const reference = "https://93.184.215.14/reference.png";
  const handler = async (input: RequestInfo | URL): Promise<Response> => {
    expect(String(input)).toBe(reference);
    return new Response(null, {
      status: 302,
      headers: { location: "mailto:private-reference-fixture@example.test" },
    });
  };
  const dispatch = spyOn({ handler }, "handler");
  const result = await generateWithVenice({
    providerModel: "qwen-edit-uncensored",
    prompt: "fixture",
    size: ImageSize.SQUARE_1024,
    inputMediaUrl: reference,
    fetchImpl: Object.assign(dispatch, { preconnect: fetch.preconnect }),
    locale: "en-US",
    logger,
  });

  expect(result.success).toBe(false);
  expect(dispatch).toHaveBeenCalledTimes(1);
  expect(logged).toHaveBeenCalledWith(
    "[Venice Images] Reference image fetch failed",
    expect.objectContaining({
      status: null,
      providerStepEvidence: {
        redirectHops: 1,
        guardRefusal: "URL must use http or https",
      },
    }),
  );
  expect(JSON.stringify(logged.mock.calls)).not.toContain("example.test");
});

it("does not deadlock when a 404 reference image body was teed with an unconsumed sibling branch", async () => {
  // Mirrors Next.js createDedupeFetch cloning a GET 404 response via tee() and
  // retaining the second branch: awaiting refRes.body.cancel() hangs forever.
  const upstream = new ReadableStream<Uint8Array>({
    start(controller): void {
      controller.enqueue(new TextEncoder().encode("NoSuchKey"));
      controller.close();
    },
  });
  const [branch1, branch2] = upstream.tee();
  const logger = createEndpointLogger(false, "en-US");
  spyOn(logger, "error").mockImplementation(() => undefined);
  const reference = "https://93.184.215.14/missing-teed.png";
  let seenSignal: AbortSignal | null | undefined;
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    expect(String(input)).toBe(reference);
    seenSignal = init?.signal;
    return new Response(branch1, { status: 404 });
  };
  try {
    const result = await generateWithVenice({
      providerModel: "qwen-edit-uncensored",
      prompt: "fixture",
      size: ImageSize.SQUARE_1024,
      inputMediaUrl: reference,
      fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
      locale: "en-US",
      logger,
    });
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    expect(seenSignal).toBeInstanceOf(AbortSignal);
  } finally {
    await branch2.cancel().catch(() => undefined);
  }
});

it("forwards abortSignal to both the reference image fetch and the Venice edit request", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const abortController = new AbortController();
  const reference = "https://93.184.215.14/ref.png";
  const receivedSignals: Array<{ url: string; signal: AbortSignal | null | undefined }> =
    [];
  const handler = async (
    input: RequestInfo | URL,
    init?: RequestInit,
  ): Promise<Response> => {
    const url = String(input);
    receivedSignals.push({ url, signal: init?.signal });
    if (url === reference) {
      return new Response(new Uint8Array([1, 2, 3, 4]), {
        status: 200,
        headers: { "content-type": "image/png" },
      });
    }
    return new Response(new Uint8Array([5, 6, 7, 8]), {
      status: 200,
      headers: { "content-type": "image/webp" },
    });
  };

  const result = await generateWithVenice({
    providerModel: "qwen-edit-uncensored",
    prompt: "fixture",
    size: ImageSize.SQUARE_1024,
    inputMediaUrl: reference,
    fetchImpl: Object.assign(handler, { preconnect: fetch.preconnect }),
    abortSignal: abortController.signal,
    locale: "en-US",
    logger,
  });

  expect(result.success).toBe(true);
  expect(receivedSignals).toEqual([
    { url: reference, signal: abortController.signal },
    {
      url: "https://api.venice.ai/api/v1/image/edit",
      signal: abortController.signal,
    },
  ]);
});

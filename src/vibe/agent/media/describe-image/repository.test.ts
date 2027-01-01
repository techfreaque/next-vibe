import { afterEach, expect, it, mock, spyOn } from "bun:test";
import { coreEnv } from "next-vibe/core/env";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import { wrapErrorResponse } from "next-vibe/core/route/next-response";
import {
  ErrorResponseTypes,
  success,
} from "next-vibe/core/route/response.schema";
import { httpFailureSource } from "next-vibe/logger/security-event";
import type { JWTPublicPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { UNKNOWN_HOST_REFUSAL } from "next-vibe/core/utils/ssrf-guard";
import * as inferenceState from "next-vibe/remote-connection/inference-state";
import sharp from "sharp";

import * as spending from "@/credits/anti-farming/spending";
import { CreditRepository } from "@/credits/repository";

import {
  createNanoGPT,
  LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES,
} from "../../ai-stream/providers/nano-gpt/nano-gpt";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { clearRouteStalls } from "../../ai-stream/providers/routing/route-stall-breaker";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import {
  logToolCallFailure,
  TOOL_CALL_FAILED,
} from "../../ai-stream/repository/tools/tool-failure-log";
import { scopedTranslation as aiStreamTranslation } from "../../ai-stream/stream/i18n";
import {
  ImageVisionModelId,
  imageVisionModelOptions,
} from "../../ai-stream/vision-models";
import { buildStorageFilePath } from "../../chat/storage/storage-url";
import { ChatFileRepository } from "../../chat/threads/files/[threadId]/[filename]/repository";
import { ApiProvider } from "../../models/models";
import * as fixtureDownload from "../shared/fixture-download";
import { takeMediaToolTiming } from "../shared/media-tool-timing";
import endpoints from "./definition";
import { scopedTranslation } from "./i18n";
import { DescribeImageRepository } from "./repository";

afterEach(() => {
  mock.restore();
  clearRouteStalls();
});

it("asks for the original image when the saved attachment is missing", async () => {
  const locale = "en-US";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  spyOn(ChatFileRepository, "getFile").mockResolvedValue({
    buffer: Buffer.alloc(0),
    contentType: "text/plain",
    failure: "attachment-no-thread-or-metadata",
  });

  const result = await DescribeImageRepository.describeImage(
    { fileUrl: buildStorageFilePath(crypto.randomUUID(), "missing.jpg") },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.NOT_FOUND,
    message: expect.stringContaining("Upload the image"),
  });
  expect(dispatch).not.toHaveBeenCalled();
});

it("reports a timed out image download without claiming the file is absent", async () => {
  const locale = "en-US";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      disposition: "transport-failure",
      transportStage: "body",
      status: 200,
      byteLength: 4_096,
      declaredByteLength: 32_768,
      elapsedMs: 15_000,
      deadlineFired: true,
      callerAborted: false,
    },
  });
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const toolCallId = "fixture-describe-image-body-deadline";
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://example.test/original.png" },
    user,
    locale,
    logger,
    t,
    undefined,
    { ...rootlessToolExecutionContext(), callerToolCallId: toolCallId },
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    message: t("post.errors.remoteDownloadTimedOut"),
  });
  expect(error).toHaveBeenCalledWith(
    "[DescribeImage] Remote media could not be loaded",
    expect.objectContaining({
      mediaDownload: expect.objectContaining({ deadlineFired: true }),
    }),
  );
  if (!result.success) {
    expect(httpFailureSource(result)).toMatchObject({
      denialCode: "describe-image-download-timeout",
      evidence: {
        transportStage: "body",
        status: 200,
        byteLength: 4_096,
        declaredByteLength: 32_768,
        elapsedMs: 15_000,
      },
    });
    logToolCallFailure({
      logger,
      toolCallId,
      toolName: "execute-tool",
      targetToolName: "describe_image",
      error: result,
      model: "fixture-model",
    });
  }
  // The download evidence, and the row that names the tool and the model.
  expect(error).toHaveBeenCalledTimes(2);
  expect(error).toHaveBeenLastCalledWith(
    TOOL_CALL_FAILED,
    expect.objectContaining({ targetToolName: "describe_image" }),
  );
  expect(dispatch).not.toHaveBeenCalled();
  expect(deduct).not.toHaveBeenCalled();
});

it.each(["inline", "truncated", "remote"])(
  "validates the %s image before sending it to vision",
  async (source) => {
    const locale = "en-US";
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const model = imageVisionModelOptions.find(
      (option) =>
        option.id === ImageVisionModelId.DEEPSEEK_V4_1_FLASH_1214_UNCENSORED,
    );
    if (!model) {
      expect(model).toBeDefined();
      return;
    }
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(model);
    spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
    spyOn(CreditRepository, "deductCreditsForModelUsage").mockResolvedValue(
      success({ charged: 0 }),
    );
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 100,
        free: 100,
        permanent: 0,
        expiring: 0,
        earned: 0,
        capacity: 100,
        expiresAt: null,
      }),
    );
    let now = 0;
    spyOn(performance, "now").mockImplementation(() => now);
    const send = mock(
      async (_input: RequestInfo | URL, _init?: RequestInit) => {
        now += 30_000;
        return Response.json(
          {
            choices: [
              { message: { content: "A red square." }, finish_reason: "stop" },
            ],
            usage: {
              prompt_tokens: 10,
              completion_tokens: 3,
              total_tokens: 13,
              cost: 0.0001,
            },
          },
          {
            headers: {
              "x-request-id": "fixture-vision",
              "cf-ray": "fixture-edge",
              date: "Wed, 01 Jan 2025 12:00:00 GMT",
              "x-unrelated": "private-fixture-header",
            },
          },
        );
      },
    );
    spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
      createNanoGPT(
        logger,
        Object.assign(send, { preconnect: fetch.preconnect }),
      ),
    );
    const callerToolCallId = "describe-image-timing-fixture";
    const size = source === "remote" ? 512 : 8;
    const pngBytes = await sharp({
      create: { width: size, height: size, channels: 3, background: "#f00" },
    })
      .png({ compressionLevel: 0 })
      .toBuffer();
    const png = pngBytes.toString("base64");
    const remoteUrl = "https://cdn.example.test/photo.png";
    if (source === "remote") {
      expect(model.providerModel).toBe(
        "openuncensored/deepseek-v4.1-flash-1214-uncensored",
      );
      expect(pngBytes.byteLength).toBeGreaterThan(
        LARGE_REMOTE_IMAGE_URL_THRESHOLD_BYTES,
      );
      spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
        ok: true,
        data: pngBytes,
        mediaType: "image/png",
        evidence: { disposition: "downloaded", redirectHops: 0 },
      });
    }
    const result = await DescribeImageRepository.describeImage(
      {
        fileUrl:
          source === "remote"
            ? remoteUrl
            : `data:image/png;base64,${source === "truncated" ? png.slice(0, 40) : png}`,
      },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale,
      logger,
      t,
      undefined,
      { ...rootlessToolExecutionContext(), callerToolCallId },
    );

    if (source === "truncated") {
      expect(result).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
        message: expect.stringContaining("Upload the image"),
      });
      expect(send).not.toHaveBeenCalled();
      return;
    }

    expect(result).toMatchObject({
      success: true,
      data: { text: "A red square." },
    });
    expect(send).toHaveBeenCalledTimes(1);
    if (source === "remote") {
      expect(send.mock.calls[0]?.[1]?.body).toContain("data:image/png;base64,");
    }
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: callerToolCallId })).toEqual({
      tool: "describe_image",
      resolveMs: 0,
      downloadMs: 0,
      attempts: [
        {
          provider: model.apiProvider,
          model: model.providerModel,
          elapsedMs: 30_000,
          requestId: "fixture-vision",
          requestStartedAt: expect.any(String),
          providerResponseDate: "2025-01-01T12:00:00.000Z",
          edgeRequestId: "fixture-edge",
          imageInput: {
            delivery: "inline",
            bytes: pngBytes.byteLength,
          },
          inputTokens: 10,
          outputTokens: 3,
          reasoningTokens: 0,
        },
      ],
    });
  },
);

it("keeps an authorized PDF out of vision and returns localized guidance", async () => {
  const locale = "de-DE";
  const { t } = scopedTranslation.scopedT(locale);
  const logger = createEndpointLogger(false, locale);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const getBalance = spyOn(CreditRepository, "getBalance");
  const getProvider = spyOn(ProviderFactory, "getProviderForModel");
  const user: JWTPublicPayloadType = {
    isPublic: true,
    leadId: crypto.randomUUID(),
    roles: [UserPermissionRole.PUBLIC],
  };
  const fileUrl = buildStorageFilePath(crypto.randomUUID(), "document.pdf");
  const read = spyOn(ChatFileRepository, "getFile").mockResolvedValue({
    buffer: Buffer.from("%PDF-1.7"),
    contentType: "application/pdf",
  });

  const result = await DescribeImageRepository.describeImage(
    { fileUrl },
    user,
    locale,
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );

  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain("Hänge die PDF im Chat an");
    const response = wrapErrorResponse(result, logger, locale, endpoints.POST);
    expect(response.status).toBe(400);
    expect(await response.json()).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
      message: expect.stringContaining("Hänge die PDF im Chat an"),
    });
  }
  expect(read).toHaveBeenCalledTimes(1);
  expect(getProvider).not.toHaveBeenCalled();
  expect(getBalance).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.PDF_IMAGE_TOOL_REJECTED,
    {
      tool: "describe-image",
    },
  );
});

it("returns re-upload guidance for an unresolved Cortex upload without HTTP or vision dispatch", async () => {
  const locale = "en-US";
  const logger = createEndpointLogger(false, locale);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const download = spyOn(fixtureDownload, "downloadVisionMedia");
  const getProvider = spyOn(ProviderFactory, "getProviderForModel");
  const fileUrl = new URL("/uploads/images", coreEnv.NEXT_PUBLIC_APP_URL).href;
  const result = await DescribeImageRepository.describeImage(
    { fileUrl },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale,
    logger,
    scopedTranslation.scopedT(locale).t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    message: expect.stringContaining("Upload"),
  });
  expect(download).not.toHaveBeenCalled();
  expect(getProvider).not.toHaveBeenCalled();
  expect(warn).toHaveBeenCalledWith(
    "[DescribeImage] Remote media could not be loaded",
    {
      ownPathKind: "cortex-upload",
      uploadLookupFailure: "public-session",
      mediaDownload: {
        disposition: "policy-refusal",
        policyReason: "unresolved-cortex-upload",
      },
    },
  );
});

it.each([
  {
    path: "/en-US/example",
    status: 404,
    handled: true,
    location: undefined,
    terminal: undefined,
  },
  {
    // Prod 2026-12-17 Fgoor2DN: a route this app does not serve.
    path: "/files/uploads/fixture/missing.png",
    status: 404,
    handled: true,
    location: undefined,
    terminal: undefined,
  },
  {
    path: "/api/en-US/example",
    status: 404,
    handled: false,
    location: undefined,
    terminal: "api",
  },
  {
    path: "/en-US/example",
    status: 502,
    handled: false,
    location: undefined,
    terminal: "app-page",
  },
  {
    path: "/example",
    status: 404,
    handled: true,
    location: "/en-US/missing?fixture=private",
    terminal: "app-page",
  },
  {
    path: "/example",
    status: 404,
    handled: false,
    location: "/api",
    terminal: "api",
  },
  {
    path: "/example",
    status: 404,
    handled: false,
    location: "/files/uploads",
    terminal: "files-uploads",
  },
  {
    path: "/example",
    status: 404,
    handled: false,
    location: "/uploads",
    terminal: "cortex-upload",
  },
  {
    path: "/example",
    status: 404,
    handled: false,
    location: "https://image-fixture.invalid/missing",
    terminal: null,
  },
  {
    path: "/example",
    status: 502,
    handled: false,
    location: "/en-US/missing",
    terminal: "app-page",
  },
])(
  "classifies a remote $status for $path via $location before vision dispatch",
  async ({ path, status, handled, location, terminal }) => {
    const locale = "de-DE";
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const info = spyOn(logger, "info").mockImplementation(() => undefined);
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const dispatch = spyOn(ProviderFactory, "getProviderForModel");
    const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
      imageVisionModelOptions[0] ?? null,
    );
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 10,
        free: 10,
        permanent: 0,
        expiring: 0,
        earned: 0,
        capacity: 10,
        expiresAt: null,
      }),
    );
    const fileUrl = new URL(path, coreEnv.NEXT_PUBLIC_APP_URL).href;
    const externalRedirect = location?.startsWith("https://");
    if (externalRedirect) {
      // Exercise classification of the terminal response without asking DNS
      // to resolve the reserved fixture hostname.
      spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
        ok: false,
        evidence: {
          disposition: "http-failure",
          status,
          redirectHops: 1,
          terminalOwnPathKind: terminal,
        },
      });
    }
    const download = spyOn(globalThis, "fetch").mockImplementation(
      Object.assign(
        async (input: RequestInfo | URL): Promise<Response> =>
          location && input === fileUrl
            ? new Response(null, { status: 302, headers: { location } })
            : new Response(null, { status }),
        { preconnect: (): void => undefined },
      ),
    );

    const result = await DescribeImageRepository.describeImage(
      { fileUrl },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale,
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );

    expect(download).toHaveBeenCalledTimes(
      externalRedirect ? 0 : location ? 2 : 1,
    );
    if (location && !externalRedirect) {
      expect(download.mock.calls[1]?.[0]).toBe(new URL(location, fileUrl).href);
    }
    expect(dispatch).not.toHaveBeenCalled();
    expect(deduct).not.toHaveBeenCalled();
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (handled && !result.success) {
      expect(result.expected).toBe(true);
      expect(httpFailureSource(result)).toMatchObject({
        denialCode: "describe-image-remote-not-found",
        evidence: { disposition: "http-failure", status: 404 },
      });
      const response = wrapErrorResponse(
        result,
        logger,
        locale,
        endpoints.POST,
      );
      expect(response.status).toBe(404);
      expect(await response.json()).toMatchObject({
        message: expect.stringContaining("Lade das Bild hoch"),
      });
      expect(info).toHaveBeenCalledWith(
        location
          ? OperationalOutcome.REDIRECTED_IMAGE_MISSING
          : OperationalOutcome.REMOTE_IMAGE_MISSING,
        { tool: "describe-image", status: 404 },
      );
      expect(warn).not.toHaveBeenCalled();
    } else {
      expect(info).not.toHaveBeenCalled();
      expect(warn).toHaveBeenCalledWith(
        "[DescribeImage] Remote media could not be loaded",
        expect.objectContaining({
          mediaDownload: expect.objectContaining({
            status,
            redirectHops: location ? 1 : 0,
            terminalOwnPathKind: terminal,
          }),
        }),
      );
    }
  },
);

it.each([
  {
    failure: {
      disposition: "policy-refusal",
      policyReason: "URL host does not resolve",
    },
    guidance: "Upload the image",
    appApiLink: false,
  },
  {
    failure: { disposition: "http-failure", status: 400 },
    guidance: "Upload the image",
    appApiLink: false,
  },
  {
    failure: {
      disposition: "policy-refusal",
      policyReason: "URL must not point to a private or loopback address",
    },
    guidance: "publicly accessible image",
    appApiLink: false,
  },
  {
    failure: { disposition: "http-failure", status: 401 },
    guidance: "publicly accessible image",
    appApiLink: true,
  },
] as const)(
  "keeps the warning and returns actionable image guidance for $failure",
  async ({ failure, guidance, appApiLink }) => {
    const fileUrl = appApiLink
      ? new URL(
          "/api/en-US/agent/protected/image/fixture",
          coreEnv.NEXT_PUBLIC_APP_URL,
        )
      : new URL("https://storage.example.com/missing.png");
    const logger = createEndpointLogger(false, "en-US");
    const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
    const dispatch = spyOn(ProviderFactory, "getProviderForModel");
    const { t } = scopedTranslation.scopedT("en-US");
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
      imageVisionModelOptions[0] ?? null,
    );
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 100,
        free: 100,
        expiring: 0,
        permanent: 0,
        earned: 0,
        capacity: 100,
        expiresAt: null,
      }),
    );
    spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
      ok: false,
      evidence: {
        host: fileUrl.hostname,
        elapsedMs: 5,
        redirectHops: 0,
        ...failure,
      },
    });
    const result = await DescribeImageRepository.describeImage(
      { fileUrl: fileUrl.href },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      "en-US",
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );
    expect(result).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    if (!result.success) {
      const response = wrapErrorResponse(
        result,
        logger,
        "en-US",
        endpoints.POST,
      );
      expect(response.status).toBe(400);
      expect(await response.json()).toMatchObject({
        message: expect.stringContaining(guidance),
      });
    }
    expect(dispatch).not.toHaveBeenCalled();
    expect(warn).toHaveBeenCalledWith(
      "[DescribeImage] Remote media could not be loaded",
      expect.objectContaining({
        ...(appApiLink ? { ownPathKind: "api" } : { placeholderHost: true }),
        mediaDownload: expect.objectContaining(failure),
      }),
    );
  },
);

it("a direct link whose host does not exist (NXDOMAIN) is an info receipt, not a warning", async () => {
  // Prod QwUKG2bot07kAVYP 2026-12-14: a model asked 8x for a made-up host.
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      host: "storage.made-up-host.test",
      elapsedMs: 2,
      disposition: "policy-refusal",
      policyReason: UNKNOWN_HOST_REFUSAL,
      redirectHops: 0,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://storage.made-up-host.test/image.png" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
  });
  if (!result.success) {
    expect(result.message).toContain("Upload the image");
  }
  expect(warn).not.toHaveBeenCalledWith(
    "[DescribeImage] Remote media could not be loaded",
    expect.anything(),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.REMOTE_IMAGE_HOST_UNKNOWN,
    expect.objectContaining({ host: "storage.made-up-host.test" }),
  );
});

it("tells the model a link that redirects to a sign-in page is not shared publicly (prod euhBY_Qjz6gxBvzM)", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      host: "drive.google.com",
      elapsedMs: 392,
      disposition: "policy-refusal",
      policyReason: "Redirect limit exceeded",
      redirectHops: 4,
      redirectHosts: [
        "drive.usercontent.google.com",
        "accounts.google.com",
        "accounts.google.com",
        "accounts.google.com",
      ],
      signInRequired: true,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://drive.google.com/file/d/1aBcDeFgHiJkLmNoPq/view" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  if (!result.success) {
    expect(result.message).toContain("Anyone with the link");
  }
  expect(dispatch).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.REMOTE_MEDIA_SIGN_IN_REQUIRED,
    expect.objectContaining({
      tool: "describe-image",
      host: "drive.google.com",
    }),
  );
});

it("tells the model a bot-challenged host blocks downloads and counts it (prod 3p4TDdNrl95ttPbo, OyrAUFEwHrdel69T)", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      host: "www.wallpapers.invalid",
      elapsedMs: 5,
      disposition: "http-failure",
      status: 403,
      mimeType: "text/html",
      redirectHops: 0,
      botChallenge: true,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://www.wallpapers.invalid/wallpaper-1" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  if (!result.success) {
    expect(result.message).toContain("blocks automated downloads");
  }
  expect(dispatch).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.REMOTE_MEDIA_ACCESS_BLOCKED,
    expect.objectContaining({
      tool: "describe-image",
      host: "www.wallpapers.invalid",
      botChallenge: true,
    }),
  );
});

it.each([
  {
    mediaType: "text/html",
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    denialCode: "describe-image-remote-non-image",
  },
  {
    mediaType: "image/png",
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    denialCode: "describe-image-web-page-input",
  },
])("rejects an HTML page served as $mediaType before calling any vision model", async ({
  mediaType,
  errorType,
  denialCode,
}) => {
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: new Uint8Array(
      Buffer.from("<!doctype html><html><body>Page</body></html>"),
    ),
    mediaType,
    evidence: {
      host: "imgur.com",
      status: 200,
      mimeType: mediaType,
      container: "unrecognized",
      elapsedMs: 120,
      byteLength: 45,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://imgur.com/gallery-fixture" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(dispatch).not.toHaveBeenCalled();
  expect(result).toMatchObject({
    success: false,
    errorType,
  });
  if (!result.success) {
    expect(result.message).toContain("Upload the image");
    expect(httpFailureSource(result)).toMatchObject({ denialCode });
  }
  if (mediaType === "text/html") {
    expect(warn).not.toHaveBeenCalled();
    expect(result).toMatchObject({ expected: true });
  }
});

it("follows the preview image a share page names (one hop)", async () => {
  // Prod oDGvxY3W1VelAV4j 2026-12-18: a jumpshare.com share link answered its
  // 197 KB viewer page and was refused as non-image content.
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const page = (
    body: string,
  ): Awaited<ReturnType<typeof fixtureDownload.downloadVisionMedia>> => ({
    ok: true,
    data: new Uint8Array(Buffer.from(body)),
    mediaType: "text/html",
    evidence: {
      host: "share.example",
      status: 200,
      mimeType: "text/html",
      container: "unrecognized",
      elapsedMs: 50,
      byteLength: body.length,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const download = spyOn(fixtureDownload, "downloadVisionMedia")
    .mockResolvedValueOnce(
      page(
        '<html><head><meta property="og:image" content="https://cdn.share.example/pic.png"></head></html>',
      ),
    )
    .mockResolvedValueOnce(page("<html>still a page</html>"));
  await DescribeImageRepository.describeImage(
    { fileUrl: "https://share.example/v/abc123" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(download).toHaveBeenCalledTimes(2);
  expect(download.mock.calls[1]?.[0].href).toBe(
    "https://cdn.share.example/pic.png",
  );
  expect(warn).toHaveBeenCalledWith(
    "[DescribeImage] Remote media could not be loaded",
    expect.objectContaining({
      mediaDownload: expect.objectContaining({ sharePageFollowed: true }),
    }),
  );
});

it("counts a link to a web page that names no picture and asks for the file", async () => {
  // Prod oDGvxY3W1VelAV4j 2026-12-30: a picture host answered a missing file
  // with status 200 and its "404 - Not Found" page.
  const logger = createEndpointLogger(false, "en-US");
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const body = Buffer.from(
    "<!DOCTYPE html><html><head><title>404 - Not Found</title></head></html>",
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: new Uint8Array(body),
    mediaType: "text/html",
    evidence: {
      host: "i.pictures.example",
      status: 200,
      mimeType: "text/html",
      container: "unrecognized",
      elapsedMs: 8,
      byteLength: body.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://i.pictures.example/gone.png" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.VALIDATION_ERROR,
    expected: true,
  });
  expect(warn).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.WEB_PAGE_GIVEN_AS_IMAGE,
    expect.objectContaining({ host: "i.pictures.example" }),
  );
  expect(dispatch).not.toHaveBeenCalled();
});

it("refuses an ICO favicon with format guidance before paying for any vision call", async () => {
  // Prod 1JTd6PIgpVczBD83 2026-12-15: a favicon.ico (image/x-icon) went to
  // NanoGPT and the Venice fallback; both 400'd and the user got a raw 500.
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  // ICO header (reserved 0, type 1, one image) + a BMP-style payload
  const ico = new Uint8Array(64);
  ico.set([0, 0, 1, 0, 1, 0, 16, 16, 0, 0, 1, 0, 32, 0]);
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: true,
    data: ico,
    mediaType: "image/x-icon",
    evidence: {
      host: "icons.example.com",
      status: 200,
      mimeType: "other",
      container: "unrecognized",
      elapsedMs: 9,
      byteLength: ico.byteLength,
      disposition: "downloaded",
      redirectHops: 0,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://icons.example.com/favicon.ico" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    rootlessToolExecutionContext(),
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.INVALID_FORMAT_ERROR,
    expected: true,
  });
  if (!result.success) {
    expect(result.message).toContain("in ICO format");
    expect(result.message).toContain("PNG, JPEG, GIF or WebP");
  }
  expect(dispatch).not.toHaveBeenCalled();
  expect(deduct).not.toHaveBeenCalled();
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.UNSUPPORTED_IMAGE_FORMAT_REJECTED,
    { tool: "describe-image", mimeType: "image/x-icon" },
  );
});

it("classifies foreign HTTP 403 HTML blocks as remote access blocked without logging a tool failure", async () => {
  const logger = createEndpointLogger(false, "en-US");
  const info = spyOn(logger, "info").mockImplementation(() => undefined);
  const warn = spyOn(logger, "warn").mockImplementation(() => undefined);
  const error = spyOn(logger, "error").mockImplementation(() => undefined);
  const { t } = scopedTranslation.scopedT("en-US");
  const dispatch = spyOn(ProviderFactory, "getProviderForModel");
  const toolCallId = `call-foreign-403-${crypto.randomUUID()}`;
  spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
    hasSystem: false,
    forceSystem: false,
  });
  spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(
    imageVisionModelOptions[0] ?? null,
  );
  spyOn(CreditRepository, "getBalance").mockResolvedValue(
    success({
      total: 100,
      free: 100,
      expiring: 0,
      permanent: 0,
      earned: 0,
      capacity: 100,
      expiresAt: null,
    }),
  );
  spyOn(fixtureDownload, "downloadVisionMedia").mockResolvedValue({
    ok: false,
    evidence: {
      host: "cdn.wallpapers.invalid",
      elapsedMs: 10,
      disposition: "http-failure",
      status: 403,
      mimeType: "text/html",
      redirectHops: 0,
    },
  });
  const result = await DescribeImageRepository.describeImage(
    { fileUrl: "https://cdn.wallpapers.invalid/wallpaper-1.jpg" },
    {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    "en-US",
    logger,
    t,
    undefined,
    {
      ...rootlessToolExecutionContext(),
      callerToolCallId: toolCallId,
    },
  );
  expect(result).toMatchObject({
    success: false,
    errorType: ErrorResponseTypes.FORBIDDEN,
  });
  if (!result.success) {
    expect(result.message).toContain("blocks automated downloads");
    expect(httpFailureSource(result)).toEqual({
      stage: "handler-result",
      denialCode: "describe-image-remote-blocked",
      evidence: {
        disposition: "http-failure",
        status: 403,
        host: "cdn.wallpapers.invalid",
      },
    });
    logToolCallFailure({
      logger,
      toolCallId,
      toolName: "execute-tool",
      targetToolName: "describe_image",
      error: result,
      model: "fixture-model",
    });
  }
  expect(dispatch).not.toHaveBeenCalled();
  expect(warn).not.toHaveBeenCalled();
  // The failed call keeps its own row; the outcome above counts the host.
  expect(error).toHaveBeenCalledTimes(1);
  expect(error).toHaveBeenCalledWith(
    TOOL_CALL_FAILED,
    expect.objectContaining({
      targetToolName: "describe_image",
      denialCode: "describe-image-remote-blocked",
    }),
  );
  expect(info).toHaveBeenCalledWith(
    OperationalOutcome.REMOTE_MEDIA_ACCESS_BLOCKED,
    expect.objectContaining({
      tool: "describe-image",
      host: "cdn.wallpapers.invalid",
      status: 403,
      botChallenge: false,
    }),
  );
});

it.each([
  "en-US",
  "de-DE",
  "pl-PL",
  "es-ES",
  "fr-FR",
  "it-IT",
  "sk-SK",
  "hi-IN",
  "id-ID",
  "pt-BR",
] as const)(
  "says plainly in %s that a model paused by its provider is unavailable",
  async (locale) => {
    const { t } = scopedTranslation.scopedT(locale);
    const logger = createEndpointLogger(false, locale);
    const model = imageVisionModelOptions.find(
      (option) => option.apiProvider === ApiProvider.NANO_GPT,
    );
    if (!model) {
      expect.unreachable("Expected a NanoGPT vision route");
    }
    spyOn(inferenceState, "getInstanceInferenceState").mockResolvedValue({
      hasSystem: false,
      forceSystem: false,
    });
    spyOn(ModalityResolver, "resolveImageVisionModel").mockReturnValue(model);
    spyOn(ModalityResolver, "nextSameModelRoute").mockReturnValue(null);
    spyOn(spending, "protectedBalance").mockResolvedValue(success(100));
    const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
    spyOn(CreditRepository, "getBalance").mockResolvedValue(
      success({
        total: 100,
        free: 100,
        permanent: 0,
        expiring: 0,
        earned: 0,
        capacity: 100,
        expiresAt: null,
      }),
    );
    const send = mock(async () =>
      Response.json(
        {
          error: {
            message:
              "Access to OpenAI models (GPT) is temporarily restricted for this account because of content policy violations. Current restriction ends at 2099-12-31 12:38 UTC.",
            code: "account_temporarily_restricted",
          },
        },
        { status: 403 },
      ),
    );
    spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
      createNanoGPT(
        logger,
        Object.assign(send, { preconnect: fetch.preconnect }),
      ),
    );
    const png = await sharp({
      create: { width: 8, height: 8, channels: 3, background: "#f00" },
    })
      .png()
      .toBuffer();
    const result = await DescribeImageRepository.describeImage(
      { fileUrl: `data:image/png;base64,${png.toString("base64")}` },
      {
        isPublic: true,
        leadId: crypto.randomUUID(),
        roles: [UserPermissionRole.PUBLIC],
      },
      locale,
      logger,
      t,
      undefined,
      rootlessToolExecutionContext(),
    );
    expect(send).toHaveBeenCalled();
    expect(result).toMatchObject({
      success: false,
      message: aiStreamTranslation
        .scopedT(locale)
        .t("errors.providerAccountHeld", { model: model.name }),
    });
    expect(deduct).not.toHaveBeenCalled();
  },
);

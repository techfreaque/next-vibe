/**
 * describe_audio through the AI tool path (the route handler the AI loop
 * dispatches), in fixture mode: the audio-model call records once into
 * src/generated/ai-fixtures/http-cache/describe-audio-tool/ and replays on
 * every later run. The clip is a stored file of the caller's (a short real
 * voice sample); the model gets its bytes, the answer comes back as text with
 * the model id and a billed credit cost.
 */

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  mock,
  spyOn,
} from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

import { inArray } from "drizzle-orm";
import { getRouteHandler } from "@/generated/routes/handlers";
import {
  makeHeadlessContext,
  type ToolExecutionContext,
} from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { z } from "zod";

import { CreditRepository } from "@/credits/repository";

import { createNanoGPT } from "../../ai-stream/providers/nano-gpt/nano-gpt";
import { ProviderFactory } from "../../ai-stream/repository/model-choice/infra";
import { ModalityResolver } from "../../ai-stream/repository/model-choice/modality-resolver";
import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import { seedFixtureThread } from "../../ai-stream/testing/fixture-seed";
import { fixtures } from "../../ai-stream/testing/fixtures.db";
import { getStorageAdapter } from "../../chat/storage/index";
import { agentEnv } from "../../env";
import * as providerAvailability from "../../availability/env-availability";
import {
  AudioVisionModelId,
  audioVisionModelOptions,
} from "../../ai-stream/vision-models";
import { DESCRIBE_AUDIO_ALIAS } from "./constants";

const logger = createEndpointLogger(false, defaultLocale);
const VOICE = readFileSync(
  path.join(process.cwd(), "src/generated/ai-fixtures/media/test-voice-clone.mp3"),
);

describe("describe_audio (AI tool path, fixture replay)", () => {
  let owner: E2ECreditUser | undefined;
  let stranger: E2ECreditUser | undefined;
  const scopes: string[] = [];
  const stored: Array<{ fileId: string; threadId: string }> = [];
  const savedProviderKey = agentEnv.OPENROUTER_API_KEY;
  let audioUrl = "";

  async function fixtureContext(prefix: string): Promise<ToolExecutionContext> {
    const scope = crypto.randomUUID();
    scopes.push(scope);
    await seedFixtureThread(scope, prefix, false);
    return {
      ...makeHeadlessContext(undefined, undefined, "UTC"),
      fixtureScopeId: scope,
    };
  }

  beforeAll(async () => {
    owner = await createE2ECreditUser("describe-audio-owner", 50);
    stranger = await createE2ECreditUser("describe-audio-stranger", 50);
    const threadId = crypto.randomUUID();
    const upload = await getStorageAdapter().uploadFile(VOICE, {
      filename: "voice.mp3",
      mimeType: "audio/mpeg",
      threadId,
      userId: owner.user.id,
    });
    audioUrl = upload.url;
    stored.push({ fileId: upload.fileId, threadId });
  }, 60_000);

  beforeEach(async () => {
    const availability = await providerAvailability.getEnvAvailability();
    agentEnv.OPENROUTER_API_KEY = "fixture";
    spyOn(providerAvailability, "getEnvAvailability").mockResolvedValue({
      ...availability,
      openRouter: true,
    });
  });

  afterEach(() => {
    agentEnv.OPENROUTER_API_KEY = savedProviderKey;
    spyOn(providerAvailability, "getEnvAvailability").mockRestore();
  });

  afterAll(async () => {
    if (scopes.length > 0) {
      await db.delete(fixtures).where(inArray(fixtures.threadId, scopes));
    }
    for (const file of stored) {
      await getStorageAdapter().deleteFile(file.fileId, file.threadId);
    }
    await owner?.remove();
    await stranger?.remove();
  });

  it("listens to the caller's clip with an audio model and bills it", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const handler = await getRouteHandler(DESCRIBE_AUDIO_ALIAS);
    expect(handler).toBeDefined();
    const result = await handler?.({
      data: {
        fileUrl: audioUrl,
        context: "Answer in at most three short sentences.",
      },
      urlPathParams: {},
      user: owner.user,
      platform: Platform.AI,
      locale: defaultLocale,
      logger,
      toolExecutionContext: await fixtureContext("describe-audio-tool"),
    });
    expect(result && "success" in result && result.success, JSON.stringify(result).slice(0, 600)).toBe(true);
    if (!result || !("success" in result) || !result.success) {
      return;
    }
    const data = z
      .object({ text: z.string(), model: z.string(), creditCost: z.number() })
      .parse(result.data);
    expect(data.text.length).toBeGreaterThan(20);
    expect(audioVisionModelOptions.some((model) => model.id === data.model)).toBe(true);
    expect(data.creditCost).toBeGreaterThan(0);
  }, 120_000);

  it("refuses another user's clip before any model call", async () => {
    if (!stranger) {
      expect.unreachable("stranger not created");
    }
    const handler = await getRouteHandler(DESCRIBE_AUDIO_ALIAS);
    const result = await handler?.({
      data: { fileUrl: audioUrl },
      urlPathParams: {},
      user: stranger.user,
      platform: Platform.AI,
      locale: defaultLocale,
      logger,
      toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
    });
    expect(result).toMatchObject({ success: false, errorType: ErrorResponseTypes.NOT_FOUND });
  });

  it("explains an upstream audio size rejection without retrying or charging", async () => {
    const model = audioVisionModelOptions.find(
      (option) => option.id === AudioVisionModelId.MIMO_V2_6_FLASH,
    );
    if (!owner || !model) {
      expect.unreachable("audio fixture not available");
    }
    const rejected = mock(async () =>
      Response.json(
        { error: { message: "Payload Too Large", code: 413 } },
        { status: 413, headers: { "x-generation-id": "gen-audio-size-fixture" } },
      ),
    );
    const error = mock<typeof logger.error>();
    const resolveModel = spyOn(ModalityResolver, "resolveAudioVisionModel")
      .mockReturnValue(model);
    const resolveFallback = spyOn(ModalityResolver, "nextSameModelRoute")
      .mockReturnValue(null);
    const provider = spyOn(ProviderFactory, "getProviderForModel").mockReturnValue(
      createNanoGPT(logger, Object.assign(rejected, { preconnect: fetch.preconnect })),
    );
    const deduct = spyOn(CreditRepository, "deductCreditsForModelUsage");
    try {
      const handler = await getRouteHandler(DESCRIBE_AUDIO_ALIAS);
      const result = await handler?.({
        data: { fileUrl: audioUrl },
        urlPathParams: {},
        user: owner.user,
        platform: Platform.AI,
        locale: defaultLocale,
        logger: { ...logger, error },
        toolExecutionContext: makeHeadlessContext(undefined, undefined, "UTC"),
      });

      expect(result).toMatchObject({
        success: false,
        message: expect.stringContaining(
          "Upload a smaller file or use a shorter clip.",
        ),
      });
      expect(rejected).toHaveBeenCalledTimes(1);
      expect(deduct).not.toHaveBeenCalled();
      expect(error).toHaveBeenCalledWith(
        "[DescribeAudio] Vision model failed",
        expect.objectContaining({
          inlineAudioBytes: VOICE.byteLength,
          visionAttempt: expect.objectContaining({ upstreamStatus: 413 }),
        }),
      );
    } finally {
      deduct.mockRestore();
      provider.mockRestore();
      resolveFallback.mockRestore();
      resolveModel.mockRestore();
    }
  });
});

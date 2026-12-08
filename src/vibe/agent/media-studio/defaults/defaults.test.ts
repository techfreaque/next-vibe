/**
 * Saved Studio defaults: saved per account, then filled into generation
 * requests that leave a field out. Runs against the Atlas DB with a
 * disposable user; generates nothing (request defaults only).
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { rootlessToolExecutionContext } from "next-vibe/core/execution-context";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { Platform } from "next-vibe/platforms/platforms";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";

import { getEnvAvailability } from "../../env-availability";
import {
  filterImageGenModels,
  ImageGenModelId,
} from "../../image-generation/models";
import { ImageGenerationRepository } from "../../image-generation/repository";
import {
  filterVideoGenModels,
  VideoGenModelId,
} from "../../video-generation/models";
import { VideoGenerationRepository } from "../../video-generation/repository";
import {
  studioImageModelSelection,
  studioVideoModelSelection,
} from "./apply";
import definitions from "./definition";

describe("Studio defaults", () => {
  let user: JwtPrivatePayloadType | undefined;
  const cleanups: (() => Promise<void>)[] = [];

  beforeAll(async () => {
    const tag = crypto.randomUUID().slice(0, 8);
    const created = await createTestUser(
      `studio-defaults-${tag}@example.com`,
      "Studio Defaults",
    );
    expect(created.success).toBe(true);
    if (created.success) {
      const id = created.data.user.id;
      cleanups.push(() => deleteTestUser(id));
      user = created.data.user;
    }
  });

  afterAll(async () => {
    for (const cleanup of cleanups) {
      await cleanup();
    }
  });

  const ctx = (
    account: JwtPrivatePayloadType,
    platform: Platform,
  ): Parameters<typeof ImageGenerationRepository.getRequestDefaults>[0] => ({
    user: account,
    locale: "en-US",
    platform,
    toolExecutionContext: rootlessToolExecutionContext(),
  });

  it("starts empty and rejects fields of the other tool", async () => {
    const empty = await sendTestRequest({
      endpoint: definitions.GET,
      user,
      toolExecutionContext: undefined,
    });
    expect(empty).toMatchObject({ success: true, data: { image: {}, video: {} } });

    const wrong = await sendTestRequest({
      endpoint: definitions.POST,
      data: { kind: "image", duration: 5 },
      user,
      toolExecutionContext: undefined,
    });
    expect(wrong.success).toBe(false);

    const unknown = await sendTestRequest({
      endpoint: definitions.POST,
      data: { kind: "video", model: ImageGenModelId.QWEN_EDIT },
      user,
      toolExecutionContext: undefined,
    });
    expect(unknown.success).toBe(false);
  });

  it("fills a left-out image ratio and model, and keeps explicit values", async () => {
    const saved = await sendTestRequest({
      endpoint: definitions.POST,
      data: {
        kind: "image",
        model: ImageGenModelId.CHROMA,
        aspectRatio: "2:3",
      },
      user,
      toolExecutionContext: undefined,
    });
    expect(saved).toMatchObject({
      success: true,
      data: { image: { model: ImageGenModelId.CHROMA, aspectRatio: "2:3" } },
    });
    if (!user) {
      return expect(user).toBeDefined();
    }
    const availability = await getEnvAvailability();
    const expectedModel = filterImageGenModels(
      studioImageModelSelection(ImageGenModelId.CHROMA),
      user,
      availability,
    )[0]?.id;

    // AI call without model or ratio: both come from the saved defaults.
    const filled = await ImageGenerationRepository.getRequestDefaults(
      ctx(user, Platform.AI),
      { prompt: "a lighthouse" },
    );
    expect(filled.model).toBe(expectedModel);
    if (expectedModel === ImageGenModelId.CHROMA) {
      expect(filled.aspectRatio).toBe("2:3");
    }

    // Explicit ratio wins; "auto" means none, so nothing is filled in.
    for (const aspectRatio of ["16:9", "auto"] as const) {
      const kept = await ImageGenerationRepository.getRequestDefaults(
        ctx(user, Platform.AI),
        { prompt: "a lighthouse", aspectRatio },
      );
      expect(kept.aspectRatio).toBeUndefined();
    }

    // Chroma has no 9:16: a saved 9:16 is left out, never an error.
    await sendTestRequest({
      endpoint: definitions.POST,
      data: { kind: "image", aspectRatio: "9:16" },
      user,
      toolExecutionContext: undefined,
    });
    const unsupported = await ImageGenerationRepository.getRequestDefaults(
      ctx(user, Platform.CLI),
      { prompt: "a lighthouse", model: ImageGenModelId.CHROMA },
    );
    expect(unsupported).toEqual({});

    // A person's explicit model pick stays; the saved ratio still applies
    // when that model supports it.
    const explicit = await ImageGenerationRepository.getRequestDefaults(
      ctx(user, Platform.CLI),
      { prompt: "a lighthouse", model: ImageGenModelId.QWEN_EDIT },
    );
    expect(explicit.model).toBeUndefined();
  });

  it("never sends a saved ratio to an edit model that keeps the source shape", async () => {
    if (!user) {
      return expect(user).toBeDefined();
    }
    await sendTestRequest({
      endpoint: definitions.POST,
      data: { kind: "image", aspectRatio: "9:16" },
      user,
      toolExecutionContext: undefined,
    });
    const patch = await ImageGenerationRepository.getRequestDefaults(
      ctx(user, Platform.CLI),
      {
        prompt: "make it night",
        model: ImageGenModelId.QWEN_EDIT,
        inputMediaUrl: "https://example.com/source.png",
      },
    );
    expect(patch.aspectRatio).toBeUndefined();
  });

  it("fills left-out video length, ratio and resolution the route supports", async () => {
    const saved = await sendTestRequest({
      endpoint: definitions.POST,
      data: {
        kind: "video",
        model: VideoGenModelId.VEO_3_1,
        aspectRatio: "9:16",
        duration: 8,
        resolution: "1080p",
      },
      user,
      toolExecutionContext: undefined,
    });
    expect(saved.success).toBe(true);
    if (!user) {
      return expect(user).toBeDefined();
    }
    const availability = await getEnvAvailability();
    const expectedModel = filterVideoGenModels(
      studioVideoModelSelection(VideoGenModelId.VEO_3_1),
      user,
      availability,
    )[0]?.id;
    const filled = await VideoGenerationRepository.getRequestDefaults(
      ctx(user, Platform.MCP),
      { prompt: "waves at dusk" },
    );
    expect(filled.model).toBe(expectedModel);
    if (expectedModel === VideoGenModelId.VEO_3_1) {
      expect(filled).toMatchObject({
        aspectRatio: "9:16",
        duration: 8,
        resolution: "1080p",
      });
    }

    const explicit = await VideoGenerationRepository.getRequestDefaults(
      ctx(user, Platform.MCP),
      {
        prompt: "waves at dusk",
        model: VideoGenModelId.VEO_3_1,
        aspectRatio: "auto",
        duration: 4,
        resolution: "720p",
      },
    );
    expect(explicit).toEqual({});
  });

  it("clears one tool's defaults without touching the other", async () => {
    const cleared = await sendTestRequest({
      endpoint: definitions.POST,
      data: { kind: "image" },
      user,
      toolExecutionContext: undefined,
    });
    expect(cleared).toMatchObject({
      success: true,
      data: { image: {}, video: { model: VideoGenModelId.VEO_3_1 } },
    });
  });
});

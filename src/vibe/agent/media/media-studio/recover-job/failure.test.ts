import { afterAll, expect, test } from "bun:test";
import type { ErrorResponseType } from "next-vibe/core/route/response.schema";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { httpFailureSource } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { envAvailability } from "../../../availability/env-availability";
import { ApiProvider } from "../../../models/models";
import { VideoGenModelId } from "../../video-generation/models";
import { recoveredJobFailure } from "./failure";
import {
  isPendingRecoveredJob,
  type RetrievedJob,
  retrieveMediaJob,
} from "./retrieve";

// The models a refusal names are those this installation can reach.
const { veniceAI } = envAvailability;
envAvailability.veniceAI = true;
afterAll(() => {
  envAvailability.veniceAI = veniceAI;
});

async function veniceAnswer(
  payload: Record<string, string | boolean>,
  status: number,
): Promise<RetrievedJob | null> {
  return await retrieveMediaJob({
    kind: "video",
    route: {
      apiProvider: ApiProvider.VENICE_AI,
      providerModel: "wan-2-2-enhanced-image-to-video",
    },
    providerJobId: "q-1",
    fetchImpl: Object.assign(
      async (): Promise<Response> => Response.json(payload, { status }),
      { preconnect: fetch.preconnect },
    ),
  });
}

async function failureOf(
  modelId: string,
  answer: RetrievedJob | null,
): Promise<ErrorResponseType> {
  return await recoveredJobFailure({
    kind: "video",
    modelId,
    apiProvider: ApiProvider.VENICE_AI,
    logger: createEndpointLogger(false, "en-US"),
    answer,
    user: {
      isPublic: true,
      leadId: crypto.randomUUID(),
      roles: [UserPermissionRole.PUBLIC],
    },
    locale: "en-US",
  });
}

// Prod pdL_mNnnQAIGaNYx 2026-12-30.
const refusal = {
  error: "Your input was blocked by content moderation.",
  credits_refunded: true,
};

test("a refusal after the hand-over says so and asks for a change", async () => {
  const answer = await veniceAnswer(refusal, 422);
  expect(isPendingRecoveredJob(answer, 20_000)).toBe(false);
  const failure = await failureOf(
    VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
    answer,
  );
  expect(failure.errorType).toEqual(ErrorResponseTypes.BAD_REQUEST);
  expect(failure.message).toContain(
    "blocked by content moderation. This model will refuse the same prompt again",
  );
  // Nothing is less filtered than an uncensored model.
  expect(failure.message).not.toContain("Models with looser content rules");
});

test("the refusal of a mainstream model names less filtered ones", async () => {
  const failure = await failureOf(
    VideoGenModelId.HAILUO_2_3_FAST_I2V,
    await veniceAnswer(refusal, 422),
  );
  expect(failure.message).toMatch(/Models with looser content rules: \w/);
});

test("any other failure names the provider's reason and its code", async () => {
  const failure = await failureOf(
    VideoGenModelId.WAN_2_2_ENHANCED_UNCENSORED,
    await veniceAnswer({ error: "Render failed", credits_refunded: true }, 500),
  );
  expect(failure.errorType).toEqual(ErrorResponseTypes.EXTERNAL_SERVICE_ERROR);
  expect(failure.message).toContain("HTTP 500: Render failed");
  expect(httpFailureSource(failure)?.denialCode).toBe("video-provider-outage");
  // Prod uWxkE-o2FWJ8mdDU 2027-01-01: the caller read only "Generation failed".
  const spoken = await failureOf(VideoGenModelId.HAILUO_2_3_FAST_I2V, {
    state: "failed",
    detail: "failed: Request failed, try new API call",
  });
  expect(spoken.message).toContain(
    "right now: Request failed, try new API call",
  );
  expect(httpFailureSource(spoken)?.denialCode).toBe("video-provider-outage");
  const unclear = await failureOf(VideoGenModelId.HAILUO_2_3_FAST_I2V, {
    state: "failed",
    detail: "completed without a retrievable video",
  });
  expect(unclear.message).toMatch(
    /^Video generation failed: completed without a retrievable video$/,
  );
});

test("a job without any answer keeps the short text and a code", async () => {
  const failure = await failureOf(VideoGenModelId.HAILUO_2_3_FAST_I2V, null);
  expect(failure.message).toMatch(/^Generation failed$/);
  expect(httpFailureSource(failure)?.denialCode).toBe(
    "media-job-failed-after-hand-over",
  );
});

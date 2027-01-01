/**
 * Sound effects end to end through the real repository: Venice audio queue
 * and retrieve, storage upload and the billing ledger, replayed from
 * src/generated/ai-fixtures/http-cache/vibe-agent-sound-effects/.
 *
 * The folder is a real paid recording (one 2 s ElevenLabs clip, 2026-12-06,
 * $0.0046). With no recording present the test runs live once and records
 * when VIBE_TEST_ALLOW_PAID=<this file> and VENICE_AI_API_KEY are set.
 */

import { existsSync, readdirSync } from "node:fs";

import { afterAll, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { and, eq, gte, inArray, or } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { hasReportedHttpRefusal } from "next-vibe/logger/security-event";
import { createEndpointLogger } from "next-vibe/logger/server";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditFundingType } from "@/credits/enum";
import { toLedgerCredits } from "@/credits/precision";
import {
  CREDIT_VALUE_USD,
  STANDARD_MARKUP_PERCENTAGE,
} from "@/products/constants";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../ai-stream/testing/e2e-credit-user";
import * as fixtureFetch from "../../ai-stream/testing/fetch-cache";
import { seedFixtureThread } from "../../ai-stream/testing/fixture-seed";
import { fixtures } from "../../ai-stream/testing/fixtures.db";
import { agentEnv } from "../../env";
import * as envAvailability from "../../availability/env-availability";
import { ApiProvider, getFreeTierCreditRatio } from "../../models/models";
import { TARGET_NET_MARGIN } from "../../models/pricing/provider-margin";
import { takeMediaToolTiming } from "../shared/media-tool-timing";
import definition from "./definition";
import { scopedTranslation } from "./i18n";
import {
  getSoundEffectModel,
  resolveSoundEffectSeconds,
  SOUND_EFFECT_MAX_SECONDS,
  SoundEffectModelId,
  soundEffectCredits,
  soundEffectModels,
  soundEffectProviderCredits,
} from "./models";
import { SoundEffectRepository } from "./repository";

const PREFIX = "vibe-agent-sound-effects";
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);

async function usageSince(
  userId: string,
  since: Date,
): Promise<
  Array<
    Pick<
      typeof creditTransactions.$inferSelect,
      "amount" | "modelId" | "fundingType"
    >
  >
> {
  const leadIds = (
    await db
      .select({ leadId: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, userId))
  ).map((row) => row.leadId);
  const rows = await db
    .select({
      amount: creditTransactions.amount,
      modelId: creditTransactions.modelId,
      fundingType: creditTransactions.fundingType,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        leadIds.length > 0
          ? or(
              eq(creditWallets.userId, userId),
              inArray(creditWallets.leadId, leadIds),
            )
          : eq(creditWallets.userId, userId),
        gte(creditTransactions.createdAt, since),
      ),
    );
  return rows.filter((row) => row.amount < 0);
}

describe("sound effect pricing", () => {
  it("clamps the length to each model's range", () => {
    const eleven = getSoundEffectModel(SoundEffectModelId.ELEVENLABS_SFX_V2);
    expect(resolveSoundEffectSeconds(eleven, SOUND_EFFECT_MAX_SECONDS)).toBe(
      eleven.maxSeconds,
    );
    expect(resolveSoundEffectSeconds(eleven, 0)).toBe(eleven.minSeconds);
    expect(resolveSoundEffectSeconds(eleven, undefined)).toBe(
      eleven.defaultSeconds,
    );
  });

  it("prices each clip at Venice's whole-cent job bill", () => {
    // POST https://api.venice.ai/api/v1/audio/quote, 2026-12-11.
    const quotes: [SoundEffectModelId, number, number][] = [
      [SoundEffectModelId.SONILO_SFX_V1_1, 2, 0.01],
      [SoundEffectModelId.SONILO_SFX_V1_1, 5, 0.02],
      [SoundEffectModelId.SONILO_SFX_V1_1, 10, 0.03],
      [SoundEffectModelId.SONILO_SFX_V1_1, 30, 0.07],
      [SoundEffectModelId.ELEVENLABS_SFX_V2, 20, 0.05],
      [SoundEffectModelId.MMAUDIO_V2, 10, 0.01],
    ];
    for (const [id, seconds, usd] of quotes) {
      expect(
        soundEffectProviderCredits(soundEffectModels[id], seconds) *
          CREDIT_VALUE_USD,
      ).toBeCloseTo(usd, 6);
    }
  });

  it("bills every route at the standard markup over its provider bill", () => {
    for (const model of Object.values(soundEffectModels)) {
      const seconds = 10;
      const providerUsd =
        soundEffectProviderCredits(model, seconds) * CREDIT_VALUE_USD;
      const chargedUsd = soundEffectCredits(model, seconds) * CREDIT_VALUE_USD;
      // At least the markup that keeps the 30% net margin rule.
      expect(chargedUsd).toBeGreaterThanOrEqual(
        providerUsd * (1 + STANDARD_MARKUP_PERCENTAGE),
      );
      expect(1 - providerUsd / chargedUsd).toBeGreaterThan(TARGET_NET_MARGIN);
    }
  });
});

describe("Venice sound effect (recorded)", () => {
  let buyer: E2ECreditUser | undefined;
  const scope = crypto.randomUUID();
  const originalKey = agentEnv.VENICE_AI_API_KEY;
  const originalReplayOnly = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const recorded =
    existsSync(fixtureFetch.cacheDir(PREFIX)) &&
    readdirSync(fixtureFetch.cacheDir(PREFIX)).some((f) =>
      f.endsWith("-res.json"),
    );

  beforeAll(async () => {
    if (recorded) {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
      agentEnv.VENICE_AI_API_KEY = originalKey ?? "fixture-only";
    }
    spyOn(envAvailability, "getEnvAvailability").mockResolvedValue({
      ...(await envAvailability.getEnvAvailability()),
      veniceAI: true,
    });
    await seedFixtureThread(scope, PREFIX, false);
    buyer = await createE2ECreditUser("sound-effects", 100);
  }, 60_000);

  afterAll(async () => {
    try {
      await db.delete(fixtures).where(inArray(fixtures.threadId, [scope]));
      await buyer?.remove();
    } finally {
      agentEnv.VENICE_AI_API_KEY = originalKey;
      if (originalReplayOnly === undefined) {
        delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
      } else {
        process.env["VIBE_FIXTURE_REPLAY_ONLY"] = originalReplayOnly;
      }
    }
  }, 60_000);

  it("stores a 2 s clip and settles it at the free allowance price", async () => {
    if (!buyer) {
      expect.unreachable("buyer not created");
    }
    const since = new Date();
    const data = definition.POST.requestSchema.parse({
      prompt: "A single wooden door knock",
      durationSeconds: 2,
    });
    const result = await SoundEffectRepository.generate(
      data,
      buyer.user,
      defaultLocale,
      logger,
      t,
      {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        fixtureScopeId: scope,
      },
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    if (!result.success) {
      return;
    }
    // Our own storage, never the provider bytes as a data: URI.
    expect(result.data.audioUrl).toContain("/files/");
    expect(result.data.audioUrl.startsWith("data:")).toBe(false);
    expect(result.data.generatedSeconds).toBe(2);

    const model = getSoundEffectModel(SoundEffectModelId.ELEVENLABS_SFX_V2);
    const expected = soundEffectCredits(model, 2);
    // The free allowance pays the free price, and the result says so.
    expect(result.data.creditCost).toBe(
      toLedgerCredits(expected * getFreeTierCreditRatio(model.apiProvider)),
    );

    const debits = await usageSince(buyer.user.id, since);
    expect(debits).toEqual([
      {
        amount: -toLedgerCredits(
          expected * getFreeTierCreditRatio(model.apiProvider),
        ),
        modelId: model.id,
        fundingType: CreditFundingType.FREE_ALLOWANCE,
      },
    ]);
    expect(model.apiProvider).toBe(ApiProvider.VENICE_AI);
  }, 300_000);

  it("refuses a prompt longer than the model accepts before any provider call", async () => {
    if (!buyer) {
      expect.unreachable("buyer not created");
    }
    const model = getSoundEffectModel(SoundEffectModelId.ELEVENLABS_SFX_V2);
    const result = await SoundEffectRepository.generate(
      definition.POST.requestSchema.parse({
        prompt: "a".repeat(model.promptLimit + 1),
        model: model.id,
      }),
      buyer.user,
      defaultLocale,
      logger,
      t,
      makeHeadlessContext(undefined, undefined, "UTC"),
    );
    expect(result.success).toBe(false);
  });

  it("counts a Venice sound-effect refusal once on the tool path", async () => {
    if (!buyer) {
      expect.unreachable("buyer not created");
    }
    const since = new Date();
    const policyLogger = createEndpointLogger(false, defaultLocale);
    using info = spyOn(policyLogger, "info");
    using fetchFixture = spyOn(fixtureFetch, "createFixtureFetch");
    fetchFixture.mockReturnValue(
      Object.assign(
        async () =>
          Response.json(
            { error: "Description rejected" },
            { status: 422, headers: { "x-request-id": "fixture-policy" } },
          ),
        { preconnect: fetch.preconnect },
      ),
    );
    const toolCallId = `sound-fx-refusal-${crypto.randomUUID()}`;
    const result = await SoundEffectRepository.generate(
      definition.POST.requestSchema.parse({
        prompt: "A single wooden door knock",
        durationSeconds: 2,
      }),
      buyer.user,
      defaultLocale,
      policyLogger,
      t,
      {
        ...makeHeadlessContext(undefined, undefined, "UTC"),
        callerToolCallId: toolCallId,
        currentToolMessageId: crypto.randomUUID(),
      },
    );
    expect(result.success).toBe(false);
    expect(!result.success && hasReportedHttpRefusal(result)).toBe(true);
    expect(takeMediaToolTiming({ threadId: undefined, callerToolCallId: toolCallId })).toEqual({
      tool: "generate_sound_effect",
      attempts: [
        expect.objectContaining({
          provider: ApiProvider.VENICE_AI,
          outcome: "content-refusal",
          requestId: "fixture-policy",
        }),
      ],
    });
    expect(
      info.mock.calls.filter(
        ([message]) =>
          message === OperationalOutcome.VENICE_SOUND_EFFECT_POLICY_REFUSED,
      ),
    ).toEqual([
      [
        OperationalOutcome.VENICE_SOUND_EFFECT_POLICY_REFUSED,
        expect.objectContaining({ stage: "queue", status: 422 }),
      ],
    ]);
    expect(await usageSince(buyer.user.id, since)).toHaveLength(0);
  });
});

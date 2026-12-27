/**
 * A spoken chunk plays before its cost is known.
 *
 * Prod 2026-12-20..26: every OpenRouter speech chunk waited up to 5 s for the
 * cost receipt before it was sent to the listener, and 137 of them were billed
 * at list price because the receipt came later still.
 */

import { afterEach, beforeAll, describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { createEndpointLogger } from "next-vibe/logger/server";

import { CreditRepository } from "@/credits/repository";

import { getEnvAvailability } from "../../../env-availability";
import { ModelSelectionType } from "../../../skills/enum";
import { TtsModelId } from "../../../text-to-speech/models";
import {
  type TtsReportedCost,
  TtsSynthesis,
} from "../../../text-to-speech/synthesis";
import { VoicesRepository } from "../../../text-to-speech/voices/repository";
import { StreamingTTSHandler } from "./streaming-tts";

const owner = {
  isPublic: false as const,
  id: "00000000-0000-4000-8000-000000000002",
  leadId: "00000000-0000-4000-8000-000000000003",
  roles: [UserPermissionRole.ADMIN],
};

let availability: Awaited<ReturnType<typeof getEnvAvailability>>;
beforeAll(async () => {
  // Loads the whole env: seconds on a busy machine, not part of the test.
  availability = await getEnvAvailability();
}, 60_000);

const restore: (() => void)[] = [];
afterEach(() => {
  for (const undo of restore.splice(0)) {
    undo();
  }
});

describe("streaming TTS billing", () => {
  it("sends the audio and ends the reply before the receipt, then bills its real cost", async () => {
    const receipt = Promise.withResolvers<TtsReportedCost>();
    const synthesis = spyOn(TtsSynthesis, "run").mockImplementation(
      (params) => {
        expect(params.deferCost).toBe(true);
        return Promise.resolve(
          success({
            audioUrl: "https://audio.example.test/chunk.mp3",
            providerJobId: "gen-tts-fixture",
            readCost: () => receipt.promise,
            model: params.primary,
          }),
        );
      },
    );
    const voices = spyOn(
      VoicesRepository,
      "resolveChatVoice",
    ).mockResolvedValue(null);
    const debit = spyOn(
      CreditRepository,
      "deductCreditsForTTS",
    ).mockResolvedValue(success({ charged: 0 }));
    restore.push(
      () => synthesis.mockRestore(),
      () => voices.mockRestore(),
      () => debit.mockRestore(),
    );

    const sent: string[] = [];
    const voice = new StreamingTTSHandler({
      wsEmit: (
        slug,
      ): { delivered: boolean; relayed: boolean; dropped: boolean } => {
        sent.push(slug);
        return { delivered: true, relayed: false, dropped: false };
      },
      logger: createEndpointLogger(false, defaultLocale),
      locale: defaultLocale,
      voiceModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.ORPHEUS_LEO,
      },
      language: "en",
      user: owner,
      enabled: true,
      availability: { ...availability, openRouter: true },
      toolExecutionContext: makeHeadlessContext(
        undefined,
        crypto.randomUUID(),
        "UTC",
      ),
    });
    voice.setThreadId(crypto.randomUUID());
    voice.setMessageId(crypto.randomUUID());
    voice.addDelta("This is the only sentence of the reply. ");
    await voice.flush();

    // The chunk and the final marker are out while the receipt is pending.
    expect(sent).toEqual(["audio-chunk", "audio-chunk"]);
    expect(debit).not.toHaveBeenCalled();

    receipt.resolve({ providerCostUsd: 0.0042 });
    while (debit.mock.calls.length === 0) {
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 1);
      });
    }
    expect(debit).toHaveBeenCalledTimes(1);
    const [, , , , , attribution, upstreamCost] = debit.mock.calls[0] ?? [];
    expect(attribution?.providerJobId).toBe("gen-tts-fixture");
    expect(upstreamCost?.upstreamCostUsd).toBe(0.0042);
    expect(upstreamCost?.fallbackCostUsd).toBe(0);
  });
});

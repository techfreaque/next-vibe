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
import { z } from "zod";

import { CreditRepository } from "@/credits/repository";

import { getEnvAvailability } from "../../../availability/env-availability";
import { ModelSelectionType } from "../../../skills/enum";
import { TtsModelId } from "../../../media/text-to-speech/models";
import {
  type TtsReportedCost,
  TtsSynthesis,
} from "../../../media/text-to-speech/synthesis";
import { VoicesRepository } from "../../../media/text-to-speech/voices/repository";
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

const audioPayload = z.object({
  responseData: z.object({ chunkIndex: z.number(), audioIsFinal: z.boolean() }),
});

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

  it("synthesizes later chunks side by side, at most three, and delivers them in text order", async () => {
    const gates: PromiseWithResolvers<void>[] = [];
    let running = 0;
    let peak = 0;
    const synthesis = spyOn(TtsSynthesis, "run").mockImplementation(
      async (params) => {
        const gate = Promise.withResolvers<void>();
        gates.push(gate);
        running += 1;
        peak = Math.max(peak, running);
        await gate.promise;
        running -= 1;
        return success({
          audioUrl: `https://audio.example.test/${params.text.length}.mp3`,
          providerJobId: "gen-tts-fixture",
          model: params.primary,
        });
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
    const order: number[] = [];
    const voice = new StreamingTTSHandler({
      wsEmit: (
        slug,
        payload,
      ): { delivered: boolean; relayed: boolean; dropped: boolean } => {
        const audio = audioPayload.safeParse(payload).data;
        if (slug === "audio-chunk" && audio && !audio.responseData.audioIsFinal) {
          order.push(audio.responseData.chunkIndex);
        }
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
    const sentence = `${"word ".repeat(50).trim()}. `;
    for (let i = 0; i < 6; i++) {
      voice.addDelta(sentence);
    }
    const flushing = voice.flush();
    const waitForCalls = async (count: number): Promise<void> => {
      while (gates.length < count) {
        await new Promise<void>((resolve) => {
          setTimeout(resolve, 1);
        });
      }
    };
    // The first chunk goes alone.
    await waitForCalls(1);
    expect(gates.length).toBe(1);
    gates[0]?.resolve();
    // Then up to three at once.
    await waitForCalls(4);
    await new Promise<void>((resolve) => {
      setTimeout(resolve, 20);
    });
    expect(gates.length).toBe(4);
    // Answer them backwards: delivery still follows the text.
    gates[3]?.resolve();
    gates[2]?.resolve();
    gates[1]?.resolve();
    await waitForCalls(6);
    gates[5]?.resolve();
    gates[4]?.resolve();
    await flushing;
    expect(peak).toBe(3);
    expect(order).toEqual([0, 1, 2, 3, 4, 5]);
  });
});

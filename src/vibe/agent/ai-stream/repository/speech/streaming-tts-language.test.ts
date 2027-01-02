/**
 * Read-aloud with a voice that has no voice in its content level for the
 * requested language.
 *
 * Prod 2026-12-08 23:19-00:37: one caller had the uncensored Kokoro voice
 * "Bella" selected with German speech. No uncensored voice speaks German, so
 * every reply logged "[Streaming TTS] No TTS provider available" as an error
 * (67 rows) and showed "No configured voice supports this language". The
 * refusal is correct; the message now names the voice and the language, and
 * the outcome is counted instead of logged as a server fault.
 */

import { describe, expect, it, spyOn } from "bun:test";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import { OperationalOutcome } from "next-vibe/logger/operational-outcomes";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { getEnvAvailability } from "../../../availability/env-availability";
import { ModelSelectionType } from "../../../skills/enum";
import { TtsModelId } from "../../../media/text-to-speech/models";
import { StreamingTTSHandler } from "./streaming-tts";

const publicUser = {
  isPublic: true as const,
  leadId: "00000000-0000-4000-8000-000000000001",
  roles: [UserPermissionRole.PUBLIC],
};

describe("streaming TTS voice language", () => {
  it("names the selected voice and language and counts the outcome", async () => {
    const logger = createEndpointLogger(false, defaultLocale);
    const info = spyOn(logger, "info");
    const error = spyOn(logger, "error");
    const errors: string[] = [];
    const voice = new StreamingTTSHandler({
      wsEmit: (slug, event): { delivered: boolean; relayed: boolean; dropped: boolean } => {
        const frame = z
          .object({ messages: z.array(z.object({ content: z.string() })) })
          .safeParse(event?.responseData);
        if (slug === "error" && frame.success) {
          errors.push(...frame.data.messages.map((m) => m.content));
        }
        return { delivered: true, relayed: false, dropped: false };
      },
      logger,
      locale: defaultLocale,
      voiceModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.KOKORO_BELLA,
      },
      language: "de",
      user: publicUser,
      enabled: true,
      availability: { ...(await getEnvAvailability()), nanoGPT: true },
      toolExecutionContext: makeHeadlessContext(
        undefined,
        crypto.randomUUID(),
        "UTC",
      ),
    });
    voice.setThreadId(crypto.randomUUID());
    voice.setMessageId(crypto.randomUUID());

    voice.addDelta("Hallo, das ist der erste Satz einer Antwort. ");
    await voice.flush();

    expect(info).toHaveBeenCalledWith(
      OperationalOutcome.TTS_VOICE_LANGUAGE_UNSUPPORTED,
      expect.objectContaining({
        voiceId: TtsModelId.KOKORO_BELLA,
        requestedLanguage: "de",
      }),
    );
    expect(
      error.mock.calls.some(
        ([message]) => message === "[Streaming TTS] No TTS provider available",
      ),
    ).toBe(false);
    expect(errors).toHaveLength(1);
    expect(errors[0]).toContain("Bella");
    expect(voice.enabled).toBe(false);
  }, 60_000);
});

describe("streaming TTS pieces without words", () => {
  it("skips a piece of only emoji and keeps the voice on", async () => {
    const errors: string[] = [];
    const voice = new StreamingTTSHandler({
      wsEmit: (slug): { delivered: boolean; relayed: boolean; dropped: boolean } => {
        if (slug === "error") {
          errors.push(slug);
        }
        return { delivered: true, relayed: false, dropped: false };
      },
      logger: createEndpointLogger(false, defaultLocale),
      locale: defaultLocale,
      voiceModelSelection: {
        selectionType: ModelSelectionType.MANUAL,
        manualModelId: TtsModelId.KOKORO_BELLA,
      },
      user: publicUser,
      enabled: true,
      availability: { ...(await getEnvAvailability()), nanoGPT: true },
      toolExecutionContext: makeHeadlessContext(
        undefined,
        crypto.randomUUID(),
        "UTC",
      ),
    });
    voice.setThreadId(crypto.randomUUID());
    voice.setMessageId(crypto.randomUUID());

    voice.addDelta("🎉 ✨ ...");
    await voice.flush();

    expect(errors).toHaveLength(0);
    expect(voice.enabled).toBe(true);
  }, 60_000);
});

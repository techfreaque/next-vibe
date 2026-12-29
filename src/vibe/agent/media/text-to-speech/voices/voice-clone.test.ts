/**
 * My voices end to end through the real repositories: consent gate, clip
 * upload to storage, speech in the cloned voice (Fish Audio S2.1 Pro on
 * OpenRouter, reference clip sent with the request), billing at the clone
 * route's rate, admin block and delete. Replayed from
 * src/generated/ai-fixtures/http-cache/vibe-agent-text-to-speech-voice-clone/.
 *
 * The folder is a real paid recording (one short sentence, 2026-12-06). With
 * no recording present the test runs live once and records (needs
 * OPENROUTER_API_KEY); with one present it is replay only.
 */

import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

import {
  afterAll,
  afterEach,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
  spyOn,
} from "bun:test";
import { and, eq, gte, inArray, or } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import { userLeadLinks } from "next-vibe/identity/lead/db";
import { createEndpointLogger } from "next-vibe/logger/server";
import { Platform } from "next-vibe/platforms/platforms";
import { NextRequest } from "next-vibe/ui/lib/request";

import { creditTransactions, creditWallets } from "@/credits/db";
import { freeCreditCost } from "@/credits/spendable";

import {
  createE2ECreditUser,
  type E2ECreditUser,
} from "../../../ai-stream/testing/e2e-credit-user";
import { cacheDir } from "../../../ai-stream/testing/fetch-cache";
import { seedFixtureThread } from "../../../ai-stream/testing/fixture-seed";
import { fixtures } from "../../../ai-stream/testing/fixtures.db";
import { getStorageAdapter } from "../../../chat/storage/index";
import { parseStorageFileRef } from "../../../chat/storage/storage-url";
import { agentEnv } from "../../../env";
import { ApiProvider } from "../../../models/models";
import { toolNeedsVoiceConsent } from "../../../chat/threads/[threadId]/messages/widget/tool-consent";
import { DEFAULT_STT_MODEL_ID } from "../../speech-to-text/constants";
import { scopedTranslation as sttScopedTranslation } from "../../speech-to-text/i18n";
import { SpeechToTextRepository } from "../../speech-to-text/repository";
import { scopedTranslation as ttsScopedTranslation } from "../i18n";
import { TtsModelId } from "../models";
import { TextToSpeechRepository } from "../repository";
import { calculateVoiceCloneCredits, VoiceCloneModelId } from "./clone-models";
import { VOICE_CONSENT_VERSION } from "./constants";
import { customVoices, voiceCloneConsents } from "./db";
import { scopedTranslation } from "./i18n";
import { VoicesRepository } from "./repository";

const PREFIX = "vibe-agent-text-to-speech-voice-clone";
const CLIP = join(
  process.cwd(),
  "src/generated/ai-fixtures/media/test-voice-clone.mp3",
);
const SENTENCE = "This is my cloned voice reading a short test sentence.";
const logger = createEndpointLogger(false, defaultLocale);
const { t } = scopedTranslation.scopedT(defaultLocale);
const ttsT = ttsScopedTranslation.scopedT(defaultLocale).t;

const SAMPLE_TRANSCRIPT = "This is a test voice sample.";

function stubTranscription() {
  return spyOn(SpeechToTextRepository, "transcribeAudio").mockResolvedValue(
    success({
      creditCost: 0.1,
      response: {
        success: true,
        text: `  ${SAMPLE_TRANSCRIPT}  `,
        provider: "test",
      },
    }),
  );
}

let transcription: ReturnType<typeof stubTranscription>;
beforeEach(() => {
  transcription = stubTranscription();
});
afterEach(() => {
  transcription.mockRestore();
});

function clipFile(): File {
  return new File([readFileSync(CLIP)], "my-voice.mp3", {
    type: "audio/mpeg",
  });
}

/** Deterministic silent 16kHz 16-bit mono WAV buffer of `seconds` length. */
function makeSilentWav(seconds: number): Buffer {
  const sampleRate = 16000;
  const numChannels = 1;
  const bitsPerSample = 16;
  const dataSize =
    Math.round(seconds * sampleRate) * numChannels * (bitsPerSample / 8);
  const buffer = Buffer.alloc(44 + dataSize);
  buffer.write("RIFF", 0);
  buffer.writeUInt32LE(36 + dataSize, 4);
  buffer.write("WAVE", 8);
  buffer.write("fmt ", 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20);
  buffer.writeUInt16LE(numChannels, 22);
  buffer.writeUInt32LE(sampleRate, 24);
  buffer.writeUInt32LE(sampleRate * numChannels * (bitsPerSample / 8), 28);
  buffer.writeUInt16LE(numChannels * (bitsPerSample / 8), 32);
  buffer.writeUInt16LE(bitsPerSample, 34);
  buffer.write("data", 36);
  buffer.writeUInt32LE(dataSize, 40);
  return buffer;
}

function uploadRequest(): NextRequest {
  return new NextRequest("http://localhost/api/en-GLOBAL/voices", {
    method: "POST",
    headers: {
      "x-forwarded-for": "203.0.113.7",
      "user-agent": "voice-clone-test",
    },
  });
}

/** Usage debits of the account's pool (user wallet and linked lead wallets). */
async function usageSince(
  userId: string,
  since: Date,
): Promise<Array<{ amount: number; modelId: string | null }>> {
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

describe("My voices: voice cloning (recorded)", () => {
  let owner: E2ECreditUser | undefined;
  let voiceId: string | undefined;
  const storedAudio: string[] = [];
  const scope = crypto.randomUUID();
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  const originalReplayOnly = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const recorded =
    existsSync(cacheDir(PREFIX)) &&
    readdirSync(cacheDir(PREFIX)).some((f) => f.endsWith("-res.json"));

  beforeAll(async () => {
    if (recorded) {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
      agentEnv.OPENROUTER_API_KEY = originalKey ?? "fixture-only";
    }
    await seedFixtureThread(scope, PREFIX, false);
    owner = await createE2ECreditUser("voice-clone", 300);
  }, 60_000);

  afterAll(async () => {
    try {
      for (const url of storedAudio) {
        const ref = parseStorageFileRef(url);
        if (ref) {
          await getStorageAdapter().deleteFile(
            ref.filename.replace(/\.[^.]+$/, ""),
            ref.threadId,
          );
        }
      }
      if (voiceId) {
        await VoicesRepository.delete({ id: voiceId }, owner!.user, logger, t);
      }
      await db.delete(fixtures).where(inArray(fixtures.threadId, [scope]));
      if (owner) {
        await db
          .delete(voiceCloneConsents)
          .where(eq(voiceCloneConsents.userId, owner.user.id));
        await owner.remove();
      }
    } finally {
      agentEnv.OPENROUTER_API_KEY = originalKey;
      if (originalReplayOnly === undefined) {
        delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
      } else {
        process.env["VIBE_FIXTURE_REPLAY_ONLY"] = originalReplayOnly;
      }
    }
  }, 60_000);

  it("refuses the first upload without the consent", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const refused = await VoicesRepository.upload(
      {
        name: "Test voice",
        fileUpload: { files: [clipFile()] },
        sampleSeconds: 5.9,
      },
      owner.user,
      defaultLocale,
      uploadRequest(),
      logger,
      t,
    );
    expect(refused.success).toBe(false);
    const listed = await VoicesRepository.list(owner.user, logger, t);
    expect(listed.success && listed.data.voices.length).toBe(0);
    expect(listed.success && listed.data.consent.accepted).toBe(false);
    expect(transcription).not.toHaveBeenCalled();
  });

  it("stores the consent with version, IP and lead, then the clip", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const saved = await VoicesRepository.upload(
      {
        name: "Test voice",
        fileUpload: { files: [clipFile()] },
        sampleSeconds: 5.9,
        consent: true,
        transcript: "Legacy caller text",
      },
      owner.user,
      defaultLocale,
      uploadRequest(),
      logger,
      t,
    );
    expect(saved.success, JSON.stringify(saved)).toBe(true);
    if (!saved.success || !saved.data.id) {
      return;
    }
    const savedId = saved.data.id;
    voiceId = savedId;

    const [consent] = await db
      .select()
      .from(voiceCloneConsents)
      .where(eq(voiceCloneConsents.userId, owner.user.id));
    expect(consent?.textVersion).toBe(VOICE_CONSENT_VERSION);
    expect(consent?.ipAddress).toBe("203.0.113.7");
    expect(consent?.leadId).toBe(owner.user.leadId);
    expect(consent?.userAgent).toBe("voice-clone-test");

    const listed = await VoicesRepository.list(owner.user, logger, t);
    expect(listed.success).toBe(true);
    if (!listed.success) {
      return;
    }
    expect(listed.data.consent.accepted).toBe(true);
    expect(listed.data.voices.map((voice) => voice.id)).toEqual([savedId]);
    expect(listed.data.voices[0]?.sampleUrl).toContain(`/${savedId}/`);
    expect(listed.data.voices[0]?.transcript).toBe(SAMPLE_TRANSCRIPT);
    expect(transcription).toHaveBeenCalledTimes(1);
    expect(transcription.mock.calls[0]?.[0][0]?.type).toBe("audio/mpeg");
    expect(transcription.mock.calls[0]?.[1]).toEqual(owner.user);
    expect(transcription.mock.calls[0]?.[4]).toBe(DEFAULT_STT_MODEL_ID);
  });

  it("saves the voice and logs evidence when speech-to-text fails", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const sttT = sttScopedTranslation.scopedT(defaultLocale).t;
    const failure = fail({
      message: sttT("post.errors.noSttProviderConfigured"),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
    transcription.mockResolvedValueOnce(failure);
    const errorLog = spyOn(logger, "error").mockImplementation(() => undefined);
    try {
      const saved = await VoicesRepository.upload(
        { name: "No transcript", fileUpload: { files: [clipFile()] } },
        owner.user,
        defaultLocale,
        undefined,
        logger,
        t,
      );
      if (!saved.success || !saved.data.id) {
        expect.unreachable("voice creation failed after STT failure");
      }
      const id = saved.data.id;
      try {
        const [row] = await db
          .select()
          .from(customVoices)
          .where(eq(customVoices.id, id));
        expect(row?.transcript).toBeNull();
        expect(errorLog).toHaveBeenCalledWith(
          "Voice sample transcription failed",
          expect.objectContaining({
            voiceId: id,
            errorType: failure.errorType,
            error: failure.message,
          }),
        );
      } finally {
        await VoicesRepository.delete({ id }, owner.user, logger, t);
      }
    } finally {
      errorLog.mockRestore();
    }
  });

  it("speaks in the cloned voice and bills the clone rate", async () => {
    if (!owner || !voiceId) {
      expect.unreachable("voice not saved");
    }
    const since = new Date();
    const result = await TextToSpeechRepository.convertTextToSpeech(
      {
        text: SENTENCE,
        voiceId: TtsModelId.OPENAI_NOVA,
        customVoiceId: voiceId,
      },
      owner.user,
      defaultLocale,
      logger,
      ttsT,
      {
        ...makeHeadlessContext(undefined, crypto.randomUUID(), "UTC"),
        fixtureScopeId: scope,
      },
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    if (!result.success) {
      return;
    }
    storedAudio.push(result.data.audioUrl);
    // Our storage, never a data: URI.
    expect(result.data.audioUrl).toContain("/files/");
    expect(result.data.audioUrl.startsWith("data:")).toBe(false);

    const expected = calculateVoiceCloneCredits(SENTENCE.length);
    // The test account pays with free credits, which keep the older price.
    expect(result.data.creditCost).toBeCloseTo(
      freeCreditCost(expected, ApiProvider.OPENROUTER),
      6,
    );
    const debits = await usageSince(owner.user.id, since);
    expect(debits.reduce((sum, row) => sum - row.amount, 0)).toBeCloseTo(
      freeCreditCost(expected, ApiProvider.OPENROUTER),
      6,
    );
    expect(debits.map((row) => row.modelId)).toContain(
      VoiceCloneModelId.FISH_AUDIO_S2_1_PRO_CLONE,
    );

    // The recorded request carried the reference clip.
    const requestFile = readdirSync(cacheDir(PREFIX)).find((f) =>
      f.endsWith("-req.json"),
    );
    expect(requestFile).toBeDefined();
    const body = readFileSync(
      join(cacheDir(PREFIX), requestFile ?? ""),
      "utf8",
    );
    expect(body).toContain("input_references");
    expect(body).toContain("fish-audio/s2.1-pro");
  }, 300_000);

  it("refuses a blocked voice before any provider call", async () => {
    if (!owner || !voiceId) {
      expect.unreachable("voice not saved");
    }
    const blocked = await VoicesRepository.block(
      { blocked: true, reason: "Test block" },
      { id: voiceId },
      owner.user,
      logger,
      t,
    );
    expect(blocked.success).toBe(true);
    const refused = await VoicesRepository.resolveForSynthesis(
      owner.user,
      voiceId,
      defaultLocale,
      logger,
    );
    expect(refused.success).toBe(false);
  });

  it("deletes the voice and its clip", async () => {
    if (!owner || !voiceId) {
      expect.unreachable("voice not saved");
    }
    const removed = await VoicesRepository.delete(
      { id: voiceId },
      owner.user,
      logger,
      t,
    );
    expect(removed.success).toBe(true);
    const rows = await db
      .select({ id: customVoices.id })
      .from(customVoices)
      .where(eq(customVoices.id, voiceId));
    expect(rows).toHaveLength(0);
    voiceId = undefined;
  });
});

describe("My voices: clone from chat attachment + human-only consent", () => {
  let owner: E2ECreditUser | undefined;
  const createdVoiceIds: string[] = [];
  const storedFiles: Array<{ fileId: string; threadId: string }> = [];
  const storedAudio: string[] = [];
  const scope = crypto.randomUUID();
  const originalKey = agentEnv.OPENROUTER_API_KEY;
  const originalReplayOnly = process.env["VIBE_FIXTURE_REPLAY_ONLY"];
  const recorded =
    existsSync(cacheDir(PREFIX)) &&
    readdirSync(cacheDir(PREFIX)).some((f) => f.endsWith("-res.json"));

  let attachmentUrl = "";
  let shortAttachmentUrl = "";
  let longAttachmentUrl = "";

  beforeAll(async () => {
    if (recorded) {
      process.env["VIBE_FIXTURE_REPLAY_ONLY"] = "1";
      agentEnv.OPENROUTER_API_KEY = originalKey ?? "fixture-only";
    }
    await seedFixtureThread(scope, PREFIX, false);
    owner = await createE2ECreditUser("voice-attach", 300);

    const threadId = crypto.randomUUID();
    const valid = await getStorageAdapter().uploadFile(readFileSync(CLIP), {
      filename: "chat-voice.mp3",
      mimeType: "audio/mpeg",
      threadId,
      userId: owner.user.id,
    });
    attachmentUrl = valid.url;
    storedFiles.push({ fileId: valid.fileId, threadId });

    const shortFile = await getStorageAdapter().uploadFile(makeSilentWav(2), {
      filename: "too-short.wav",
      mimeType: "audio/wav",
      threadId,
      userId: owner.user.id,
    });
    shortAttachmentUrl = shortFile.url;
    storedFiles.push({ fileId: shortFile.fileId, threadId });

    const longFile = await getStorageAdapter().uploadFile(makeSilentWav(95), {
      filename: "too-long.wav",
      mimeType: "audio/wav",
      threadId,
      userId: owner.user.id,
    });
    longAttachmentUrl = longFile.url;
    storedFiles.push({ fileId: longFile.fileId, threadId });
  }, 60_000);

  afterAll(async () => {
    try {
      for (const url of storedAudio) {
        const ref = parseStorageFileRef(url);
        if (ref) {
          await getStorageAdapter().deleteFile(
            ref.filename.replace(/\.[^.]+$/, ""),
            ref.threadId,
          );
        }
      }
      for (const item of storedFiles) {
        await getStorageAdapter()
          .deleteFile(item.fileId, item.threadId)
          .catch(() => undefined);
      }
      if (owner) {
        for (const id of createdVoiceIds) {
          await VoicesRepository.delete({ id }, owner.user, logger, t);
        }
        await db
          .delete(voiceCloneConsents)
          .where(eq(voiceCloneConsents.userId, owner.user.id));
        await owner.remove();
      }
      await db.delete(fixtures).where(inArray(fixtures.threadId, [scope]));
    } finally {
      agentEnv.OPENROUTER_API_KEY = originalKey;
      if (originalReplayOnly === undefined) {
        delete process.env["VIBE_FIXTURE_REPLAY_ONLY"];
      } else {
        process.env["VIBE_FIXTURE_REPLAY_ONLY"] = originalReplayOnly;
      }
    }
  }, 60_000);

  it("rejects clips shorter than 5 s and longer than 90 s from an attachment", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const tooShort = await VoicesRepository.upload(
      { name: "Too short", fileUrl: shortAttachmentUrl },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.AI,
    );
    expect(tooShort.success).toBe(false);
    if (!tooShort.success) {
      expect(tooShort.message).toContain("at least 5 seconds");
    }

    const tooLong = await VoicesRepository.upload(
      { name: "Too long", fileUrl: longAttachmentUrl },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.AI,
    );
    expect(tooLong.success).toBe(false);
    if (!tooLong.success) {
      expect(tooLong.message).toBe(t("errors.tooLong", { seconds: 90 }));
    }
  });

  it("names the stored files of the chat when the clip link has a wrong file id", async () => {
    // Prod OlqrpjNiJ6cfVkQ1: "could not be found" gave the next call nothing.
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const ref = parseStorageFileRef(shortAttachmentUrl);
    const result = await VoicesRepository.upload(
      {
        name: "Wrong id",
        fileUrl: shortAttachmentUrl.replace(
          ref?.filename ?? "missing",
          "00000000-0000-4000-8000-000000000000.wav",
        ),
      },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.AI,
    );
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.message).toStartWith(t("errors.fileNotFound"));
      expect(result.message).toContain(ref?.filename ?? "missing");
    }
  });

  it("returns an inline consent card result on AI when consent is missing and never lets AI accept consent", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const result = await VoicesRepository.upload(
      {
        name: "Flow voice",
        fileUrl: attachmentUrl,
        consent: true,
      },
      owner.user,
      defaultLocale,
      uploadRequest(),
      logger,
      t,
      Platform.AI,
    );
    expect(result.success, JSON.stringify(result)).toBe(true);
    if (!result.success) {
      return;
    }
    expect(result.data.consentRequired).toBe(true);
    expect(result.data.id).toBeUndefined();
    expect(result.data.customVoiceId).toBeUndefined();
    expect(result.data.pendingName).toBe("Flow voice");
    expect(result.data.pendingFileUrl).toBe(attachmentUrl);
    expect(result.data.consentUrl).toContain("/media-studio/speech");
    expect(result.data.message).toContain("consent card");
    expect(
      toolNeedsVoiceConsent({
        toolCallId: "tc-1",
        toolName: "voice-upload",
        args: { name: "Flow voice", fileUrl: attachmentUrl },
        result: result.data,
      }),
    ).toBe(true);

    // No consent or voice was written by the AI call.
    const consents = await db
      .select()
      .from(voiceCloneConsents)
      .where(eq(voiceCloneConsents.userId, owner.user.id));
    expect(consents).toHaveLength(0);
    const listed = await VoicesRepository.list(owner.user, logger, t);
    expect(listed.success && listed.data.voices).toHaveLength(0);
  });

  it("returns a clear error with the Speech Studio link on MCP and CLI when consent is missing", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    const mcpResult = await VoicesRepository.upload(
      { name: "MCP voice", fileUrl: attachmentUrl, consent: true },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.MCP,
    );
    expect(mcpResult.success).toBe(false);
    if (!mcpResult.success) {
      expect(mcpResult.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      expect(mcpResult.message).toContain("/media-studio/speech");
    }

    const cliResult = await VoicesRepository.upload(
      { name: "CLI voice", fileUrl: attachmentUrl },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.CLI,
    );
    expect(cliResult.success).toBe(false);
    if (!cliResult.success) {
      expect(cliResult.errorType.errorKey).toBe(
        ErrorResponseTypes.FORBIDDEN.errorKey,
      );
      expect(cliResult.message).toContain("/media-studio/speech");
    }
  });

  it("clones from attachment after human consent click, then AI clones directly and TTS uses customVoiceId", async () => {
    if (!owner) {
      expect.unreachable("owner not created");
    }
    // 1. Human clicks the one-click inline consent card (Platform.NEXT_API + consent: true).
    const humanConfirmed = await VoicesRepository.upload(
      {
        name: "Flow voice",
        fileUrl: attachmentUrl,
        consent: true,
      },
      owner.user,
      defaultLocale,
      uploadRequest(),
      logger,
      t,
      Platform.NEXT_API,
    );
    expect(humanConfirmed.success, JSON.stringify(humanConfirmed)).toBe(true);
    if (!humanConfirmed.success || !humanConfirmed.data.customVoiceId) {
      expect.unreachable("expected cloned voice id");
    }
    createdVoiceIds.push(humanConfirmed.data.customVoiceId);
    expect(humanConfirmed.data.consentRequired).toBe(false);
    expect(humanConfirmed.data.id).toBe(humanConfirmed.data.customVoiceId);

    // 2. Subsequent AI tool call clones straight away and returns customVoiceId.
    const aiCloned = await VoicesRepository.upload(
      {
        name: "AI voice",
        fileUrl: attachmentUrl,
      },
      owner.user,
      defaultLocale,
      undefined,
      logger,
      t,
      Platform.AI,
    );
    expect(aiCloned.success, JSON.stringify(aiCloned)).toBe(true);
    if (!aiCloned.success || !aiCloned.data.customVoiceId) {
      expect.unreachable("expected AI cloned voice id");
    }
    createdVoiceIds.push(aiCloned.data.customVoiceId);
    expect(aiCloned.data.consentRequired).toBe(false);
    expect(aiCloned.data.sampleSecondsMeasured).toBeGreaterThanOrEqual(5);
    expect(transcription).toHaveBeenCalledTimes(2);

    // Voice appears in the voice list.
    const listed = await VoicesRepository.list(owner.user, logger, t);
    expect(listed.success).toBe(true);
    if (listed.success) {
      expect(listed.data.voices.map((v) => v.id)).toContain(
        aiCloned.data.customVoiceId,
      );
    }

    // 3. TTS immediately uses the returned customVoiceId in the same turn (replayed fixture).
    const ttsResult = await TextToSpeechRepository.convertTextToSpeech(
      {
        text: SENTENCE,
        voiceId: TtsModelId.OPENAI_NOVA,
        customVoiceId: aiCloned.data.customVoiceId,
      },
      owner.user,
      defaultLocale,
      logger,
      ttsT,
      {
        ...makeHeadlessContext(undefined, crypto.randomUUID(), "UTC"),
        fixtureScopeId: scope,
      },
    );
    expect(ttsResult.success, JSON.stringify(ttsResult)).toBe(true);
    if (ttsResult.success) {
      storedAudio.push(ttsResult.data.audioUrl);
      expect(ttsResult.data.clonedVoiceId).toBe(aiCloned.data.customVoiceId);
      expect(ttsResult.data.creditCost).toBeCloseTo(
        freeCreditCost(
          calculateVoiceCloneCredits(SENTENCE.length),
          ApiProvider.OPENROUTER,
        ),
        6,
      );
    }
  }, 300_000);
});

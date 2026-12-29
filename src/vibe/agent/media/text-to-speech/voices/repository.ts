/**
 * Voice cloning repository: consent, reference clips, the voice list and
 * admin blocks. TextToSpeechRepository resolves a voice for
 * synthesis through {@link VoicesRepository.resolveForSynthesis}.
 */

import "server-only";

import { and, count, desc, eq, gte, isNull, ne } from "drizzle-orm";
import { coreEnv } from "next-vibe/core/env";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { runEndpoint } from "next-vibe/execute-tool/repository/run-endpoint";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { securityClientIp } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";

import { getStorageAdapter } from "../../../chat/storage/index";
import { parseStorageFileRef } from "../../../chat/storage/storage-url";
import { mimeFromUrl } from "../../../chat/storage/url-utils";
import { resolveGenMedia } from "../../../cortex/mounts/gens";
import { resolveUploadAttachment } from "../../../cortex/mounts/uploads";
import {
  DOCUMENTS_PREFIX,
  getNode,
  MEMORIES_PREFIX,
  normalizePath,
  normalizeToCanonicalPath,
} from "../../../cortex/repository";
import { ModelSelectionType } from "../../../skills/enum";
import { probeMediaBytes } from "../../shared/ffmpeg";
import { collectMediaFailure } from "../../shared/media-generation";
import { loadOwnMediaFile } from "../../shared/own-media-file";
import { STT_AUTO_LANGUAGE } from "../../shared/speech-language";
import { DEFAULT_STT_MODEL_ID } from "../../speech-to-text/constants";
import speechToTextEndpoints from "../../speech-to-text/definition";
import { tools as speechToTextTools } from "../../speech-to-text/route";
import type { VoiceModelSelection } from "../models";
import type {
  VoiceBlockRequestOutput,
  VoiceBlockResponseOutput,
} from "./[id]/block/definition";
import type {
  VoiceDeleteResponseOutput,
  VoicePatchRequestOutput,
  VoicePatchResponseOutput,
} from "./[id]/definition";
import { calculateVoiceCloneCredits } from "./clone-models";
import {
  isAcceptedVoiceSampleType,
  VOICE_CONSENT_VERSION,
  VOICE_SAMPLE_MAX_BYTES,
  VOICE_SAMPLE_MAX_SECONDS,
  VOICE_SAMPLE_MIN_BYTES,
  VOICE_SAMPLE_MIN_SECONDS,
  VOICE_TRANSCRIPT_MAX_LENGTH,
  VOICES_PER_USER_MAX,
  voiceSampleExtension,
} from "./constants";
import { type CustomVoice, customVoices, voiceCloneConsents } from "./db";
import type {
  CustomVoiceItem,
  VoicesGetResponseOutput,
  VoicesPostRequestOutput,
  VoicesPostResponseOutput,
} from "./definition";
import { scopedTranslation, type VoicesT } from "./i18n";
import type { VoiceForSynthesis } from "./types";

const VOICE_LOG_TAG = "[Voices]";
const FRONTMATTER_MEDIA_URL = /^---\n[\s\S]*?^mediaUrl:\s*"?([^"\n]+)"?\s*$/m;

interface ResolvedClipSource {
  bytes: Buffer;
  mimeType: string;
  sourceUrl: string | undefined;
}

export class VoicesRepository {
  /**
   * Resolve a clip from either an uploaded File or a caller-owned storage /
   * Cortex path (/uploads/, /gens/, /documents/, /memories/, or /api/.../files/).
   */
  private static async resolveClipSource(
    data: VoicesPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    logger: EndpointLogger,
    t: VoicesT,
  ): Promise<ResponseType<ResolvedClipSource>> {
    const uploadedFile = data.fileUpload?.files?.[0];
    if (uploadedFile) {
      const bytes = Buffer.from(await uploadedFile.arrayBuffer());
      const rawMime =
        uploadedFile.type && uploadedFile.type !== "application/octet-stream"
          ? uploadedFile.type
          : mimeFromUrl(uploadedFile.name);
      return success({
        bytes,
        mimeType: rawMime.split(";")[0]?.trim().toLowerCase() || "",
        sourceUrl: undefined,
      });
    }

    const rawUrl = data.fileUrl?.trim();
    if (!rawUrl) {
      return fail({
        message: t("errors.fileMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    const missing = collectMediaFailure();
    let targetUrl: string | null = rawUrl;
    if (rawUrl.startsWith("/gens/")) {
      const gen = await resolveGenMedia(user.id, rawUrl);
      targetUrl = gen?.mediaUrl ?? null;
    } else if (rawUrl.startsWith("/uploads/")) {
      const upload = await resolveUploadAttachment(user.id, rawUrl);
      targetUrl = upload?.url ?? null;
    } else if (
      rawUrl.startsWith(`${DOCUMENTS_PREFIX}/`) ||
      rawUrl.startsWith(`${MEMORIES_PREFIX}/`)
    ) {
      const canonical = normalizeToCanonicalPath(normalizePath(rawUrl), locale);
      const node = await getNode(user.id, canonical);
      const match = node?.content
        ? FRONTMATTER_MEDIA_URL.exec(node.content)
        : null;
      targetUrl = match?.[1]?.trim() ?? null;
    }

    if (!targetUrl) {
      missing.onFailure("cortex-file-missing");
    }
    const loaded = targetUrl
      ? await loadOwnMediaFile({
          url: targetUrl,
          position: 1,
          user,
          locale,
          logger,
          logTag: VOICE_LOG_TAG,
          onFailure: missing.onFailure,
        })
      : null;
    if (!targetUrl || !loaded) {
      return missing.refusal(
        fail({
          message: missing.withHint(t("errors.fileNotFound"), locale),
          errorType: ErrorResponseTypes.NOT_FOUND,
        }),
        "voice-clip-source-unavailable",
      );
    }

    const rawMime =
      loaded.mimeType && loaded.mimeType !== "application/octet-stream"
        ? loaded.mimeType
        : mimeFromUrl(loaded.filename ?? targetUrl);
    return success({
      bytes: loaded.bytes,
      mimeType: rawMime.split(";")[0]?.trim().toLowerCase() || "",
      sourceUrl: rawUrl,
    });
  }

  private static toItem(row: CustomVoice): CustomVoiceItem {
    return {
      id: row.id,
      name: row.name,
      sampleUrl: row.sampleUrl,
      sampleSeconds: row.sampleSeconds,
      transcript: row.transcript,
      readAloud: row.readAloud,
      blocked: row.blockedAt !== null,
      blockedReason: row.blockedReason,
      createdAt: row.createdAt,
      lastUsedAt: row.lastUsedAt,
    };
  }

  private static async currentConsent(
    userId: string,
  ): Promise<{ id: string; createdAt: Date } | undefined> {
    const [row] = await db
      .select({
        id: voiceCloneConsents.id,
        createdAt: voiceCloneConsents.createdAt,
      })
      .from(voiceCloneConsents)
      .where(
        and(
          eq(voiceCloneConsents.userId, userId),
          gte(voiceCloneConsents.textVersion, VOICE_CONSENT_VERSION),
        ),
      )
      .orderBy(desc(voiceCloneConsents.createdAt))
      .limit(1);
    return row;
  }

  private static async ownedVoice(
    user: JwtPayloadType,
    id: string,
  ): Promise<CustomVoice | undefined> {
    if (user.isPublic) {
      return undefined;
    }
    const [row] = await db
      .select()
      .from(customVoices)
      .where(and(eq(customVoices.id, id), eq(customVoices.userId, user.id)))
      .limit(1);
    return row;
  }

  /** GET: the caller's voices, consent status and the per-1,000-character price. */
  static async list(
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: VoicesT,
  ): Promise<ResponseType<VoicesGetResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    try {
      const [consent, rows] = await Promise.all([
        VoicesRepository.currentConsent(user.id),
        db
          .select()
          .from(customVoices)
          .where(eq(customVoices.userId, user.id))
          .orderBy(desc(customVoices.createdAt)),
      ]);
      return success({
        consent: {
          accepted: consent !== undefined,
          textVersion: VOICE_CONSENT_VERSION,
          acceptedAt: consent?.createdAt ?? null,
        },
        voices: rows.map((row) => VoicesRepository.toItem(row)),
        readAloudVoiceId:
          rows.find((row) => row.readAloud && row.blockedAt === null)?.id ??
          null,
        creditsPer1000Characters: calculateVoiceCloneCredits(1000),
      });
    } catch (error) {
      logger.error("Failed to list custom voices", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** POST: record the consent when needed, store the clip, save the voice. */
  static async upload(
    data: VoicesPostRequestOutput,
    user: JwtPayloadType,
    locale: CountryLanguage,
    request: NextRequest | undefined,
    logger: EndpointLogger,
    t: VoicesT,
    platform: Platform = Platform.NEXT_API,
    toolExecutionContext?: ToolExecutionContext,
  ): Promise<ResponseType<VoicesPostResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    const clip = await VoicesRepository.resolveClipSource(
      data,
      user,
      locale,
      logger,
      t,
    );
    if (!clip.success) {
      return clip;
    }
    const { bytes, mimeType, sourceUrl } = clip.data;

    if (bytes.length > VOICE_SAMPLE_MAX_BYTES) {
      return fail({
        message: t("errors.fileTooLarge"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (bytes.length < VOICE_SAMPLE_MIN_BYTES) {
      return fail({
        message: t("errors.fileTooSmall"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (!isAcceptedVoiceSampleType(mimeType)) {
      logger.info("Rejected voice sample type", {
        mimeType: mimeType || "none",
      });
      return fail({
        message: t("errors.unsupportedType"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    const probed = await probeMediaBytes(bytes, logger);
    let measuredSeconds: number;
    if (probed.probe) {
      if (!probed.probe.audio) {
        return fail({
          message: t("errors.unsupportedType"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const rawSeconds =
        probed.probe.audio.durationSeconds || probed.probe.durationSeconds;
      if (rawSeconds <= 0) {
        return fail({
          message: t("widget.durationUnknown"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      measuredSeconds = Math.round(rawSeconds * 10) / 10;
    } else if (
      !probed.failure.ok &&
      probed.failure.reason === "missing-binary" &&
      data.sampleSeconds !== undefined
    ) {
      measuredSeconds = Math.round(data.sampleSeconds * 10) / 10;
    } else {
      return fail({
        message: t("widget.durationUnknown"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    if (measuredSeconds < VOICE_SAMPLE_MIN_SECONDS) {
      return fail({
        message: t("errors.clipTooShort", {
          length: measuredSeconds,
          seconds: VOICE_SAMPLE_MIN_SECONDS,
        }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    if (measuredSeconds > VOICE_SAMPLE_MAX_SECONDS) {
      return fail({
        message: t("errors.tooLong", { seconds: VOICE_SAMPLE_MAX_SECONDS }),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }

    try {
      const [{ total }] = await db
        .select({ total: count() })
        .from(customVoices)
        .where(eq(customVoices.userId, user.id));
      if (total >= VOICES_PER_USER_MAX) {
        return fail({
          message: t("errors.limitReached", { max: VOICES_PER_USER_MAX }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      let consentId = (await VoicesRepository.currentConsent(user.id))?.id;
      if (!consentId) {
        const speechStudioPath = `/${locale}/media-studio/speech`;
        const speechStudioUrl = `${coreEnv.NEXT_PUBLIC_APP_URL.replace(/\/+$/, "")}${speechStudioPath}`;
        // Consent is strictly human-only: AI and MCP can never accept it.
        if (platform === Platform.AI) {
          return success({
            consentRequired: true,
            consentUrl: speechStudioPath,
            message: t("consent.aiMessage", { url: speechStudioPath }),
            pendingName: data.name,
            pendingFileUrl: sourceUrl,
            sampleSecondsMeasured: measuredSeconds,
          });
        }
        if (platform === Platform.MCP || platform === Platform.CRON) {
          return fail({
            message: t("errors.consentRequiredWithLink", {
              url: speechStudioUrl,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (platform === Platform.CLI && data.consent !== true) {
          return fail({
            message: t("errors.consentRequiredWithLink", {
              url: speechStudioUrl,
            }),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        if (data.consent !== true) {
          return fail({
            message: t("errors.consentRequired"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }
        const [consent] = await db
          .insert(voiceCloneConsents)
          .values({
            userId: user.id,
            leadId: user.leadId,
            textVersion: VOICE_CONSENT_VERSION,
            locale,
            ipAddress: request ? securityClientIp(request.headers) : null,
            userAgent:
              request?.headers.get("user-agent")?.slice(0, 512) ?? null,
          })
          .returning({ id: voiceCloneConsents.id });
        consentId = consent?.id;
        logger.info("Voice clone consent recorded", {
          userId: user.id,
          textVersion: VOICE_CONSENT_VERSION,
        });
      }
      if (!consentId) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }

      const id = crypto.randomUUID();
      const storedMimeType = mimeType || "audio/mpeg";
      let stored: { url: string; fileId: string };
      try {
        stored = await getStorageAdapter().uploadFile(bytes, {
          filename: `voice-sample.${voiceSampleExtension(storedMimeType)}`,
          mimeType: storedMimeType,
          threadId: id,
          userId: user.id,
        });
      } catch (uploadError) {
        logger.error("Failed to store voice sample", parseError(uploadError));
        return fail({
          message: t("errors.uploadFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }

      const transcription = await runEndpoint({
        definition: speechToTextEndpoints.POST,
        handler: speechToTextTools.POST,
        input: {
          fileUpload: {
            files: [
              new File(
                [new Uint8Array(bytes)],
                `voice-sample.${voiceSampleExtension(storedMimeType)}`,
                {
                  type: storedMimeType,
                },
              ),
            ],
          },
          modelId: DEFAULT_STT_MODEL_ID,
          language: STT_AUTO_LANGUAGE,
          saveToStudio: false,
        },
        user,
        locale,
        logger,
        // STT takes a File and is exposed only to direct callers. This call
        // runs inside the server and retains the original billing context.
        platform: isAgentPlatform(platform) ? Platform.NEXT_API : platform,
        toolExecutionContext,
      });
      const transcript = transcription.success
        ? transcription.data.response?.text
            ?.trim()
            .slice(0, VOICE_TRANSCRIPT_MAX_LENGTH) || null
        : null;
      if (!transcript) {
        logger.error("Voice sample transcription failed", {
          voiceId: id,
          sampleSeconds: measuredSeconds,
          mimeType: storedMimeType,
          modelId: DEFAULT_STT_MODEL_ID,
          errorType: transcription.success ? null : transcription.errorType,
          error: transcription.success
            ? "Empty transcript"
            : transcription.message,
        });
      }

      const [row] = await db
        .insert(customVoices)
        .values({
          id,
          userId: user.id,
          leadId: user.leadId,
          name: data.name,
          sampleUrl: stored.url,
          sampleFileId: stored.fileId,
          sampleMimeType: storedMimeType,
          sampleBytes: bytes.length,
          sampleSeconds: measuredSeconds,
          transcript,
          consentId,
        })
        .returning({ id: customVoices.id, name: customVoices.name });
      if (!row) {
        return fail({
          message: t("errors.server.title"),
          errorType: ErrorResponseTypes.DATABASE_ERROR,
        });
      }
      logger.info("Custom voice saved", {
        voiceId: row.id,
        sampleBytes: bytes.length,
        sampleSeconds: measuredSeconds,
        mimeType: storedMimeType,
        fromReference: sourceUrl !== undefined,
      });
      return success({
        id: row.id,
        customVoiceId: row.id,
        voiceName: row.name,
        sampleSecondsMeasured: measuredSeconds,
        consentRequired: false,
      });
    } catch (error) {
      logger.error("Failed to save custom voice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** PATCH: rename, or pick the voice that reads chat replies. */
  static async update(
    data: VoicePatchRequestOutput,
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: VoicesT,
  ): Promise<ResponseType<VoicePatchResponseOutput>> {
    if (user.isPublic) {
      return fail({
        message: t("errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const userId = user.id;
    try {
      const voice = await VoicesRepository.ownedVoice(user, urlPathParams.id);
      if (!voice) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (data.readAloud === true && voice.blockedAt) {
        return fail({
          message: voice.blockedReason
            ? t("errors.blocked", { reason: voice.blockedReason })
            : t("errors.blockedNoReason"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      await db.transaction(async (tx) => {
        if (data.readAloud === true) {
          await tx
            .update(customVoices)
            .set({ readAloud: false, updatedAt: new Date() })
            .where(
              and(
                eq(customVoices.userId, userId),
                ne(customVoices.id, voice.id),
              ),
            );
        }
        await tx
          .update(customVoices)
          .set({
            ...(data.name !== undefined ? { name: data.name } : {}),
            ...(data.readAloud !== undefined
              ? { readAloud: data.readAloud }
              : {}),
            updatedAt: new Date(),
          })
          .where(eq(customVoices.id, voice.id));
      });
      return success({ message: t("update.saved") });
    } catch (error) {
      logger.error("Failed to update custom voice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** DELETE: the voice row and its reference clip. The consent row stays. */
  static async delete(
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: VoicesT,
  ): Promise<ResponseType<VoiceDeleteResponseOutput>> {
    try {
      const voice = await VoicesRepository.ownedVoice(user, urlPathParams.id);
      if (!voice) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      await db.delete(customVoices).where(eq(customVoices.id, voice.id));
      try {
        await getStorageAdapter().deleteFile(voice.sampleFileId, voice.id);
      } catch (storageError) {
        // The row is gone, so nothing serves or uses the clip any more; the
        // orphan sweep removes the namespace later.
        logger.warn("Voice deleted, its sample file was not", {
          voiceId: voice.id,
          error: parseError(storageError).message,
        });
      }
      logger.info("Custom voice deleted", { voiceId: voice.id });
      return success({ message: t("remove.deleted") });
    } catch (error) {
      logger.error("Failed to delete custom voice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /** POST (admin): block or unblock any voice. */
  static async block(
    data: VoiceBlockRequestOutput,
    urlPathParams: { id: string },
    user: JwtPayloadType,
    logger: EndpointLogger,
    t: VoicesT,
  ): Promise<ResponseType<VoiceBlockResponseOutput>> {
    try {
      const updated = await db
        .update(customVoices)
        .set(
          data.blocked
            ? {
                blockedAt: new Date(),
                blockedReason: data.reason?.trim() || null,
                blockedBy: user.isPublic ? null : user.id,
                readAloud: false,
                updatedAt: new Date(),
              }
            : {
                blockedAt: null,
                blockedReason: null,
                blockedBy: null,
                updatedAt: new Date(),
              },
        )
        .where(eq(customVoices.id, urlPathParams.id))
        .returning({ id: customVoices.id, userId: customVoices.userId });
      if (updated.length === 0) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      logger.info(
        data.blocked ? "Custom voice blocked" : "Custom voice unblocked",
        {
          voiceId: urlPathParams.id,
          ownerId: updated[0]?.userId ?? null,
        },
      );
      return success({
        message: data.blocked
          ? t("block.blockedDone")
          : t("block.unblockedDone"),
      });
    } catch (error) {
      logger.error("Failed to block custom voice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }

  /**
   * Cloned voice for speech the caller hears in a chat (streamed replies,
   * call mode): the voice picked in the running skill or favorite, else the
   * account's "read chat replies" voice. Goes through resolveForSynthesis, so
   * a skill shared by its owner never speaks in the owner's voice for anyone
   * else. Null = use the stock voice of the selection.
   */
  static async resolveChatVoice(
    user: JwtPayloadType,
    selection: VoiceModelSelection | null | undefined,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<VoiceForSynthesis | null> {
    if (user.isPublic) {
      return null;
    }
    let voiceId =
      selection?.selectionType === ModelSelectionType.MANUAL
        ? selection.customVoiceId
        : undefined;
    if (!voiceId) {
      try {
        const [row] = await db
          .select({ id: customVoices.id })
          .from(customVoices)
          .where(
            and(
              eq(customVoices.userId, user.id),
              eq(customVoices.readAloud, true),
              isNull(customVoices.blockedAt),
            ),
          )
          .limit(1);
        voiceId = row?.id;
      } catch (error) {
        logger.error("Failed to read the read-aloud voice", parseError(error));
        return null;
      }
    }
    if (!voiceId) {
      return null;
    }
    const voice = await VoicesRepository.resolveForSynthesis(
      user,
      voiceId,
      locale,
      logger,
    );
    return voice.success ? voice.data : null;
  }

  /**
   * The caller's voice with its reference clip as a data URI, for one TTS
   * request. Refuses voices of other users, blocked voices and missing clips.
   */
  static async resolveForSynthesis(
    user: JwtPayloadType,
    voiceId: string,
    locale: CountryLanguage,
    logger: EndpointLogger,
  ): Promise<ResponseType<VoiceForSynthesis>> {
    const { t } = scopedTranslation.scopedT(locale);
    // Owner-only, strictly: WHERE id AND user_id = caller AND not blocked.
    // Guests, other users and admins (no impersonation) all get the same
    // NOT_FOUND, so the answer never tells whether the voice exists.
    if (user.isPublic) {
      return fail({
        message: t("errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    try {
      const [voice] = await db
        .select()
        .from(customVoices)
        .where(
          and(
            eq(customVoices.id, voiceId),
            eq(customVoices.userId, user.id),
            isNull(customVoices.blockedAt),
          ),
        )
        .limit(1);
      if (!voice) {
        logger.info("Cloned voice refused: not the caller's usable voice", {
          voiceId,
        });
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const ref = parseStorageFileRef(voice.sampleUrl);
      const content = ref
        ? await getStorageAdapter().readFileContent(ref.threadId, ref.filename)
        : null;
      if (!content) {
        logger.error("Custom voice sample missing in storage", {
          voiceId: voice.id,
          sampleUrl: voice.sampleUrl,
        });
        return fail({
          message: t("errors.sampleMissing"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const bytes = Buffer.from(await new Response(content.body).arrayBuffer());
      void db
        .update(customVoices)
        .set({ lastUsedAt: new Date() })
        .where(eq(customVoices.id, voice.id))
        .catch((error: Error) => {
          logger.warn("Could not record voice use", {
            voiceId: voice.id,
            error: error.message,
          });
        });
      return success({
        id: voice.id,
        name: voice.name,
        referenceAudio: `data:${voice.sampleMimeType};base64,${bytes.toString("base64")}`,
        transcript: voice.transcript,
      });
    } catch (error) {
      logger.error("Failed to load custom voice", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.DATABASE_ERROR,
      });
    }
  }
}

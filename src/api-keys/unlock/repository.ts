/**
 * API unlock repository: the caller's status, the ID check upload, and the
 * admin review (list + decide). On Thea's (AI) review the app decodes
 * identity documents in memory and sends them as review mail attachments;
 * the decision attempts to delete that mail from the review mailbox. When
 * the user picks a person instead, the images stay in apiUnlockReviewFiles
 * (shown only to the admin), the ops inbox gets a notice without them,
 * and the decision deletes the rows.
 */

import "server-only";

import { createHash } from "node:crypto";

import { and, asc, count, desc, eq, ne, sql } from "drizzle-orm";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isCliPlatform, Platform } from "next-vibe/platforms/platforms";

import { accountCorrespondenceLocale } from "@/contact/tickets/requester-locale";
import { scopedTranslation as systemMailboxTranslation } from "@/messenger/system-mailbox/i18n";
import { deleteMailByMessageId } from "@/messenger/system-mailbox/imap-ops";
import { SystemMailboxRepository } from "@/messenger/system-mailbox/repository";
import { paymentTransactions } from "@/payment/db";
import { loadRefundAppealCard } from "@/payment/risk/appeal/card-evidence";
import { paymentRiskAppeals } from "@/payment/risk/appeal/db";
import {
  cardPaymentBlockReasons,
  setCardPaymentsBlock,
} from "@/payment/risk/card-block/state";

import { API_KEYS_PAGE_PATH } from "../constants";
import { buildPublicOrigin } from "../repository";
import { spendDayOf } from "../spend";
import type {
  ApiUnlockAppealPostRequestOutput,
  ApiUnlockAppealPostResponseOutput,
} from "./appeal/definition";
import { API_UNLOCK_CONSENT_VERSION, missingIdCheckConsent } from "./consent";
import {
  API_UNLOCK_APPEAL_COOLDOWN_DAYS,
  API_UNLOCK_MAX_FILE_BYTES,
  isPersonReviewPlatform,
} from "./constants";
import { apiUnlockReviewFiles, apiUnlockVerifications } from "./db";
import type {
  ApiUnlockGetResponseOutput,
  ApiUnlockPostRequestOutput,
  ApiUnlockPostResponseOutput,
} from "./definition";
import {
  ApiVerificationDecision,
  type ApiVerificationDecisionValue,
  ApiVerificationKind,
  type ApiVerificationRejectReasonValue,
  ApiVerificationReviewer,
  ApiVerificationStatus,
} from "./enum";
import { type ApiUnlockT, scopedTranslation } from "./i18n";
import type {
  ApiUnlockReviewGetResponseOutput,
  ApiUnlockReviewPostResponseOutput,
} from "./review/definition";
import type { ApiUnlockReviewFilesGetResponseOutput } from "./review/files/definition";
import {
  buildPersonReviewNoticeLines,
  loadCardPaymentDetails,
  loadRecordedCardHolderNames,
  PERSON_NOTICE_CLOSING_LINES,
  sendDecisionMail,
  sendPersonReviewNotice,
  sendReviewMail,
  type UnlockUpload,
} from "./review-mail";
import type { ApiUnlockConfig } from "./rules";
import {
  apiUnlockConfig,
  deleteSelfieCode,
  getApiUnlockDecision,
  getApiUnlockStatus,
  getAppealDecision,
  getLiveSelfieCode,
  isAdminUser,
  resetApiUnlockCache,
} from "./status";

const DAY_MS = 86_400_000;

function encodeReviewImage(
  upload: UnlockUpload | null,
): { mime: string; base64: string } | null {
  return upload
    ? { mime: upload.mime, base64: upload.bytes.toString("base64") }
    : null;
}

/** Recognizes the upload by its first bytes; the client's claim is ignored. */
export function sniffUpload(
  bytes: Buffer,
  allowPdf: boolean,
): Omit<UnlockUpload, "bytes"> | null {
  if (
    bytes.length >= 3 &&
    bytes[0] === 0xff &&
    bytes[1] === 0xd8 &&
    bytes[2] === 0xff
  ) {
    return { mime: "image/jpeg", extension: "jpg" };
  }
  if (
    bytes.length >= 8 &&
    bytes
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return { mime: "image/png", extension: "png" };
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(0, 4).toString("latin1") === "RIFF" &&
    bytes.subarray(8, 12).toString("latin1") === "WEBP"
  ) {
    return { mime: "image/webp", extension: "webp" };
  }
  if (
    bytes.length >= 12 &&
    bytes.subarray(4, 8).toString("latin1") === "ftyp" &&
    ["heic", "heix", "hevc", "mif1", "msf1"].includes(
      bytes.subarray(8, 12).toString("latin1"),
    )
  ) {
    return { mime: "image/heic", extension: "heic" };
  }
  if (allowPdf && bytes.subarray(0, 5).toString("latin1") === "%PDF-") {
    return { mime: "application/pdf", extension: "pdf" };
  }
  return null;
}

/** Base64 (optionally a data: URL) to bytes; null when empty or too large. */
export function decodeUpload(raw: string): Buffer | null {
  const payload = raw.includes(",") ? (raw.split(",").pop() ?? "") : raw;
  const bytes = Buffer.from(payload.trim(), "base64");
  if (bytes.length === 0 || bytes.length > API_UNLOCK_MAX_FILE_BYTES) {
    return null;
  }
  return bytes;
}

/**
 * The mandatory selfie (user + document + handwritten code slip) and the
 * live one-time code it must show. Errors are translation keys.
 */
export async function readSelfieWithCode(
  userId: string,
  raw: string | undefined,
  now: Date,
): Promise<
  | { ok: true; selfie: UnlockUpload; code: string }
  | {
      ok: false;
      key:
        | "submit.errors.selfieRequired"
        | "submit.errors.badSelfie"
        | "submit.errors.codeExpired";
    }
> {
  if (!raw) {
    return { ok: false, key: "submit.errors.selfieRequired" };
  }
  const bytes = decodeUpload(raw);
  const kind = bytes ? sniffUpload(bytes, false) : null;
  if (!bytes || !kind) {
    return { ok: false, key: "submit.errors.badSelfie" };
  }
  const live = await getLiveSelfieCode(userId, now);
  if (!live) {
    return { ok: false, key: "submit.errors.codeExpired" };
  }
  return { ok: true, selfie: { bytes, ...kind }, code: live.code };
}

export class ApiUnlockRepository {
  static async status(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: ApiUnlockT,
  ): Promise<ResponseType<ApiUnlockGetResponseOutput>> {
    try {
      return success({ status: await getApiUnlockStatus(user) });
    } catch (error) {
      logger.error("API unlock status failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async submit(
    user: JwtPrivatePayloadType,
    data: ApiUnlockPostRequestOutput,
    logger: EndpointLogger,
    t: ApiUnlockT,
    config: ApiUnlockConfig = apiUnlockConfig(),
  ): Promise<ResponseType<ApiUnlockPostResponseOutput>> {
    try {
      // Thea's review needs both explicit consents (AI review + automated
      // decision, face comparison); a person's review only the face
      // comparison. The schema cannot tie the consents to
      // the reviewer, so this is the check for every caller, before anything
      // else.
      const person = data.reviewer === ApiVerificationReviewer.PERSON;
      const missingConsent = missingIdCheckConsent(data);
      if (missingConsent) {
        return fail({
          message: t(missingConsent),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (!config.idCheckEnabled) {
        return fail({
          message: t("submit.errors.disabled"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const { decision, facts } = await getApiUnlockDecision(
        user.id,
        isAdminUser(user),
      );
      if (decision.unlocked) {
        return fail({
          message: t("submit.errors.alreadyUnlocked"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      if (facts?.hasRejectedVerification) {
        // A rejection is final for new ID checks: the appeal is the way back.
        return fail({
          message: t("submit.errors.useAppeal"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const [pending] = await db
        .select({ id: apiUnlockVerifications.id })
        .from(apiUnlockVerifications)
        .where(
          and(
            eq(apiUnlockVerifications.userId, user.id),
            eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
            ne(apiUnlockVerifications.kind, ApiVerificationKind.REFUND_APPEAL),
          ),
        )
        .limit(1);
      if (pending) {
        return fail({
          message: t("submit.errors.alreadyPending"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      const consentedAt = new Date();

      const documentBytes = decodeUpload(data.document);
      const documentKind = documentBytes
        ? sniffUpload(documentBytes, true)
        : null;
      if (!documentBytes || !documentKind) {
        return fail({
          message: t("submit.errors.badDocument"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const selfieCheck = await readSelfieWithCode(
        user.id,
        data.selfie,
        new Date(),
      );
      if (!selfieCheck.ok) {
        return fail({
          message: t(selfieCheck.key),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const { selfie, code: selfieCode } = selfieCheck;

      const sha = createHash("sha256").update(documentBytes).digest("hex");
      const [same] = await db
        .select({ accounts: count() })
        .from(apiUnlockVerifications)
        .where(
          and(
            eq(apiUnlockVerifications.documentSha256, sha),
            ne(apiUnlockVerifications.userId, user.id),
          ),
        );
      const [account] = await db
        .select({
          email: users.email,
          name: users.privateName,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!account) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      const [row] = await db
        .insert(apiUnlockVerifications)
        .values({
          userId: user.id,
          documentType: data.documentType,
          hasSelfie: true,
          documentSha256: sha,
          selfieCode,
          reviewer: person
            ? ApiVerificationReviewer.PERSON
            : ApiVerificationReviewer.AI,
          consentVersion: API_UNLOCK_CONSENT_VERSION,
          // No AI consent on a person's review: none was given or needed.
          consentedAt: person ? null : consentedAt,
          biometricConsentedAt: consentedAt,
        })
        .returning({
          id: apiUnlockVerifications.id,
          status: apiUnlockVerifications.status,
        });
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      const reviewParams = {
        verificationId: row.id,
        kind: ApiVerificationKind.ID_CHECK,
        userId: user.id,
        email: account.email,
        accountName: account.name,
        accountCreatedAt: account.createdAt,
        documentType: data.documentType,
        document: { bytes: documentBytes, ...documentKind },
        selfie,
        sameDocumentAccounts: same?.accounts ?? 0,
        payments: await loadCardPaymentDetails(user.id, logger),
        appealMessage: null,
        lastRejectReason: null,
        selfieCode,
      };
      if (person) {
        return await ApiUnlockRepository.submitForPerson(
          reviewParams,
          logger,
          t,
          row.status,
        );
      }
      const mail = await sendReviewMail(reviewParams, logger);
      if (!mail.ok) {
        // No reviewer copy exists, so no record either: the user retries.
        await db
          .delete(apiUnlockVerifications)
          .where(eq(apiUnlockVerifications.id, row.id));
        logger.error("API unlock review mail failed", {
          verificationId: row.id,
          error: mail.message,
        });
        return fail({
          message: t("submit.errors.mailFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      await db
        .update(apiUnlockVerifications)
        .set({ reviewMailId: mail.messageId, updatedAt: new Date() })
        .where(eq(apiUnlockVerifications.id, row.id));
      await deleteSelfieCode(user.id);
      // Ids only: never the files, names or document details.
      logger.info("API unlock ID check submitted", {
        verificationId: row.id,
        userId: user.id,
        sameDocumentAccounts: same?.accounts ?? 0,
      });
      return success({
        verificationId: row.id,
        verificationStatus: row.status,
      });
    } catch (error) {
      logger.error("API unlock submit failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * A person reviews this ID check (the user chose that over Thea): the
   * images go into our database for the web admin, never to an AI provider
   * or into a mail, and the ops inbox gets a notice with a link to the
   * review. Without a stored copy or a sent notice nothing is kept and the
   * user retries.
   */
  private static async submitForPerson(
    params: Parameters<typeof sendPersonReviewNotice>[0],
    logger: EndpointLogger,
    t: ApiUnlockT,
    verificationStatus: ApiUnlockPostResponseOutput["verificationStatus"],
  ): Promise<ResponseType<ApiUnlockPostResponseOutput>> {
    const verificationId = params.verificationId;
    const dropVerification = async (): Promise<void> => {
      // The cascade removes any stored images with the row.
      await db
        .delete(apiUnlockVerifications)
        .where(eq(apiUnlockVerifications.id, verificationId));
    };
    try {
      await db.insert(apiUnlockReviewFiles).values([
        ...(params.document
          ? [
              {
                verificationId,
                role: "document" as const,
                mime: params.document.mime,
                contents: params.document.bytes,
              },
            ]
          : []),
        ...(params.selfie
          ? [
              {
                verificationId,
                role: "selfie" as const,
                mime: params.selfie.mime,
                contents: params.selfie.bytes,
              },
            ]
          : []),
      ]);
    } catch (error) {
      await dropVerification();
      logger.error("API unlock person review images not stored", {
        verificationId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    const notice = await sendPersonReviewNotice(params, logger);
    if (!notice.ok) {
      await dropVerification();
      logger.error("API unlock person review notice failed", {
        verificationId,
        error: notice.message,
      });
      return fail({
        message: t("submit.errors.mailFailed"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    await deleteSelfieCode(params.userId);
    // Ids only: never the files, names or document details.
    logger.info("API unlock ID check submitted for a person's review", {
      verificationId,
      userId: params.userId,
      sameDocumentAccounts: params.sameDocumentAccounts,
    });
    return success({ verificationId, verificationStatus });
  }

  /**
   * Appeal after a rejected ID check: a short message, optionally a new
   * document (only while ID checks are switched on). The rules live in
   * decideAppeal (./rules.ts).
   */
  static async appeal(
    user: JwtPrivatePayloadType,
    data: ApiUnlockAppealPostRequestOutput,
    logger: EndpointLogger,
    t: ApiUnlockT,
    locale: CountryLanguage,
    config: ApiUnlockConfig = apiUnlockConfig(),
    now: Date = new Date(),
  ): Promise<ResponseType<ApiUnlockAppealPostResponseOutput>> {
    try {
      const hasDocument = Boolean(data.document);
      if (hasDocument && !config.idCheckEnabled) {
        return fail({
          message: t("appeal.errors.documentDisabled"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const { decision, facts } = await getApiUnlockDecision(
        user.id,
        isAdminUser(user),
        now,
      );
      const eligibility = await getAppealDecision(
        user.id,
        decision,
        facts?.hasRejectedVerification ?? false,
        now,
      );
      if (!eligibility.allowed) {
        return fail({
          message:
            eligibility.reason === "unlocked"
              ? t("submit.errors.alreadyUnlocked")
              : eligibility.reason === "notRejected"
                ? t("appeal.errors.notRejected")
                : eligibility.reason === "pending"
                  ? t("appeal.errors.alreadyPending")
                  : t("appeal.errors.cooldown", {
                      date: (eligibility.availableAt ?? now).toLocaleString(
                        toIntlLocale(locale),
                        {
                          dateStyle: "long",
                          timeStyle: "short",
                        },
                      ),
                    }),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }

      let document: UnlockUpload | null = null;
      let selfie: UnlockUpload | null = null;
      let selfieCode: string | null = null;
      let sha: string | null = null;
      let sameDocumentAccounts = 0;
      if (data.document) {
        if (!data.documentType) {
          return fail({
            message: t("appeal.errors.documentTypeRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        // A document on an appeal needs the same two explicit consents as
        // an ID check (AI-prepared comparison, face comparison).
        const missingConsent = missingIdCheckConsent(data);
        if (missingConsent) {
          return fail({
            message: t(missingConsent),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const bytes = decodeUpload(data.document);
        const kind = bytes ? sniffUpload(bytes, true) : null;
        if (!bytes || !kind) {
          return fail({
            message: t("submit.errors.badDocument"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const selfieCheck = await readSelfieWithCode(user.id, data.selfie, now);
        if (!selfieCheck.ok) {
          return fail({
            message: t(selfieCheck.key),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        selfie = selfieCheck.selfie;
        selfieCode = selfieCheck.code;
        document = { bytes, ...kind };
        sha = createHash("sha256").update(bytes).digest("hex");
        const [same] = await db
          .select({ accounts: count() })
          .from(apiUnlockVerifications)
          .where(
            and(
              eq(apiUnlockVerifications.documentSha256, sha),
              ne(apiUnlockVerifications.userId, user.id),
            ),
          );
        sameDocumentAccounts = same?.accounts ?? 0;
      }

      const [account] = await db
        .select({
          email: users.email,
          name: users.privateName,
          createdAt: users.createdAt,
        })
        .from(users)
        .where(eq(users.id, user.id))
        .limit(1);
      if (!account) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const [lastRejection] = await db
        .select({ reason: apiUnlockVerifications.rejectReason })
        .from(apiUnlockVerifications)
        .where(
          and(
            eq(apiUnlockVerifications.userId, user.id),
            eq(apiUnlockVerifications.status, ApiVerificationStatus.REJECTED),
          ),
        )
        .orderBy(desc(apiUnlockVerifications.decidedAt))
        .limit(1);

      const documentType = document ? (data.documentType ?? null) : null;
      const [row] = await db
        .insert(apiUnlockVerifications)
        .values({
          userId: user.id,
          kind: ApiVerificationKind.APPEAL,
          documentType,
          hasSelfie: selfie !== null,
          documentSha256: sha,
          selfieCode,
          appealMessage: data.message,
          // Consents are recorded only when a document went along.
          consentVersion: document ? API_UNLOCK_CONSENT_VERSION : null,
          consentedAt: document ? now : null,
          biometricConsentedAt: document ? now : null,
        })
        .returning({
          id: apiUnlockVerifications.id,
          status: apiUnlockVerifications.status,
        });
      if (!row) {
        return fail({
          message: t("errors.server.description"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const mail = await sendReviewMail(
        {
          verificationId: row.id,
          kind: ApiVerificationKind.APPEAL,
          userId: user.id,
          email: account.email,
          accountName: account.name,
          accountCreatedAt: account.createdAt,
          documentType,
          document,
          selfie,
          sameDocumentAccounts,
          payments: await loadCardPaymentDetails(user.id, logger),
          appealMessage: data.message,
          lastRejectReason: lastRejection?.reason ?? null,
          selfieCode,
        },
        logger,
      );
      if (!mail.ok) {
        await db
          .delete(apiUnlockVerifications)
          .where(eq(apiUnlockVerifications.id, row.id));
        logger.error("API unlock appeal mail failed", {
          verificationId: row.id,
          error: mail.message,
        });
        return fail({
          message: t("appeal.errors.mailFailed"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
      }
      await db
        .update(apiUnlockVerifications)
        .set({ reviewMailId: mail.messageId, updatedAt: new Date() })
        .where(eq(apiUnlockVerifications.id, row.id));
      if (selfieCode) {
        await deleteSelfieCode(user.id);
      }
      logger.info("API unlock appeal submitted", {
        verificationId: row.id,
        userId: user.id,
        hasDocument: document !== null,
        sameDocumentAccounts,
      });
      return success({
        verificationId: row.id,
        verificationStatus: row.status,
      });
    } catch (error) {
      logger.error("API unlock appeal failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async listPending(
    logger: EndpointLogger,
    t: ApiUnlockT,
  ): Promise<ResponseType<ApiUnlockReviewGetResponseOutput>> {
    try {
      const rows = await db
        .select({
          id: apiUnlockVerifications.id,
          kind: apiUnlockVerifications.kind,
          userId: apiUnlockVerifications.userId,
          email: users.email,
          accountName: users.privateName,
          message: apiUnlockVerifications.appealMessage,
          selfieCode: apiUnlockVerifications.selfieCode,
          documentType: apiUnlockVerifications.documentType,
          hasSelfie: apiUnlockVerifications.hasSelfie,
          reviewer: apiUnlockVerifications.reviewer,
          submittedAt: apiUnlockVerifications.createdAt,
          sha: apiUnlockVerifications.documentSha256,
        })
        .from(apiUnlockVerifications)
        .innerJoin(users, eq(users.id, apiUnlockVerifications.userId))
        .where(
          and(
            eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
            ne(apiUnlockVerifications.kind, ApiVerificationKind.REFUND_APPEAL),
          ),
        )
        .orderBy(asc(apiUnlockVerifications.createdAt))
        .limit(100);
      const cardHolderNames = await loadRecordedCardHolderNames(
        rows.map((row) => row.userId),
      );
      const pending = await Promise.all(
        rows.map(async ({ sha, ...row }) => {
          const names = cardHolderNames.get(row.userId) ?? [];
          if (sha === null) {
            return { ...row, cardHolderNames: names, sameDocumentAccounts: 0 };
          }
          const [same] = await db
            .select({ accounts: count() })
            .from(apiUnlockVerifications)
            .where(
              and(
                eq(apiUnlockVerifications.documentSha256, sha),
                ne(apiUnlockVerifications.userId, row.userId),
              ),
            );
          return {
            ...row,
            cardHolderNames: names,
            sameDocumentAccounts: same?.accounts ?? 0,
          };
        }),
      );
      return success({ pending });
    } catch (error) {
      logger.error("API unlock review list failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async decide(
    reviewer: JwtPrivatePayloadType,
    data: {
      verificationId: string;
      decision: typeof ApiVerificationDecisionValue;
      rejectReason?: typeof ApiVerificationRejectReasonValue;
    },
    logger: EndpointLogger,
    request: Request | undefined,
    t: ApiUnlockT,
    deleteMail: (messageId: string) => Promise<boolean> = (messageId) =>
      ApiUnlockRepository.deleteReviewMail(messageId, logger),
    platform: Platform = Platform.NEXT_API,
  ): Promise<ResponseType<ApiUnlockReviewPostResponseOutput>> {
    try {
      const approve = data.decision === ApiVerificationDecision.APPROVE;
      const [target] = await db
        .select({
          kind: apiUnlockVerifications.kind,
          reviewer: apiUnlockVerifications.reviewer,
        })
        .from(apiUnlockVerifications)
        .where(eq(apiUnlockVerifications.id, data.verificationId))
        .limit(1);
      if (!target || target.kind === ApiVerificationKind.REFUND_APPEAL) {
        return fail({
          message: t("review.decide.errors.notPending"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const personReview = target.reviewer === ApiVerificationReviewer.PERSON;
      // The user chose a person over Thea: an AI tool, MCP client or cron run
      // must not decide it (the privacy policy promises no automated
      // decision on this path).
      if (personReview && !isPersonReviewPlatform(platform)) {
        return fail({
          message: t("review.decide.errors.personOnly"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const appeal = target.kind === ApiVerificationKind.APPEAL;
      // Record the reviewer’s reason internally for an ID check.
      if (!approve && !appeal && !data.rejectReason) {
        return fail({
          message: t("review.decide.errors.reasonRequired"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const status = approve
        ? ApiVerificationStatus.APPROVED
        : ApiVerificationStatus.REJECTED;
      const row = await db.transaction(async (tx) => {
        const approvalTime = sql`transaction_timestamp()`;
        const utcTime = sql`${approvalTime} AT TIME ZONE 'UTC'`;
        // Only a pending check can be decided, exactly once.
        const [decided] = await tx
          .update(apiUnlockVerifications)
          .set({
            status,
            decidedAt: utcTime,
            decidedBy: reviewer.id,
            rejectReason: approve ? null : (data.rejectReason ?? null),
            updatedAt: utcTime,
          })
          .where(
            and(
              eq(apiUnlockVerifications.id, data.verificationId),
              eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
            ),
          )
          .returning({
            userId: apiUnlockVerifications.userId,
            reviewMailId: apiUnlockVerifications.reviewMailId,
            documentType: apiUnlockVerifications.documentType,
            decidedAt: apiUnlockVerifications.decidedAt,
          });
        if (decided && approve && (!appeal || decided.documentType !== null)) {
          await setCardPaymentsBlock(
            {
              userId: decided.userId,
              blocked: false,
              reason: cardPaymentBlockReasons.identityApproval,
              actorUserId: reviewer.id,
              sourceId: data.verificationId,
              decidedAt: approvalTime,
            },
            tx,
          );
        }
        return decided;
      });
      if (!row?.decidedAt) {
        return fail({
          message: t("review.decide.errors.notPending"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const { decidedAt } = row;
      resetApiUnlockCache(row.userId);

      let documentDeleted = false;
      if (personReview) {
        documentDeleted = await ApiUnlockRepository.deletePersonReviewFiles(
          data.verificationId,
          logger,
        );
      } else if (row.reviewMailId) {
        documentDeleted = await deleteMail(row.reviewMailId);
        if (documentDeleted) {
          await db
            .update(apiUnlockVerifications)
            .set({ reviewMailId: null, documentDeletedAt: new Date() })
            .where(eq(apiUnlockVerifications.id, data.verificationId));
        }
      }

      const [account] = await db
        .select({
          email: users.email,
          name: users.privateName,
          locale: users.locale,
        })
        .from(users)
        .where(eq(users.id, row.userId))
        .limit(1);
      if (account) {
        // The decision is already committed. Correspondence only guides the mail.
        const locale = await accountCorrespondenceLocale(
          row.userId,
          account.locale,
          logger,
        );
        const { t: userT } = scopedTranslation.scopedT(locale);
        const nextAppealAt =
          appeal && !approve
            ? new Date(
                decidedAt.getTime() + API_UNLOCK_APPEAL_COOLDOWN_DAYS * DAY_MS,
              ).toLocaleDateString(toIntlLocale(locale), {
                dateStyle: "long",
                timeZone: "UTC",
              })
            : null;
        await sendDecisionMail(
          {
            email: account.email,
            name: account.name,
            locale,
            kind: target.kind,
            reviewer: target.reviewer,
            status,
            documentCleanup:
              row.documentType === null
                ? "noDocument"
                : documentDeleted
                  ? "confirmed"
                  : "unconfirmed",
            nextAppealAt,
            url: publicLink(`/${API_KEYS_PAGE_PATH}`, {
              origin: buildPublicOrigin(request),
              reader: locale,
            }),
          },
          userT,
          logger,
        );
      }
      logger.info("API unlock ID check decided", {
        verificationId: data.verificationId,
        kind: target.kind,
        userId: row.userId,
        status,
        documentDeleted,
        day: spendDayOf(decidedAt),
      });
      return success({ status, decidedAt, documentDeleted });
    } catch (error) {
      logger.error("API unlock decision failed", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * The photos of a pending ID check the user sent to a person, with the
   * account and payment details, for an authenticated admin.
   */
  static async getPersonReviewFiles(
    verificationId: string,
    viewer: JwtPrivatePayloadType,
    platform: Platform,
    logger: EndpointLogger,
    t: ApiUnlockT,
  ): Promise<ResponseType<ApiUnlockReviewFilesGetResponseOutput>> {
    if (
      !isAdminUser(viewer) ||
      !(isPersonReviewPlatform(platform) || isCliPlatform(platform))
    ) {
      return fail({
        message: t("review.files.errors.viewerOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    try {
      const [row] = await db
        .select({
          userId: apiUnlockVerifications.userId,
          kind: apiUnlockVerifications.kind,
          documentType: apiUnlockVerifications.documentType,
          selfieCode: apiUnlockVerifications.selfieCode,
          sha: apiUnlockVerifications.documentSha256,
          email: users.email,
          accountName: users.privateName,
          accountCreatedAt: users.createdAt,
          refundAppealId: paymentRiskAppeals.id,
          cardDetailsMatch: paymentRiskAppeals.cardDetailsMatch,
          payment: {
            provider: paymentTransactions.provider,
            providerPaymentIntentId:
              paymentTransactions.providerPaymentIntentId,
            status: paymentTransactions.status,
            createdAt: paymentTransactions.createdAt,
            amount: paymentTransactions.amount,
            currency: paymentTransactions.currency,
          },
        })
        .from(apiUnlockVerifications)
        .innerJoin(users, eq(users.id, apiUnlockVerifications.userId))
        .leftJoin(
          paymentRiskAppeals,
          eq(paymentRiskAppeals.verificationId, apiUnlockVerifications.id),
        )
        .leftJoin(
          paymentTransactions,
          eq(paymentTransactions.id, paymentRiskAppeals.paymentTransactionId),
        )
        .where(
          and(
            eq(apiUnlockVerifications.id, verificationId),
            eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
            eq(apiUnlockVerifications.reviewer, ApiVerificationReviewer.PERSON),
          ),
        )
        .limit(1);
      if (!row) {
        return fail({
          message: t("review.files.errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const files = await db
        .select({
          role: apiUnlockReviewFiles.role,
          mime: apiUnlockReviewFiles.mime,
          contents: apiUnlockReviewFiles.contents,
        })
        .from(apiUnlockReviewFiles)
        .innerJoin(
          apiUnlockVerifications,
          eq(apiUnlockVerifications.id, apiUnlockReviewFiles.verificationId),
        )
        .where(
          and(
            eq(apiUnlockReviewFiles.verificationId, verificationId),
            eq(apiUnlockVerifications.status, ApiVerificationStatus.PENDING),
          ),
        );
      const toUpload = (role: "document" | "selfie"): UnlockUpload | null => {
        const file = files.find((entry) => entry.role === role);
        return file
          ? { bytes: file.contents, mime: file.mime, extension: "" }
          : null;
      };
      const document = toUpload("document");
      const selfie = toUpload("selfie");
      const [same] = row.sha
        ? await db
            .select({ accounts: count() })
            .from(apiUnlockVerifications)
            .where(
              and(
                eq(apiUnlockVerifications.documentSha256, row.sha),
                ne(apiUnlockVerifications.userId, row.userId),
              ),
            )
        : [];
      const refundAppeal = row.kind === ApiVerificationKind.REFUND_APPEAL;
      const verifiedCard =
        refundAppeal && row.payment
          ? await loadRefundAppealCard(row.payment, logger)
          : null;
      const payments = !refundAppeal
        ? await loadCardPaymentDetails(row.userId, logger)
        : row.payment && verifiedCard
          ? [
              {
                ...row.payment,
                holderName: verifiedCard.holderName,
                card: `****${verifiedCard.last4}, issued in ${verifiedCard.issuerCountry}`,
                checks: null,
              },
            ]
          : [];
      const lines = buildPersonReviewNoticeLines({
        verificationId,
        kind: row.kind,
        userId: row.userId,
        email: row.email,
        accountName: row.accountName,
        accountCreatedAt: row.accountCreatedAt,
        documentType: row.documentType,
        document,
        selfie,
        sameDocumentAccounts: same?.accounts ?? 0,
        payments,
        appealMessage: null,
        lastRejectReason: null,
        selfieCode: row.selfieCode,
      });
      // Ids only: never the files or document details.
      logger.info("API unlock person review photos opened", {
        verificationId,
        viewerId: viewer.id,
        platform,
        files: files.map((file) => file.role),
      });
      return success(
        {
          accountName: row.accountName,
          selfieCode: row.selfieCode,
          cardHolderNames: [
            ...new Set(
              payments.flatMap((payment) =>
                payment.holderName ? [payment.holderName] : [],
              ),
            ),
          ],
          refundAppealId: row.refundAppealId,
          cardDetailsMatch: refundAppeal
            ? !!row.cardDetailsMatch && !!verifiedCard
            : null,
          document: encodeReviewImage(document),
          selfie: encodeReviewImage(selfie),
          // The intro and the closing deadline/link/deletion lines are for
          // the mail.
          details: lines.slice(1, -PERSON_NOTICE_CLOSING_LINES),
        },
        { headers: { "Cache-Control": "private, no-store" } },
      );
    } catch (error) {
      logger.error("API unlock person review photos failed", {
        verificationId,
        error: parseError(error).message,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Deletes the stored images of a person-reviewed ID check. True once no
   * image row is left for it (also when none was stored).
   */
  static async deletePersonReviewFiles(
    verificationId: string,
    logger: EndpointLogger,
  ): Promise<boolean> {
    try {
      await db
        .delete(apiUnlockReviewFiles)
        .where(eq(apiUnlockReviewFiles.verificationId, verificationId));
      await db
        .update(apiUnlockVerifications)
        .set({ documentDeletedAt: new Date() })
        .where(eq(apiUnlockVerifications.id, verificationId));
      return true;
    } catch (error) {
      logger.error("API unlock person review images not deleted", {
        verificationId,
        error: parseError(error).message,
      });
      return false;
    }
  }

  /**
   * Deletes the review mail from all selectable folders of the review
   * mailbox. If the deletion cannot be confirmed, retain the message ID for
   * follow-up. The review decision still stands.
   */
  static async deleteReviewMail(
    messageId: string,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<boolean> {
    const { t } = systemMailboxTranslation.scopedT(locale);
    const config = await SystemMailboxRepository.getConfig(logger, t);
    if (!config.success) {
      logger.error(
        "API unlock review mail not deleted: mailbox not configured",
      );
      return false;
    }
    try {
      const deleted = await deleteMailByMessageId(config.data.imap, messageId);
      if (deleted === 0) {
        logger.error("API unlock review mail not found for deletion");
        return false;
      }
      return true;
    } catch (error) {
      logger.error("API unlock review mail deletion failed", parseError(error));
      return false;
    }
  }
}

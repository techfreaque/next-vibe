/**
 * Generated files of one user or lead, and signed links to them (admin only).
 *
 * The stored-file owner index names every owned file, including incognito
 * results that have no message, Studio row or API job on our side. Model and
 * charge come from the generation's own record when there is one, otherwise
 * from the charge of the same chat. Links are the /v1/media ones.
 */

import "server-only";

import {
  and,
  between,
  count,
  countDistinct,
  desc,
  eq,
  inArray,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
import type { PgColumn } from "drizzle-orm/pg-core";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";
import type { NextRequest } from "next-vibe/ui/lib/request";
import { z } from "zod";

import { buildCreditGrantActor } from "@/credits/admin-add/grant-audit";
import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { v1MediaJobs } from "@/v1/db";
import { signedMediaUrl, V1_MEDIA_URL_TTL_SECONDS } from "@/v1/shared/media";

import { chatMessages } from "../../../chat/db";
import { type FileMetadata, getStorageAdapter } from "../../../chat/storage";
import {
  type StoredFileOwner,
  storedFileOwners,
} from "../../../chat/storage/owner-index/db";
import {
  buildStorageFilePath,
  isStorageThreadUuid,
} from "../../../chat/storage/storage-url";
import {
  normalizeStoredMediaCall,
  readStoredChatMediaResult,
  VIDEO_TOOL_RESULT_NAMES,
} from "../../../chat/storage/tool-media-result";
import { storedMediaCallCandidates } from "../../../chat/storage/video-result-filter";
import { IMAGE_GEN_ALIAS } from "../../image-generation/constants";
import { UPSCALE_IMAGE_ALIAS } from "../../image-upscale/constants";
import { MUSIC_GEN_ALIAS } from "../../music-generation/constants";
import { SOUND_EFFECT_ALIAS } from "../../sound-effects/constants";
import { TEXT_TO_SPEECH_ALIAS } from "../../text-to-speech/constants";
import { studioGenerations } from "../db";
import { getMediaModelName } from "../model-name";
import { MEDIA_OWNER_FILES_PAGE_SIZE } from "./constants";
import { storedFileLinkAudit } from "./db";
import type {
  MediaLinkRequestOutput,
  MediaLinkResponseOutput,
  MediaOwnerFile,
  MediaOwnerFilesRequestOutput,
  MediaOwnerFilesResponseOutput,
} from "./definition";
import {
  CHARGE_AFTER_FILE_MS,
  CHARGE_CLOCK_SKEW_MS,
  generatedFileFeatures,
  type LedgerCharge,
  matchChargesByTime,
  ownerFileKind,
} from "./generated-files";
import type { MediaOwnerFilesT } from "./i18n";

const CHAT_MEDIA_TOOLS = [
  IMAGE_GEN_ALIAS,
  UPSCALE_IMAGE_ALIAS,
  MUSIC_GEN_ALIAS,
  SOUND_EFFECT_ALIAS,
  TEXT_TO_SPEECH_ALIAS,
  ...VIDEO_TOOL_RESULT_NAMES,
];

interface OwnerLookup {
  lookup: MediaOwnerFilesResponseOutput["lookup"];
  userId: string | null;
  leadId: string | null;
  sharedLeadIds: string[];
  /** Index rows this lookup may show. */
  rows: SQL | undefined;
  /** Ledger row that was searched for. */
  chargeId?: string;
}

interface ListedFile {
  row: StoredFileOwner;
  metadata: FileMetadata;
  features: readonly string[];
}

interface FileCharge {
  model: string | null;
  credits: number | null;
  source: MediaOwnerFile["chargeSource"];
  ids: string[];
}

/** Stored file name of a result URL, whatever host or route it names. */
function urlFilename(column: PgColumn): SQL {
  return sql`split_part(split_part(${column}, '?', 1), '/', -1)`;
}

function filenameOf(url: string | null): string | undefined {
  return url?.split("?")[0]?.split("/").at(-1);
}

const fileKey = (file: { threadId: string; filename: string }): string =>
  `${file.threadId}/${file.filename}`;

export class MediaOwnerFilesRepository {
  static async list(
    data: MediaOwnerFilesRequestOutput,
    logger: EndpointLogger,
    t: MediaOwnerFilesT,
  ): Promise<ResponseType<MediaOwnerFilesResponseOutput>> {
    try {
      const owner = await this.resolveOwner(data.owner);
      if (!owner) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const [total] = await db
        .select({ n: count() })
        .from(storedFileOwners)
        .where(owner.rows);
      const rows = await db
        .select()
        .from(storedFileOwners)
        .where(owner.rows)
        .orderBy(
          desc(storedFileOwners.updatedAt),
          storedFileOwners.threadId,
          storedFileOwners.fileId,
        )
        .limit(MEDIA_OWNER_FILES_PAGE_SIZE)
        .offset((data.page - 1) * MEDIA_OWNER_FILES_PAGE_SIZE);
      const storage = getStorageAdapter();
      const listed = (
        await Promise.all(
          rows.map(async (row): Promise<ListedFile[]> => {
            const metadata = await storage.getFileMetadata(
              row.fileId,
              row.threadId,
              { strict: true },
            );
            const features =
              metadata && generatedFileFeatures(metadata.originalFilename);
            return metadata && features ? [{ row, metadata, features }] : [];
          }),
        )
      ).flat();
      const charges = await this.findCharges(listed);
      const { chargeId } = owner;
      const paid = listed.filter(
        ({ row }) =>
          chargeId && charges.get(fileKey(row))?.ids.includes(chargeId),
      );
      // The searched charge names its file when the two could be paired;
      // otherwise every file stored around the charge stays a candidate.
      const shown = paid.length > 0 ? paid : listed;
      return success({
        lookup: owner.lookup,
        ownerUserId: owner.userId,
        ownerLeadId: owner.leadId,
        sharedLeadIds: owner.sharedLeadIds,
        files: shown
          .map(({ row, metadata }): MediaOwnerFile => {
            const charge = charges.get(fileKey(row));
            return {
              file: fileKey(row),
              fileOwner: row.userId ?? row.leadId ?? "",
              createdAt: new Date(metadata.uploadedAt),
              kind: ownerFileKind(metadata.mimeType),
              mimeType: metadata.mimeType,
              bytes: metadata.size,
              model: charge?.model ?? null,
              modelName: getMediaModelName(charge?.model),
              credits: charge?.credits ?? null,
              chargeSource: charge?.source ?? null,
            };
          })
          .toSorted((a, b) => b.createdAt.getTime() - a.createdAt.getTime()),
        hiddenFiles: rows.length - listed.length,
        currentPage: data.page,
        pageCount: Math.ceil((total?.n ?? 0) / MEDIA_OWNER_FILES_PAGE_SIZE),
      });
    } catch (error) {
      logger.error("[MediaOwnerFiles] Could not list files", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async createLink(
    data: MediaLinkRequestOutput,
    call: {
      user: JwtPayloadType;
      platform: Platform;
      request: NextRequest | undefined;
      toolExecutionContext: ToolExecutionContext;
    },
    logger: EndpointLogger,
    t: MediaOwnerFilesT,
  ): Promise<ResponseType<MediaLinkResponseOutput>> {
    const { data: ref } = z
      .tuple([z.string(), z.string()])
      .safeParse(data.file.split("/"));
    const fileId = ref?.[1].split(".")[0];
    const notFound = (): ResponseType<MediaLinkResponseOutput> =>
      fail({
        message: t("errors.fileNotFound"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    if (!ref || !fileId) {
      return notFound();
    }
    const [threadId, filename] = ref;
    try {
      const actor = await buildCreditGrantActor({ ...call, logger });
      if (!actor.actorUserId) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      const storage = getStorageAdapter();
      const metadata = await storage.getFileMetadata(fileId, threadId, {
        strict: true,
      });
      if (
        metadata?.filename !== filename ||
        !generatedFileFeatures(metadata.originalFilename)
      ) {
        return notFound();
      }
      const owner = await this.resolveAccount(data.owner);
      if (!owner) {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const audited = {
        actorUserId: actor.actorUserId,
        surface: actor.surface,
        platform: actor.platform,
        remoteInstanceId: actor.remoteInstanceId,
        remoteUserId: actor.remoteUserId,
        requestId: actor.requestId,
        ownerUserId: owner.userId,
        ownerLeadId: owner.leadId,
        threadId,
        filename,
      };
      const owns =
        (metadata.uploadedBy !== undefined &&
          metadata.uploadedBy === owner.userId) ||
        (metadata.leadId !== undefined &&
          owner.leadIds.includes(metadata.leadId));
      if (!owns) {
        logger.info("[Audit] Media link refused: not this owner's file", {
          ...audited,
        });
        return fail({
          message: t("errors.ownerMismatch"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }
      if (!(await storage.getFileStat(threadId, filename))) {
        return notFound();
      }
      const now = Math.floor(Date.now() / 1000);
      const expiresAt = new Date((now + V1_MEDIA_URL_TTL_SECONDS) * 1000);
      // Audit first: no link leaves without its row. Never the link itself.
      await db.insert(storedFileLinkAudit).values({ ...audited, expiresAt });
      logger.info("[Audit] Media link created", {
        ...audited,
        expiresAt: expiresAt.toISOString(),
      });
      return success({
        url: signedMediaUrl(
          buildStorageFilePath(threadId, filename),
          call.request,
          now,
        ),
        expiresAt,
      });
    } catch (error) {
      logger.error(
        "[MediaOwnerFiles] Could not create the link",
        parseError(error),
        { file: data.file },
      );
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * A user with the leads only they use, or a single lead. A browser several
   * accounts signed in on is nobody's in particular: its files are reachable
   * by lead or charge, never through one of the accounts.
   */
  private static async resolveAccount(id: string): Promise<{
    userId: string | null;
    leadId: string | null;
    leadIds: string[];
    sharedLeadIds: string[];
  } | null> {
    const [user] = await db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.id, id))
      .limit(1);
    if (!user) {
      const [lead] = await db
        .select({ id: leads.id })
        .from(leads)
        .where(eq(leads.id, id))
        .limit(1);
      return lead
        ? {
            userId: null,
            leadId: lead.id,
            leadIds: [lead.id],
            sharedLeadIds: [],
          }
        : null;
    }
    const links = await db
      .select({
        leadId: userLeadLinks.leadId,
        accounts: countDistinct(userLeadLinks.userId),
      })
      .from(userLeadLinks)
      .where(
        inArray(
          userLeadLinks.leadId,
          db
            .select({ leadId: userLeadLinks.leadId })
            .from(userLeadLinks)
            .where(eq(userLeadLinks.userId, user.id)),
        ),
      )
      .groupBy(userLeadLinks.leadId);
    return {
      userId: user.id,
      leadId: null,
      leadIds: links
        .filter(({ accounts }) => accounts === 1)
        .map(({ leadId }) => leadId),
      sharedLeadIds: links
        .filter(({ accounts }) => accounts > 1)
        .map(({ leadId }) => leadId),
    };
  }

  /** User ID, email, lead ID, Studio generation, API job or ledger charge. */
  private static async resolveOwner(
    search: string,
  ): Promise<OwnerLookup | null> {
    const value = search.trim().toLowerCase();
    if (/^(?:video|music)_[0-9a-f]{32}$/.test(value)) {
      const [job] = await db
        .select({ userId: v1MediaJobs.userId, url: v1MediaJobs.resultUrl })
        .from(v1MediaJobs)
        .where(eq(v1MediaJobs.id, value))
        .limit(1);
      return job ? this.generationLookup({ ...job, leadId: null }) : null;
    }
    let accountId = value;
    if (value.includes("@")) {
      const [user] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(sql`lower(${users.email})`, value))
        .limit(1);
      if (!user) {
        return null;
      }
      accountId = user.id;
    } else if (!z.uuid().safeParse(value).success) {
      return null;
    }
    const account = await this.resolveAccount(accountId);
    if (account) {
      const { userId, leadId, leadIds, sharedLeadIds } = account;
      return {
        lookup: userId ? "user" : "lead",
        userId,
        leadId,
        sharedLeadIds,
        rows: this.ownedBy(userId, leadIds),
      };
    }
    const [generation] = await db
      .select({
        userId: studioGenerations.userId,
        leadId: studioGenerations.leadId,
        url: studioGenerations.url,
      })
      .from(studioGenerations)
      .where(eq(studioGenerations.id, accountId))
      .limit(1);
    return generation
      ? this.generationLookup(generation)
      : await this.chargeLookup(accountId);
  }

  private static ownedBy(
    userId: string | null,
    leadIds: readonly string[],
  ): SQL | undefined {
    return or(
      userId ? eq(storedFileOwners.userId, userId) : undefined,
      leadIds.length > 0
        ? inArray(storedFileOwners.leadId, [...leadIds])
        : undefined,
    );
  }

  private static generationLookup(row: {
    userId: string | null;
    leadId: string | null;
    url: string | null;
  }): OwnerLookup {
    const filename = filenameOf(row.url);
    return {
      lookup: "generation",
      userId: row.userId,
      leadId: row.leadId,
      sharedLeadIds: [],
      rows: and(
        this.ownedBy(row.userId, row.leadId ? [row.leadId] : []),
        eq(storedFileOwners.filename, filename ?? ""),
      ),
    };
  }

  /**
   * Files stored right before a charge by whoever paid it. An incognito file
   * belongs to the browser's lead while the account pays, so the payer's
   * leads count, shared ones included: the charge itself names the chat.
   */
  private static async chargeLookup(id: string): Promise<OwnerLookup | null> {
    const [charge] = await db
      .select({
        createdAt: creditTransactions.createdAt,
        threadId: sql<
          string | null
        >`${creditTransactions.metadata}->>'threadId'`,
        actorLeadId: sql<
          string | null
        >`${creditTransactions.metadata}->>'actorLeadId'`,
        userId: creditWallets.userId,
        leadId: creditWallets.leadId,
      })
      .from(creditTransactions)
      .innerJoin(
        creditWallets,
        eq(creditWallets.id, creditTransactions.walletId),
      )
      .where(
        and(
          eq(creditTransactions.id, id),
          eq(creditTransactions.type, CreditTransactionType.USAGE),
        ),
      )
      .limit(1);
    if (!charge) {
      return null;
    }
    const { userId, threadId } = charge;
    const linked =
      userId && threadId
        ? await db
            .select({ leadId: userLeadLinks.leadId })
            .from(userLeadLinks)
            .where(eq(userLeadLinks.userId, userId))
        : [];
    const leadIds = [
      ...linked.map(({ leadId }) => leadId),
      ...(charge.leadId ? [charge.leadId] : []),
      ...(charge.actorLeadId ? [charge.actorLeadId] : []),
    ];
    const at = charge.createdAt.getTime();
    return {
      lookup: "charge",
      userId,
      leadId: userId ? null : (charge.actorLeadId ?? charge.leadId),
      sharedLeadIds: [],
      chargeId: id,
      rows: and(
        this.ownedBy(userId, leadIds) ?? sql`false`,
        threadId ? eq(storedFileOwners.threadId, threadId) : undefined,
        between(
          storedFileOwners.updatedAt,
          new Date(at - CHARGE_AFTER_FILE_MS),
          new Date(at + CHARGE_CLOCK_SKEW_MS),
        ),
      ),
    };
  }

  /** Model and charge per file (key `{threadId}/{filename}`). */
  private static async findCharges(
    files: readonly ListedFile[],
  ): Promise<Map<string, FileCharge>> {
    const charges = new Map<string, FileCharge>();
    if (files.length === 0) {
      return charges;
    }
    const filenames = files.map(({ row }) => row.filename);
    const userIds = [
      ...new Set(files.flatMap(({ row }) => (row.userId ? [row.userId] : []))),
    ];
    const leadIds = [
      ...new Set(files.flatMap(({ row }) => (row.leadId ? [row.leadId] : []))),
    ];
    const threadIds = [...new Set(files.map(({ row }) => row.threadId))].filter(
      isStorageThreadUuid,
    );
    const [studio, jobs, messages] = await Promise.all([
      db
        .select({
          url: studioGenerations.url,
          model: studioGenerations.model,
          credits: studioGenerations.credits,
        })
        .from(studioGenerations)
        .where(
          and(
            or(
              inArray(studioGenerations.userId, userIds),
              inArray(studioGenerations.leadId, leadIds),
            ),
            inArray(urlFilename(studioGenerations.url), filenames),
          ),
        ),
      db
        .select({
          url: v1MediaJobs.resultUrl,
          model: v1MediaJobs.model,
          credits: v1MediaJobs.creditsCharged,
        })
        .from(v1MediaJobs)
        .where(
          and(
            inArray(v1MediaJobs.userId, userIds),
            inArray(urlFilename(v1MediaJobs.resultUrl), filenames),
          ),
        ),
      db
        .select({
          toolCall: sql<
            NonNullable<typeof chatMessages.$inferSelect.metadata>["toolCall"]
          >`${chatMessages.metadata}->'toolCall'`,
        })
        .from(chatMessages)
        .where(
          and(
            inArray(chatMessages.threadId, threadIds),
            storedMediaCallCandidates(CHAT_MEDIA_TOOLS),
          ),
        ),
    ]);
    const chat = messages.flatMap(({ toolCall }) => {
      const result =
        toolCall &&
        readStoredChatMediaResult(normalizeStoredMediaCall(toolCall));
      return result
        ? [
            {
              url: result.url,
              model: result.model,
              credits: result.creditCost ?? null,
            },
          ]
        : [];
    });
    const records = new Map(
      [...chat, ...jobs, ...studio].map((record) => [
        filenameOf(record.url),
        record,
      ]),
    );
    for (const { row } of files) {
      const record = records.get(row.filename);
      if (record) {
        charges.set(fileKey(row), {
          model: record.model,
          credits: record.credits,
          source: "record",
          ids: [],
        });
      }
    }
    const open = files.flatMap(({ row, metadata, features }) =>
      features.length > 0 && !charges.has(fileKey(row))
        ? [
            {
              key: fileKey(row),
              threadId: row.threadId,
              storedAt: new Date(metadata.uploadedAt),
              features,
            },
          ]
        : [],
    );
    if (open.length > 0) {
      const matched = matchChargesByTime(open, await this.ledgerRows(open));
      for (const [key, { modelId, credits, ids }] of matched) {
        charges.set(key, { model: modelId, credits, ids, source: "time" });
      }
    }
    return charges;
  }

  private static async ledgerRows(
    files: readonly { threadId: string; storedAt: Date }[],
  ): Promise<LedgerCharge[]> {
    const thread = sql<string>`${creditTransactions.metadata}->>'threadId'`;
    return await db
      .select({
        id: creditTransactions.id,
        threadId: thread,
        createdAt: creditTransactions.createdAt,
        feature: sql<string>`coalesce(${creditTransactions.feature}, '')`,
        modelId: creditTransactions.modelId,
        toolCallId: sql<
          string | null
        >`${creditTransactions.metadata}->>'toolCallId'`,
        amount: creditTransactions.amount,
      })
      .from(creditTransactions)
      .where(
        and(
          eq(creditTransactions.type, CreditTransactionType.USAGE),
          // The (type, created_at) index serves these windows; the ledger has
          // no index on the chat id.
          or(
            ...files.map(({ storedAt }) =>
              between(
                creditTransactions.createdAt,
                new Date(storedAt.getTime() - CHARGE_CLOCK_SKEW_MS),
                new Date(storedAt.getTime() + CHARGE_AFTER_FILE_MS),
              ),
            ),
          ),
          inArray(
            thread,
            files.map(({ threadId }) => threadId),
          ),
        ),
      );
  }
}

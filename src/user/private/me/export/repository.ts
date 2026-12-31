/**
 * Export My Data Repository (GDPR data portability)
 *
 * Collects every record the caller owns. STRICT OWNERSHIP SCOPING: every query
 * is keyed on the authenticated user id (or on rows that are provably theirs:
 * their linked leads, their email). There is no user-id input, so one user can
 * never request another user's export.
 *
 * Secrets (password hash, 2FA secret) and derived search artifacts (embeddings,
 * search vectors) are excluded.
 */

import "server-only";

import {
  and,
  desc,
  eq,
  getTableColumns,
  gt,
  inArray,
  isNull,
  or,
  type SQL,
} from "drizzle-orm";
import { TOOL_RESULT_MAX_CHARS } from "next-vibe/agent/ai-stream/repository/context/tool-result-bound";
import {
  chatFolders,
  chatMessages,
  chatThreads,
} from "next-vibe/agent/chat/db";
import { getStorageAdapter } from "next-vibe/agent/chat/storage";
import { cortexNodes } from "next-vibe/agent/cortex/db";
import { cortexDreamLines } from "next-vibe/agent/cortex/dream/db";
import { studioGenerations } from "next-vibe/agent/media/media-studio/db";
import { customSkills } from "next-vibe/agent/skills/db";
import { chatFavorites } from "next-vibe/agent/skills/favorites/db";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { linkLongExport } from "next-vibe/core/route/export-link";
import {
  encodeJsonExport,
  type ExportSection,
  exportSection,
  streamExport,
} from "next-vibe/core/route/export-stream";
import {
  createStreamingResponse,
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  type StreamingResponse,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { leads, userLeadLinks } from "next-vibe/identity/lead/db";
import { userAddresses, userRoles, users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isAgentPlatform, type Platform } from "next-vibe/platforms/platforms";

import { contacts } from "../../../../contact/db";
import { creditTransactions, creditWallets } from "../../../../credits/db";
import { growthJourneys } from "../../../../leads/growth/db";
import {
  newsletterSubscriptions,
  platformNewsletterSubscription,
} from "../../../../newsletter/db";
import { paymentTransactions } from "../../../../payment/db";
import {
  payoutRequests,
  referralCodes,
  referralEarnings,
  userReferrals,
} from "../../../../referral/db";
import { subscriptions } from "../../../../subscription/db";
import definitions, {
  type ExportMyDataRequestOutput,
  type ExportMyDataResponseOutput,
} from "./definition";
import {
  collectExportFiles,
  EXPORT_FILE_CAP,
  EXPORT_NAMESPACE_CAP,
  type ExportFilesResult,
} from "./files";
import type { ExportMyDataT } from "./i18n";

// Deliberately dropped columns: secrets and derived search artifacts.
const {
  embedding: omitEmbedding,
  searchVector: omitMessageSearch,
  ...messageColumns
} = getTableColumns(chatMessages);
const { searchVector: omitThreadSearch, ...threadColumns } =
  getTableColumns(chatThreads);
const {
  password: omitPassword,
  twoFactorSecret: omitTwoFactorSecret,
  ...userColumns
} = getTableColumns(users);
const omittedExportColumns = [
  omitEmbedding.name,
  omitMessageSearch.name,
  omitThreadSearch.name,
  omitPassword.name,
  omitTwoFactorSecret.name,
];

/** Links listed in the Markdown summary; the JSON carries every file. */
const MARKDOWN_FILE_LINKS = 200;

function formatBytes(size: number): string {
  if (size < 1024) {
    return `${size} B`;
  }
  if (size < 1024 * 1024) {
    return `${(size / 1024).toFixed(1)} KB`;
  }
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

export class ExportMyDataRepository {
  static async exportResponse(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: ExportMyDataT,
    download: ExportMyDataRequestOutput["download"],
    locale: CountryLanguage,
    platform: Platform,
  ): Promise<ResponseType<ExportMyDataResponseOutput> | StreamingResponse> {
    if (!download) {
      const exported = await ExportMyDataRepository.exportMyData(
        user,
        logger,
        t,
      );
      return exported.success && isAgentPlatform(platform)
        ? success(
            linkLongExport(
              exported.data,
              definitions.GET.path,
              locale,
              TOOL_RESULT_MAX_CHARS,
            ),
          )
        : exported;
    }
    try {
      const prepared = await ExportMyDataRepository.prepare(user, logger, t);
      if (!prepared.success) {
        return prepared;
      }
      const data = prepared.data;
      const json = download === "json";
      const filename = json ? data.jsonFilename : data.markdownFilename;
      const body = json
        ? streamExport(data.json(), (error) => {
            logger.error("Error streaming user data", parseError(error));
          })
        : await data.markdown();
      return createStreamingResponse(
        new Response(body, {
          headers: {
            "Content-Type": json
              ? "application/json"
              : "text/markdown; charset=utf-8",
            "Content-Disposition": `attachment; filename="${filename}"`,
            "Cache-Control": "private, no-store",
            "X-Content-Type-Options": "nosniff",
          },
        }),
      );
    } catch (error) {
      return ExportMyDataRepository.failExport(
        error instanceof Error ? error : new Error(String(error)),
        logger,
        t,
      );
    }
  }

  static async exportMyData(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: ExportMyDataT,
  ): Promise<ResponseType<ExportMyDataResponseOutput>> {
    try {
      const prepared = await ExportMyDataRepository.prepare(user, logger, t);
      if (!prepared.success) {
        return prepared;
      }
      const data = prepared.data;
      const chunks = [];
      for await (const chunk of data.json()) {
        chunks.push(chunk);
      }
      return success({
        json: chunks.join(""),
        jsonFilename: data.jsonFilename,
        markdown: await data.markdown(),
        markdownFilename: data.markdownFilename,
      });
    } catch (error) {
      return ExportMyDataRepository.failExport(
        error instanceof Error ? error : new Error(String(error)),
        logger,
        t,
      );
    }
  }

  private static failExport(
    error: Error,
    logger: EndpointLogger,
    t: ExportMyDataT,
  ): ErrorResponseType {
    logger.error("Error exporting user data", parseError(error));
    return fail({
      message: t("get.errors.server.description"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  private static async prepare(
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    t: ExportMyDataT,
  ): Promise<
    ResponseType<{
      json: () => AsyncGenerator<string>;
      jsonFilename: string;
      markdown: () => Promise<string>;
      markdownFilename: string;
    }>
  > {
    if (!user.id) {
      return fail({
        message: t("get.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }
    const userId: string = user.id;
    logger.debug("Exporting user data", {
      userId,
      omittedColumns: omittedExportColumns,
    });

    const [account] = await db
      .select(userColumns)
      .from(users)
      .where(eq(users.id, userId));
    if (!account) {
      return fail({
        message: t("get.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }

    const ownThreadIds = db
      .select({ id: chatThreads.id })
      .from(chatThreads)
      .where(eq(chatThreads.userId, userId));

    const linkedLeadIds = db
      .select({ id: userLeadLinks.leadId })
      .from(userLeadLinks)
      .where(eq(userLeadLinks.userId, userId));

    const ownWalletIds = db
      .select({ id: creditWallets.id })
      .from(creditWallets)
      .where(eq(creditWallets.userId, userId));

    const contactOwner = or(
      eq(contacts.userId, userId),
      eq(contacts.email, account.email),
      and(isNull(contacts.userId), inArray(contacts.leadId, linkedLeadIds)),
    );
    const leadOwner = or(
      eq(leads.convertedUserId, userId),
      // A linked browser may belong to another person's account.
      and(isNull(leads.convertedUserId), inArray(leads.id, linkedLeadIds)),
      eq(leads.email, account.email),
    );
    const studioOwner = or(
      eq(studioGenerations.userId, userId),
      inArray(studioGenerations.leadId, linkedLeadIds),
    );
    const messageOwner = inArray(chatMessages.threadId, ownThreadIds);
    const [recentThreadIds, linkedLeadRows, studioFileUrls] = await Promise.all(
      [
        db
          .select({ id: chatThreads.id })
          .from(chatThreads)
          .where(eq(chatThreads.userId, userId))
          .orderBy(desc(chatThreads.updatedAt))
          .limit(EXPORT_NAMESPACE_CAP + 1),
        linkedLeadIds,
        db
          .select({ url: studioGenerations.url })
          .from(studioGenerations)
          .where(studioOwner)
          .orderBy(desc(studioGenerations.createdAt)),
      ],
    );
    const storedFiles = await ExportMyDataRepository.collectFiles({
      userId,
      recentThreadIds: recentThreadIds.map((row) => row.id),
      leadIds: linkedLeadRows.map((row) => row.id),
      studioUrls: studioFileUrls.flatMap((row) => (row.url ? [row.url] : [])),
      logger,
    });
    const rolesOwner = eq(userRoles.userId, userId);
    const addressesOwner = eq(userAddresses.userId, userId);
    const chatFoldersOwner = eq(chatFolders.userId, userId);
    const chatThreadsOwner = eq(chatThreads.userId, userId);
    const memoriesOwner = eq(cortexNodes.userId, userId);
    const memoryLinesOwner = eq(cortexDreamLines.userId, userId);
    const skillsOwner = eq(customSkills.userId, userId);
    const favoritesOwner = eq(chatFavorites.userId, userId);
    const creditWalletsOwner = eq(creditWallets.userId, userId);
    const creditTransactionsOwner = inArray(
      creditTransactions.walletId,
      ownWalletIds,
    );
    const referralCodesOwner = eq(referralCodes.ownerUserId, userId);
    const referralsOwner = or(
      eq(userReferrals.referrerUserId, userId),
      eq(userReferrals.referredUserId, userId),
    );
    const referralEarningsOwner = eq(referralEarnings.earnerUserId, userId);
    const payoutRequestsOwner = eq(payoutRequests.userId, userId);
    const newsletterOwner = and(
      platformNewsletterSubscription,
      or(
        eq(newsletterSubscriptions.userId, userId),
        eq(newsletterSubscriptions.email, account.email),
      ),
    );
    const subscriptionsOwner = eq(subscriptions.userId, userId);
    const paymentsOwner = eq(paymentTransactions.userId, userId);
    const attributionOwner = or(
      eq(growthJourneys.userId, userId),
      and(
        isNull(growthJourneys.userId),
        inArray(growthJourneys.leadId, linkedLeadIds),
      ),
    );
    const sections: Record<string, ExportSection> = {
      account: exportSection(
        async () => [account],
        async () => 1,
      ),
      roles: exportSection(
        () => db.select().from(userRoles).where(rolesOwner),
        async () => await db.$count(userRoles, rolesOwner),
      ),
      addresses: exportSection(
        () => db.select().from(userAddresses).where(addressesOwner),
        async () => await db.$count(userAddresses, addressesOwner),
      ),
      chatFolders: exportSection(
        () => db.select().from(chatFolders).where(chatFoldersOwner),
        async () => await db.$count(chatFolders, chatFoldersOwner),
      ),
      chatThreads: exportSection(
        () =>
          db.select(threadColumns).from(chatThreads).where(chatThreadsOwner),
        async () => await db.$count(chatThreads, chatThreadsOwner),
      ),
      chatMessages: exportSection(
        () => ExportMyDataRepository.readMessages(messageOwner),
        async () => await db.$count(chatMessages, messageOwner),
      ),
      memories: exportSection(
        () => db.select().from(cortexNodes).where(memoriesOwner),
        async () => await db.$count(cortexNodes, memoriesOwner),
      ),
      memoryLines: exportSection(
        () => db.select().from(cortexDreamLines).where(memoryLinesOwner),
        async () => await db.$count(cortexDreamLines, memoryLinesOwner),
      ),
      skills: exportSection(
        () => db.select().from(customSkills).where(skillsOwner),
        async () => await db.$count(customSkills, skillsOwner),
      ),
      favorites: exportSection(
        () => db.select().from(chatFavorites).where(favoritesOwner),
        async () => await db.$count(chatFavorites, favoritesOwner),
      ),
      creditWallets: exportSection(
        () => db.select().from(creditWallets).where(creditWalletsOwner),
        async () => await db.$count(creditWallets, creditWalletsOwner),
      ),
      creditTransactions: exportSection(
        () =>
          db.select().from(creditTransactions).where(creditTransactionsOwner),
        async () =>
          await db.$count(creditTransactions, creditTransactionsOwner),
      ),
      referralCodes: exportSection(
        () => db.select().from(referralCodes).where(referralCodesOwner),
        async () => await db.$count(referralCodes, referralCodesOwner),
      ),
      referrals: exportSection(
        () => db.select().from(userReferrals).where(referralsOwner),
        async () => await db.$count(userReferrals, referralsOwner),
      ),
      referralEarnings: exportSection(
        () => db.select().from(referralEarnings).where(referralEarningsOwner),
        async () => await db.$count(referralEarnings, referralEarningsOwner),
      ),
      payoutRequests: exportSection(
        () => db.select().from(payoutRequests).where(payoutRequestsOwner),
        async () => await db.$count(payoutRequests, payoutRequestsOwner),
      ),
      newsletter: exportSection(
        () => db.select().from(newsletterSubscriptions).where(newsletterOwner),
        async () => await db.$count(newsletterSubscriptions, newsletterOwner),
      ),
      subscriptions: exportSection(
        () => db.select().from(subscriptions).where(subscriptionsOwner),
        async () => await db.$count(subscriptions, subscriptionsOwner),
      ),
      payments: exportSection(
        () => db.select().from(paymentTransactions).where(paymentsOwner),
        async () => await db.$count(paymentTransactions, paymentsOwner),
      ),
      contactMessages: exportSection(
        () => db.select().from(contacts).where(contactOwner),
        async () => await db.$count(contacts, contactOwner),
      ),
      leads: exportSection(
        () => db.select().from(leads).where(leadOwner),
        async () => await db.$count(leads, leadOwner),
      ),
      attribution: exportSection(
        () => db.select().from(growthJourneys).where(attributionOwner),
        async () => await db.$count(growthJourneys, attributionOwner),
      ),
      studioGenerations: exportSection(
        () =>
          db
            .select()
            .from(studioGenerations)
            .where(studioOwner)
            .orderBy(desc(studioGenerations.createdAt)),
        async () => await db.$count(studioGenerations, studioOwner),
      ),
      files: exportSection(
        async () => storedFiles.files,
        async () => storedFiles.files.length,
      ),
    };
    const generatedAt = new Date().toISOString();
    const day = generatedAt.slice(0, 10);
    return success({
      json: () =>
        encodeJsonExport(
          {
            exportedAt: generatedAt,
            userId,
            filesListComplete: storedFiles.complete,
            filesListTruncated: storedFiles.truncated,
          },
          sections,
        ),
      jsonFilename: `my-data-${day}.json`,
      markdown: async () => {
        const sectionLines: string[] = [];
        for (const [name, section] of Object.entries(sections)) {
          sectionLines.push(
            `- ${name}: ${await section.count()} ${t("get.md.records")}`,
          );
        }
        return [
          `# ${t("get.md.heading")}`,
          "",
          `${t("get.md.generated")}: ${generatedAt}`,
          "",
          `## ${t("get.md.account")}`,
          "",
          `- ${t("get.md.email")}: ${account.email}`,
          `- ${t("get.md.name")}: ${account.publicName}`,
          `- ${t("get.md.memberSince")}: ${account.createdAt.toISOString()}`,
          "",
          `## ${t("get.md.contents")}`,
          "",
          ...sectionLines,
          "",
          ...ExportMyDataRepository.filesMarkdown(storedFiles, t),
          t("get.md.note"),
          "",
        ].join("\n");
      },
      markdownFilename: `my-data-${day}.md`,
    });
  }

  private static async *readMessages(
    owner: SQL,
  ): AsyncGenerator<
    Omit<typeof chatMessages.$inferSelect, "embedding" | "searchVector">
  > {
    const pageSize = 100;
    let afterId: string | undefined;
    while (true) {
      const rows = await db
        .select(messageColumns)
        .from(chatMessages)
        .where(afterId ? and(owner, gt(chatMessages.id, afterId)) : owner)
        .orderBy(chatMessages.id)
        .limit(pageSize);
      for (const row of rows) {
        yield row;
      }
      afterId = rows.at(-1)?.id;
      if (rows.length < pageSize || !afterId) {
        return;
      }
    }
  }

  /** Stored files, bounded; storage failures mark the list incomplete. */
  private static async collectFiles(params: {
    userId: string;
    recentThreadIds: string[];
    leadIds: string[];
    studioUrls: string[];
    logger: EndpointLogger;
  }): Promise<ExportFilesResult> {
    try {
      return await collectExportFiles({
        userId: params.userId,
        ownThreadIds: params.recentThreadIds.slice(0, EXPORT_NAMESPACE_CAP),
        namespacesTruncated:
          params.recentThreadIds.length > EXPORT_NAMESPACE_CAP,
        leadIds: params.leadIds,
        studioUrls: params.studioUrls,
        adapter: getStorageAdapter(),
        logger: params.logger,
      });
    } catch (error) {
      params.logger.error(
        "Data export: collecting files failed",
        parseError(error),
        {
          userId: params.userId,
        },
      );
      return { files: [], truncated: false, complete: false };
    }
  }

  private static filesMarkdown(
    stored: ExportFilesResult,
    t: ExportMyDataT,
  ): string[] {
    const lines = [
      `## ${t("get.md.files")}`,
      "",
      stored.files.length === 0
        ? t("get.md.filesNone")
        : t("get.md.filesCount", { count: stored.files.length }),
      "",
    ];
    if (stored.truncated) {
      lines.push(t("get.md.filesTruncated", { max: EXPORT_FILE_CAP }), "");
    }
    if (!stored.complete) {
      lines.push(t("get.md.filesIncomplete"), "");
    }
    if (stored.files.length === 0) {
      return lines;
    }
    lines.push(t("get.md.filesLinks"), "");
    for (const file of stored.files.slice(0, MARKDOWN_FILE_LINKS)) {
      const label = (file.originalFilename || file.filename).replace(
        /[[\]\\]/g,
        "",
      );
      const day = file.uploadedAt ? `, ${file.uploadedAt.slice(0, 10)}` : "";
      lines.push(
        `- [${label}](${file.downloadUrl}) (${file.mimeType}, ${formatBytes(file.size)}${day})`,
      );
    }
    const rest = stored.files.length - MARKDOWN_FILE_LINKS;
    if (rest > 0) {
      lines.push("", t("get.md.filesMore", { count: rest }));
    }
    lines.push("");
    return lines;
  }
}

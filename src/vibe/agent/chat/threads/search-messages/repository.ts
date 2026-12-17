/**
 * Global Message Search Repository
 * Business logic for searching messages across all threads
 */

import "server-only";

import { and, eq, gte, lte, ne, sql } from "drizzle-orm";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { UserPermissionRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import { isDefaultFolderId } from "../../config";
import { chatMessages, chatThreads } from "../../db";
import { ChatMessageRole } from "../../enum";
import { requirePublicFolderConsent } from "../../permissions/public-access";
import {
  creditRefusalsVisibleInSearch,
  messageSearchFields,
} from "../message-search-fields";
import type {
  GlobalMessageSearchRequestOutput,
  GlobalMessageSearchResponseOutput,
} from "./definition";
import type { GlobalMessageSearchT } from "./i18n";

/**
 * Global Message Search Repository - Static class pattern
 * All methods return ResponseType for consistent error handling
 */
export class GlobalMessageSearchRepository {
  /**
   * Search messages across all threads using full-text search
   */
  static async searchMessages(
    data: GlobalMessageSearchRequestOutput,
    user: JwtPayloadType,
    t: GlobalMessageSearchT,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<GlobalMessageSearchResponseOutput>> {
    let stage = "full-text-search";
    try {
      const { query } = data;
      const page = data.pagination?.page ?? 1;
      const limit = data.pagination?.limit ?? 50;
      const rootFolderId = data.filters?.rootFolderId;
      const role = data.filters?.role;
      const startDate = data.filters?.startDate;
      const endDate = data.filters?.endDate;

      logger.debug("Global message search", {
        rootFolderId,
        role,
        startDate,
        endDate,
        page,
        limit,
      });

      // Type guard to ensure user has id
      if (!user.id) {
        return fail({
          message: t("search.get.errors.unauthorized.title"),
          errorType: ErrorResponseTypes.UNAUTHORIZED,
        });
      }

      const offset = (page - 1) * limit;

      // Build search query using websearch_to_tsquery for natural language search
      const searchQuery = sql`websearch_to_tsquery('english', ${query})`;
      const { matching, rank, headline } = messageSearchFields(
        query,
        searchQuery,
      );

      // Admin + error role filter = cross-user search for error monitoring
      const isAdmin = user.roles.includes(UserPermissionRole.ADMIN);
      const isErrorSearch = role === ChatMessageRole.ERROR;
      const searchAllUsers = isAdmin && isErrorSearch;

      // Build WHERE conditions
      const conditions = [
        matching,
        creditRefusalsVisibleInSearch(chatThreads.rootFolderId, user.id),
      ];
      if (!rootFolderId || rootFolderId === DefaultFolderId.PUBLIC) {
        const publicAccess = await requirePublicFolderConsent(
          DefaultFolderId.PUBLIC,
          user,
          logger,
          locale,
        );
        if (!publicAccess.success) {
          if (rootFolderId === DefaultFolderId.PUBLIC) {
            return publicAccess;
          }
          conditions.push(ne(chatThreads.rootFolderId, DefaultFolderId.PUBLIC));
        }
      }

      // Scope to current user unless admin searching for errors
      if (!searchAllUsers) {
        conditions.push(eq(chatThreads.userId, user.id));
      }

      // Exclude incognito threads
      conditions.push(sql`${chatThreads.rootFolderId} != 'incognito'`);

      // Optional filters
      if (rootFolderId && isDefaultFolderId(rootFolderId)) {
        conditions.push(eq(chatThreads.rootFolderId, rootFolderId));
      }

      if (role) {
        conditions.push(eq(chatMessages.role, role));
      }

      if (startDate) {
        conditions.push(gte(chatMessages.createdAt, new Date(startDate)));
      }

      if (endDate) {
        conditions.push(lte(chatMessages.createdAt, new Date(endDate)));
      }

      // Execute search query with join
      const results = await db
        .select({
          messageId: chatMessages.id,
          threadId: chatThreads.id,
          threadTitle: chatThreads.title,
          role: chatMessages.role,
          createdAt: chatMessages.createdAt,
          rootFolderId: chatThreads.rootFolderId,
          rank,
          headline,
        })
        .from(chatMessages)
        .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
        .where(and(...conditions))
        .orderBy(
          sql`${rank} DESC`,
          sql`${chatMessages.createdAt} DESC`,
          chatMessages.id,
        )
        .limit(limit)
        .offset(offset);

      // Get total count
      stage = "count-results";
      const [countResult] = await db
        .select({
          count: sql<number>`count(*)::int`,
        })
        .from(chatMessages)
        .innerJoin(chatThreads, eq(chatMessages.threadId, chatThreads.id))
        .where(and(...conditions));

      const total = countResult?.count ?? 0;

      logger.debug("Global message search completed", {
        resultsCount: results.length,
        total,
        page,
        limit,
      });

      return success({
        results: results.map((r) => ({
          messageId: r.messageId,
          threadId: r.threadId,
          threadTitle: r.threadTitle,
          role: r.role,
          headline: r.headline,
          createdAt: r.createdAt,
          rootFolderId: r.rootFolderId,
        })),
        total,
        page,
      });
    } catch (error) {
      logger.error("Failed to search messages globally", {
        ...databaseFailureDiagnostics(
          error instanceof Error ? error : parseError(error),
        ),
        stage,
        page: data.pagination?.page ?? 1,
        limit: data.pagination?.limit ?? 50,
      });
      return fail({
        message: t("search.get.errors.serverError.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

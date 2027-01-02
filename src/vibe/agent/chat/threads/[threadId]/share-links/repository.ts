import "server-only";

import { createHash } from "node:crypto";

import { and, eq, sql } from "drizzle-orm";
import { nanoid } from "nanoid";
import { coreEnv } from "next-vibe/core/env";
import { DefaultFolderId } from "next-vibe/core/execution-context";
import {
  recordHttpRefusal,
  refusalGuardPageIp,
  refusalGuardRetryAfter,
} from "next-vibe/core/route/refusal-guard";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import { describeHttpCaller } from "next-vibe/logger/http-refusal";
import type { EndpointLogger } from "next-vibe/logger/types";
import { NextRequest } from "next-vibe/ui/lib/request";

import { chatThreads, threadShareLinks } from "../../../db";
import type {
  ShareLinkCreateRequestOutput,
  ShareLinkCreateResponseOutput,
  ShareLinkCreateUrlVariablesOutput,
  ShareLinkRevokeRequestOutput,
  ShareLinkRevokeResponseOutput,
  ShareLinksGetResponseOutput,
  ShareLinksGetUrlVariablesOutput,
  ShareLinkUpdateRequestOutput,
  ShareLinkUpdateResponseOutput,
} from "./definition";
import type { ThreadShareLinksT } from "./i18n";
import {
  closeShareLinkSubscriptions,
  rememberShareLinkReader,
  shareLinkIsOpen,
} from "./reader";

/**
 * Thread Share Links Repository
 * Manages share links for threads in SHARED folders
 */
export class ShareLinksRepository {
  /**
   * List all share links for a thread
   */
  static async list(
    urlPathParams: ShareLinksGetUrlVariablesOutput,
    user: JwtPayloadType,
    t: ThreadShareLinksT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ShareLinksGetResponseOutput>> {
    if (user.isPublic || !user.id) {
      return fail({
        message: t("get.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Listing share links", { threadId: urlPathParams.threadId });

      // Check if thread exists
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, urlPathParams.threadId))
        .limit(1);

      if (!thread) {
        return fail({
          message: t("get.errors.notFound.detail", {
            threadId: urlPathParams.threadId,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Check if user owns the thread
      if (thread.userId !== user.id) {
        return fail({
          message: t("get.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Get all share links for this thread
      const links = await db
        .select()
        .from(threadShareLinks)
        .where(eq(threadShareLinks.threadId, urlPathParams.threadId));

      // Transform to match response type
      const shareLinks = links.map((link) => ({
        id: link.id,
        token: link.token,
        shareUrl: `${coreEnv.NEXT_PUBLIC_APP_URL}/shared/${link.token}`,
        label: link.label,
        allowPosting: link.allowPosting,
        requireAuth: link.requireAuth,
        active: link.active,
        accessCount: link.accessCount,
        lastAccessedAt: link.lastAccessedAt ?? null,
        createdAt: link.createdAt,
        editAction: link.id, // Link ID for edit action
        deleteAction: link.id, // Link ID for delete action
      }));

      return success({ shareLinks });
    } catch (error) {
      logger.error("Failed to list share links", parseError(error));
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Create a new share link
   */
  static async create(
    data: ShareLinkCreateRequestOutput,
    urlPathParams: ShareLinkCreateUrlVariablesOutput,
    user: JwtPayloadType,
    t: ThreadShareLinksT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ShareLinkCreateResponseOutput>> {
    if (user.isPublic || !user.id) {
      return fail({
        message: t("post.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    if (data.allowPosting) {
      return fail({
        message: t("post.errors.forbidden.readOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      logger.debug("Creating share link", { threadId: urlPathParams.threadId });

      // Check if thread exists and belongs to SHARED folder
      const [thread] = await db
        .select()
        .from(chatThreads)
        .where(eq(chatThreads.id, urlPathParams.threadId))
        .limit(1);

      if (!thread) {
        return fail({
          message: t("post.errors.notFound.detail", {
            threadId: urlPathParams.threadId,
          }),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Only allow sharing for SHARED folder threads
      if (thread.rootFolderId !== DefaultFolderId.SHARED) {
        return fail({
          message: t("post.errors.forbidden.sharedFolderOnly"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Check if user owns the thread
      if (thread.userId !== user.id) {
        return fail({
          message: t("post.errors.forbidden.ownerOnly"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Generate unique token
      const token = nanoid(32);

      // Create share link
      const [shareLink] = await db
        .insert(threadShareLinks)
        .values({
          threadId: urlPathParams.threadId,
          createdBy: user.id,
          token,
          label: data.label ?? null,
          allowPosting: false,
          requireAuth: data.requireAuth ?? false,
          active: true,
          accessCount: 0,
        })
        .returning();

      logger.info("Share link created", {
        shareLinkId: shareLink.id,
        threadId: urlPathParams.threadId,
        userId: user.id,
      });

      return success({
        id: shareLink.id,
        token: shareLink.token,
        label: shareLink.label,
        allowPosting: shareLink.allowPosting,
        requireAuth: shareLink.requireAuth,
      });
    } catch (error) {
      logger.error("Failed to create share link", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Update a share link
   */
  static async update(
    data: ShareLinkUpdateRequestOutput,
    user: JwtPayloadType,
    t: ThreadShareLinksT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ShareLinkUpdateResponseOutput>> {
    if (user.isPublic || !user.id) {
      return fail({
        message: t("patch.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    if (data.allowPosting) {
      return fail({
        message: t("post.errors.forbidden.readOnly"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }

    try {
      logger.debug("Updating share link", { linkId: data.linkId });

      // Check if link exists
      const [link] = await db
        .select()
        .from(threadShareLinks)
        .where(eq(threadShareLinks.id, data.linkId))
        .limit(1);

      if (!link) {
        return fail({
          message: t("patch.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Check if user created the link
      if (link.createdBy !== user.id) {
        return fail({
          message: t("patch.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Update the link
      const [updatedLink] = await db
        .update(threadShareLinks)
        .set({
          label: data.label !== undefined ? data.label : link.label,
          allowPosting: false,
          requireAuth:
            data.requireAuth !== undefined
              ? data.requireAuth
              : link.requireAuth,
          updatedAt: new Date(),
        })
        .where(eq(threadShareLinks.id, data.linkId))
        .returning();

      if (updatedLink.requireAuth && !link.requireAuth) {
        closeShareLinkSubscriptions(link.threadId, user, logger);
      }

      logger.info("Share link updated", {
        shareLinkId: data.linkId,
        userId: user.id,
      });

      return success({
        id: updatedLink.id,
        label: updatedLink.label,
        allowPosting: updatedLink.allowPosting,
        requireAuth: updatedLink.requireAuth,
      });
    } catch (error) {
      logger.error("Failed to update share link", parseError(error));
      return fail({
        message: t("patch.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Revoke (deactivate) a share link
   */
  static async revoke(
    data: ShareLinkRevokeRequestOutput,
    user: JwtPayloadType,
    t: ThreadShareLinksT,
    logger: EndpointLogger,
  ): Promise<ResponseType<ShareLinkRevokeResponseOutput>> {
    if (user.isPublic || !user.id) {
      return fail({
        message: t("delete.errors.unauthorized.title"),
        errorType: ErrorResponseTypes.UNAUTHORIZED,
      });
    }

    try {
      logger.debug("Revoking share link", { linkId: data.linkId });

      // Check if link exists
      const [link] = await db
        .select()
        .from(threadShareLinks)
        .where(eq(threadShareLinks.id, data.linkId))
        .limit(1);

      if (!link) {
        return fail({
          message: t("delete.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Check if user created the link
      if (link.createdBy !== user.id) {
        return fail({
          message: t("delete.errors.forbidden.title"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      // Deactivate the link
      const [updatedLink] = await db
        .update(threadShareLinks)
        .set({
          active: false,
          updatedAt: new Date(),
        })
        .where(eq(threadShareLinks.id, data.linkId))
        .returning();

      closeShareLinkSubscriptions(link.threadId, user, logger);

      logger.info("Share link revoked", {
        shareLinkId: data.linkId,
        userId: user.id,
      });

      return success({
        id: updatedLink.id,
        token: updatedLink.token,
        label: updatedLink.label,
        allowPosting: updatedLink.allowPosting,
        requireAuth: updatedLink.requireAuth,
        createdAt: updatedLink.createdAt,
      });
    } catch (error) {
      logger.error("Failed to revoke share link", parseError(error));
      return fail({
        message: t("delete.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  /**
   * Open the chat behind a token and remember who opened it. Every token that
   * opens nothing gets the same answer, whatever the reason. Wrong tokens
   * count towards the limit for refused requests of one address.
   */
  static async open(
    token: string,
    user: JwtPayloadType,
    headers: Headers,
    t: ThreadShareLinksT,
    logger: EndpointLogger,
  ): Promise<
    ResponseType<{
      threadId: string;
      ownerId: string | null;
      needsSignIn: boolean;
    }>
  > {
    const wrongToken = (): ResponseType<never> =>
      fail({
        message: t("get.errors.notFound.title"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    const ip = refusalGuardPageIp(headers);
    if (refusalGuardRetryAfter(ip) > 0) {
      return wrongToken();
    }
    try {
      const [found] = await db
        .select({
          linkId: threadShareLinks.id,
          requireAuth: threadShareLinks.requireAuth,
          threadId: chatThreads.id,
          ownerId: chatThreads.userId,
        })
        .from(threadShareLinks)
        .innerJoin(chatThreads, eq(chatThreads.id, threadShareLinks.threadId))
        .where(and(eq(threadShareLinks.token, token), shareLinkIsOpen))
        .limit(1);
      if (!found) {
        const guess = createHash("sha256").update(token).digest("hex");
        await recordHttpRefusal(
          ip,
          `shared/${guess.slice(0, 12)}`,
          describeHttpCaller(
            new NextRequest(coreEnv.NEXT_PUBLIC_APP_URL, { headers }),
          ),
          logger,
        );
        return wrongToken();
      }
      const { linkId, requireAuth, threadId, ownerId } = found;
      if (requireAuth && user.isPublic) {
        return success({ threadId, ownerId, needsSignIn: true });
      }
      if (user.isPublic || user.id !== ownerId) {
        await rememberShareLinkReader(linkId, user);
      }
      await db
        .update(threadShareLinks)
        .set({
          accessCount: sql`${threadShareLinks.accessCount} + 1`,
          lastAccessedAt: new Date(),
        })
        .where(eq(threadShareLinks.id, linkId));
      logger.info("Share link accessed", { shareLinkId: linkId, threadId });
      return success({ threadId, ownerId, needsSignIn: false });
    } catch (error) {
      // The failed query would name the token.
      logger.error(
        "Share link could not be opened",
        databaseFailureDiagnostics(parseError(error)),
      );
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

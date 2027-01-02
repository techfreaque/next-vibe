/**
 * X: save, send, list and delete posts, and read what people answer.
 */

import "server-only";

import { createHash } from "node:crypto";

import {
  and,
  asc,
  count,
  desc,
  eq,
  exists,
  gte,
  ilike,
  inArray,
  isNotNull,
  isNull,
  lt,
  ne,
  notExists,
  or,
  sql,
  sum,
} from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { fetchStorageFileBytes } from "next-vibe/agent/chat/storage/url-utils";
import { resolveMediaSource } from "next-vibe/agent/media/shared/media-generation";
import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import {
  type CountryLanguage,
  defaultLocale,
} from "next-vibe/core/i18n/core/config";
import { publicLink } from "next-vibe/core/i18n/core/public-link";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { Platform } from "next-vibe/platforms/platforms";

import { configScopedTranslation } from "@/env/i18n";

import {
  allowedHandle,
  isXConfigured,
  markRead,
  openSession,
  readAccount,
  startSignIn,
  type XSession,
} from "./account";
import {
  createPost,
  deletePost,
  readTimeline,
  uploadImage,
  type XFailure,
  type XTimeline,
} from "./client";
import type { XConnectResponse } from "./connect/definition";
import { xPostUrl } from "./constants";
import { xCharges, xMentions, type XPost, xPosts } from "./db";
import { XPostState, XReplyFilter } from "./enum";
import type { XMessage, XPostView, XReplyView, XStatus } from "./fields";
import { scopedTranslation, type XT } from "./i18n";
import type { XPostRequest, XPostResponse } from "./post/definition";
import type { XDeleteResponse } from "./posts/[postId]/definition";
import type { XPostsRequest, XPostsResponse } from "./posts/definition";
import type { XRefreshRequest, XRefreshResponse } from "./refresh/definition";
import type { XReplyDoneResponse } from "./replies/[replyId]/definition";
import type { XRepliesRequest, XRepliesResponse } from "./replies/definition";
import {
  composePost,
  countCharacters,
  isOptOut,
  postFingerprint,
  postPrice,
  X_IMAGE_BYTES,
  X_IMAGE_TYPES,
  X_MAX_LENGTH,
  X_PRICE,
} from "./text";

/** A link to one of our pages goes out without a locale, others as typed. */
function ownPageLink(link: string | null | undefined): string | null {
  return link
    ? publicLink(link, {
        origin: configScopedTranslation.scopedT(defaultLocale).t("websiteUrl"),
      })
    : null;
}

export class XRepository {
  private static readonly PAGE_SIZE = 20;
  /** Newest own posts whose numbers a refresh reads. */
  private static readonly POSTS_READ = 20;
  private static readonly MENTIONS_READ = 50;
  private static readonly MENTION_PAGES = 4;
  /** An unanswered request is judged only after X had time to show the post. */
  private static readonly SETTLE_MS = 2 * 60_000;

  // ------------------------------------------------------------ shared

  private static crashed(
    action: string,
    error: Parameters<typeof parseError>[0],
    logger: EndpointLogger,
    t: XT,
  ): ReturnType<typeof fail> {
    logger.error(`X ${action} failed`, parseError(error));
    return fail({
      message: t("errors.server.title"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }

  private static refusal(message: ReturnType<XT>): ReturnType<typeof fail> {
    return fail({
      message,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
      expected: true,
    });
  }

  /** Says in plain words why X did not do it. */
  private static explain(failure: XFailure, t: XT): ReturnType<XT> {
    return failure.kind === "refused"
      ? t("failure.refused", { reason: failure.detail })
      : t(`failure.${failure.kind}`);
  }

  private static xFailed(
    action: string,
    failure: XFailure,
    logger: EndpointLogger,
    t: XT,
  ): ReturnType<typeof fail> {
    // No account connected is a missing setup step the caller is told, not a
    // failure. A login X revoked carries its reason and stays an error.
    if (failure.kind === "signedOut" && !failure.detail) {
      return XRepository.refusal(XRepository.explain(failure, t));
    }
    logger.error(`X ${action}: ${failure.kind}`, { detail: failure.detail });
    return fail({
      message: XRepository.explain(failure, t),
      errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
    });
  }

  private static async charge(kind: string, microUsd: number): Promise<void> {
    if (microUsd > 0) {
      await db.insert(xCharges).values({ kind, microUsd });
    }
  }

  private static async status(
    list: "postsReadAt" | "repliesReadAt",
  ): Promise<XStatus> {
    const now = new Date();
    const month = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth()));
    const [account, [spent]] = await Promise.all([
      readAccount(),
      db
        .select({ total: sum(xCharges.microUsd) })
        .from(xCharges)
        .where(gte(xCharges.createdAt, month)),
    ]);
    const configured = isXConfigured();
    return {
      configured,
      connected:
        configured &&
        Boolean(account?.tokensEncrypted) &&
        account?.handle?.toLowerCase() === allowedHandle()?.toLowerCase(),
      handle: allowedHandle(),
      monthUsd: Number(spent?.total ?? 0) / 1_000_000,
      readAt: account?.[list] ?? null,
    };
  }

  private static view(post: XPost, replyToHandle: string | null): XPostView {
    return {
      id: post.id,
      state: post.state,
      text: post.text,
      link: post.link,
      image: post.image,
      replyToId: post.replyToId,
      replyToHandle,
      url: post.xId ? xPostUrl(post.xId) : null,
      failure: post.failure,
      views: post.views,
      likes: post.likes,
      replies: post.replies,
      reposts: post.reposts,
      sentAt: post.sentAt,
      createdAt: post.createdAt,
    };
  }

  // ----------------------------------------------------------- connect

  static async connect(
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XConnectResponse>> {
    try {
      const url = await startSignIn();
      const handle = allowedHandle();
      return url && handle
        ? success({ url, handle })
        : XRepository.refusal(t("connect.notSetUp"));
    } catch (error) {
      return XRepository.crashed("connect", error, logger, t);
    }
  }

  // -------------------------------------------------------------- post

  /**
   * Saves the post and, with `send`, puts it on X. The key makes it unique:
   * the same text, or a second answer to the same person, finds the first one
   * instead of going out again.
   */
  static async post(
    data: XPostRequest,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    context: {
      platform: Platform;
      toolExecutionContext: ToolExecutionContext;
    },
  ): Promise<ResponseType<XPostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      let { image } = data;
      if (image?.startsWith("data:")) {
        const kept = await XRepository.keepImage(
          image,
          user,
          logger,
          locale,
          context,
        );
        if (!kept) {
          return XRepository.refusal(t("post.imageUnusable"));
        }
        image = kept;
      }
      const saved = await XRepository.save({ ...data, image }, t);
      if (!saved.success) {
        return saved;
      }
      const { post, handle } = saved.data;
      const alreadySent = post.state === XPostState.SENT;
      if (post.state === XPostState.SENDING) {
        return XRepository.refusal(t("post.unclear"));
      }
      const composed = composePost(post.text, post.link);
      const facts = {
        characters: countCharacters(composed),
        priceUsd: postPrice(composed, post.replyToId !== null) / 1_000_000,
      };
      if (alreadySent || !data.send) {
        return success({
          post: XRepository.view(post, handle),
          alreadySent,
          ...facts,
        });
      }
      const sent = await XRepository.send(
        post,
        composed,
        user,
        logger,
        locale,
        t,
      );
      return sent.success
        ? success({
            post: XRepository.view(sent.data, handle),
            alreadySent: false,
            ...facts,
          })
        : sent;
    } catch (error) {
      return XRepository.crashed("post", error, logger, t);
    }
  }

  private static async save(
    data: XPostRequest,
    t: XT,
  ): Promise<ResponseType<{ post: XPost; handle: string | null }>> {
    const [draft] = data.draftId
      ? await db.select().from(xPosts).where(eq(xPosts.id, data.draftId))
      : [];
    if (data.draftId && !draft) {
      return XRepository.refusal(t("errors.notFound.title"));
    }
    const replyToId = draft?.replyToId ?? data.replyToId ?? null;
    const [mention] = replyToId
      ? await db.select().from(xMentions).where(eq(xMentions.id, replyToId))
      : [];
    if (replyToId && !mention) {
      return XRepository.refusal(t("post.onlyToWriters"));
    }
    if (mention) {
      const [stopped] = await db
        .select({ id: xMentions.id })
        .from(xMentions)
        .where(and(eq(xMentions.authorId, mention.authorId), xMentions.optOut))
        .limit(1);
      if (stopped) {
        return XRepository.refusal(
          t("post.optedOut", { handle: mention.authorHandle }),
        );
      }
    }
    const values = {
      text: (data.text ?? draft?.text ?? "").trim(),
      link: ownPageLink(data.link ?? draft?.link),
      image: (data.image ?? draft?.image) || null,
    };
    const composed = composePost(values.text, values.link);
    if (!values.text) {
      return XRepository.refusal(t("post.empty"));
    }
    const characters = countCharacters(composed);
    if (characters > X_MAX_LENGTH) {
      return XRepository.refusal(
        t("post.tooLong", {
          characters: String(characters),
          limit: String(X_MAX_LENGTH),
        }),
      );
    }
    const handle = mention?.authorHandle ?? null;
    const key =
      draft?.key ??
      data.key ??
      (replyToId
        ? `reply:${replyToId}`
        : `post:${createHash("sha256")
            .update(JSON.stringify([composed, values.image]))
            .digest("hex")}`);
    const [saved] = await db
      .insert(xPosts)
      .values({
        key,
        ...values,
        replyToId,
        conversationId: mention?.conversationId ?? null,
      })
      .onConflictDoUpdate({
        target: xPosts.key,
        set: values,
        setWhere: inArray(xPosts.state, [XPostState.DRAFT, XPostState.FAILED]),
      })
      .returning();
    if (saved) {
      return success({ post: saved, handle });
    }
    const [existing] = await db
      .select()
      .from(xPosts)
      .where(eq(xPosts.key, key));
    return existing
      ? success({ post: existing, handle })
      : XRepository.refusal(t("errors.notFound.title"));
  }

  private static async send(
    post: XPost,
    composed: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    t: XT,
  ): Promise<ResponseType<XPost>> {
    const session = await openSession();
    if ("kind" in session) {
      return XRepository.xFailed("post", session, logger, t);
    }
    let mediaId: string | null = null;
    if (post.image) {
      const image = await XRepository.loadImage(
        post.image,
        user,
        logger,
        locale,
      );
      if (!image) {
        return XRepository.refusal(t("post.imageUnusable"));
      }
      const uploaded = await uploadImage(session.token, image);
      if (!uploaded.ok) {
        return XRepository.xFailed("image", uploaded.failure, logger, t);
      }
      mediaId = uploaded.data.id;
    }
    // Only one request gets the post, and only with the text it has read.
    const [claimed] = await db
      .update(xPosts)
      .set({
        state: XPostState.SENDING,
        attemptedAt: new Date(),
        failure: null,
      })
      .where(
        and(
          eq(xPosts.id, post.id),
          eq(xPosts.text, post.text),
          inArray(xPosts.state, [XPostState.DRAFT, XPostState.FAILED]),
        ),
      )
      .returning({ id: xPosts.id });
    if (!claimed) {
      return XRepository.refusal(t("post.unclear"));
    }
    const sent = await createPost(session.token, {
      key: post.id,
      text: composed,
      replyToId: post.replyToId,
      mediaId,
    });
    if (!sent.ok) {
      if (sent.failure.kind !== "unclear") {
        await db
          .update(xPosts)
          .set({
            state: XPostState.FAILED,
            failure: XRepository.explain(sent.failure, t),
          })
          .where(eq(xPosts.id, post.id));
      }
      return XRepository.xFailed("post", sent.failure, logger, t);
    }
    const [done] = await db
      .update(xPosts)
      .set({
        state: XPostState.SENT,
        xId: sent.data.id,
        conversationId: post.conversationId ?? sent.data.id,
        sentAt: new Date(),
      })
      .where(eq(xPosts.id, post.id))
      .returning();
    await XRepository.charge(
      "post",
      postPrice(composed, post.replyToId !== null),
    );
    logger.info("X post sent", { id: post.id, xId: sent.data.id });
    return done
      ? success(done)
      : XRepository.refusal(t("errors.notFound.title"));
  }

  /**
   * A picture chosen on the form becomes a Cortex file, so the post holds its
   * path. The name is its content: the same picture is one file.
   */
  private static async keepImage(
    dataUri: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
    context: {
      platform: Platform;
      toolExecutionContext: ToolExecutionContext;
    },
  ): Promise<string | null> {
    const image = await XRepository.loadImage(dataUri, user, logger, locale);
    if (!image || user.isPublic) {
      return null;
    }
    const { saveWorkspaceFile } =
      await import("next-vibe/agent/cortex/_shared/workspace-files");
    const name = createHash("sha256").update(image.bytes).digest("hex");
    const saved = await saveWorkspaceFile({
      ...context,
      user,
      locale,
      path: `/documents/x/${name.slice(0, 16)}.${X_IMAGE_TYPES[image.mimeType]}`,
      bytes: image.bytes,
      mimeType: image.mimeType,
      savedFrom: "x-post",
      logger,
    });
    return saved.success ? saved.data.path : null;
  }

  private static async loadImage(
    reference: string,
    user: JwtPayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<{
    bytes: Uint8Array<ArrayBuffer>;
    mimeType: keyof typeof X_IMAGE_TYPES;
  } | null> {
    const source = await resolveMediaSource(reference, user, logger, locale, {
      caller: "x-post",
    });
    const bytes =
      source?.kind === "remote"
        ? await fetchStorageFileBytes(source.url)
        : source?.kind === "inline"
          ? Buffer.from(source.data, "base64")
          : source?.data;
    if (!bytes || bytes.length > X_IMAGE_BYTES) {
      return null;
    }
    const mimeType =
      bytes[0] === 0xff && bytes[1] === 0xd8
        ? "image/jpeg"
        : bytes.subarray(1, 4).toString("latin1") === "PNG"
          ? "image/png"
          : bytes.subarray(8, 12).toString("latin1") === "WEBP"
            ? "image/webp"
            : null;
    return mimeType ? { bytes: Uint8Array.from(bytes), mimeType } : null;
  }

  // ------------------------------------------------------------- posts

  static async posts(
    data: XPostsRequest,
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XPostsResponse>> {
    try {
      const term = data.search?.replaceAll(/[\\%_]/gu, "\\$&");
      const visible = and(
        ne(xPosts.state, XPostState.DELETED),
        term
          ? or(
              ilike(xPosts.text, `%${term}%`),
              sql`${xPosts.id}::text = ${data.search}`,
            )
          : undefined,
      );
      const [total] = await db
        .select({ posts: count() })
        .from(xPosts)
        .where(visible);
      const pageCount = Math.max(
        1,
        Math.ceil((total?.posts ?? 0) / XRepository.PAGE_SIZE),
      );
      const currentPage = Math.min(data.page, pageCount);
      const rows = await db
        .select({ post: xPosts, handle: xMentions.authorHandle })
        .from(xPosts)
        .leftJoin(xMentions, eq(xMentions.id, xPosts.replyToId))
        .where(visible)
        .orderBy(
          desc(sql`coalesce(${xPosts.sentAt}, ${xPosts.createdAt})`),
          desc(xPosts.id),
        )
        .limit(XRepository.PAGE_SIZE)
        .offset((currentPage - 1) * XRepository.PAGE_SIZE);
      return success({
        posts: rows.map(({ post, handle }) => XRepository.view(post, handle)),
        status: await XRepository.status("postsReadAt"),
        currentPage,
        pageCount,
      });
    } catch (error) {
      return XRepository.crashed("posts", error, logger, t);
    }
  }

  /** The only place that reads from X, because X bills every read. */
  static async refresh(
    data: XRefreshRequest,
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XRefreshResponse>> {
    try {
      const session = await openSession();
      if ("kind" in session) {
        return XRepository.xFailed("refresh", session, logger, t);
      }
      const posts = data.posts
        ? await XRepository.refreshPosts(session, t)
        : { read: 0, microUsd: 0 };
      if ("kind" in posts) {
        return XRepository.xFailed("posts", posts, logger, t);
      }
      const replies = data.replies
        ? await XRepository.refreshMentions(session, logger)
        : { read: 0, microUsd: 0 };
      if ("kind" in replies) {
        return XRepository.xFailed("replies", replies, logger, t);
      }
      return success({
        postsRead: posts.read,
        newReplies: replies.read,
        costUsd: (posts.microUsd + replies.microUsd) / 1_000_000,
      });
    } catch (error) {
      return XRepository.crashed("refresh", error, logger, t);
    }
  }

  /** Reads the newest own posts: their numbers, and whether unclear ones arrived. */
  private static async refreshPosts(
    session: XSession,
    t: XT,
  ): Promise<XFailure | { read: number; microUsd: number }> {
    const timeline = await readTimeline(session.token, session.userId, "own", {
      limit: XRepository.POSTS_READ,
    });
    if (!timeline.ok) {
      return timeline.failure;
    }
    const found = timeline.data.data;
    const microUsd = found.length * X_PRICE.postRead;
    await XRepository.charge("postRead", microUsd);
    const known = found.length
      ? await db
          .select({ xId: xPosts.xId })
          .from(xPosts)
          .where(
            inArray(
              xPosts.xId,
              found.map(({ id }) => id),
            ),
          )
      : [];
    const knownIds = new Set(known.map(({ xId }) => xId));
    const unclear = await db
      .select()
      .from(xPosts)
      .where(
        and(
          eq(xPosts.state, XPostState.SENDING),
          lt(xPosts.attemptedAt, new Date(Date.now() - XRepository.SETTLE_MS)),
        ),
      );
    for (const post of unclear) {
      const arrived = found.find(
        (candidate) =>
          !knownIds.has(candidate.id) &&
          postFingerprint(candidate.text) === postFingerprint(post.text),
      );
      const oldest = found.at(-1);
      const covered =
        found.length < XRepository.POSTS_READ ||
        (oldest !== undefined &&
          post.attemptedAt !== null &&
          oldest.created_at < post.attemptedAt);
      if (arrived) {
        knownIds.add(arrived.id);
        await db
          .update(xPosts)
          .set({
            state: XPostState.SENT,
            xId: arrived.id,
            conversationId: arrived.conversation_id ?? arrived.id,
            sentAt: arrived.created_at,
          })
          .where(eq(xPosts.id, post.id));
        const composed = composePost(post.text, post.link);
        await XRepository.charge(
          "post",
          postPrice(composed, post.replyToId !== null),
        );
      } else if (covered) {
        await db
          .update(xPosts)
          .set({
            state: XPostState.FAILED,
            failure: t("failure.notArrived"),
          })
          .where(eq(xPosts.id, post.id));
      }
    }
    for (const post of found) {
      if (post.text.startsWith("RT @")) {
        continue;
      }
      const numbers = {
        views: post.public_metrics?.impression_count ?? null,
        likes: post.public_metrics?.like_count ?? null,
        replies: post.public_metrics?.reply_count ?? null,
        reposts: post.public_metrics?.repost_count ?? null,
      };
      await db
        .insert(xPosts)
        .values({
          key: `x:${post.id}`,
          text: post.text,
          state: XPostState.SENT,
          xId: post.id,
          conversationId: post.conversation_id ?? post.id,
          sentAt: post.created_at,
          ...numbers,
        })
        .onConflictDoUpdate({ target: xPosts.xId, set: numbers });
    }
    await markRead("postsReadAt");
    return { read: found.length, microUsd };
  }

  // ------------------------------------------------------------ delete

  /** Deletes a post on X, or throws a draft away. Its key becomes free again. */
  static async remove(
    id: string,
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XDeleteResponse>> {
    try {
      const [post] = await db.select().from(xPosts).where(eq(xPosts.id, id));
      if (!post || post.state === XPostState.DELETED) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
          expected: true,
        });
      }
      if (post.state === XPostState.SENDING) {
        return XRepository.refusal(t("post.unclear"));
      }
      if (post.xId) {
        const session = await openSession();
        if ("kind" in session) {
          return XRepository.xFailed("delete", session, logger, t);
        }
        const deleted = await deletePost(session.token, post.xId);
        if (!deleted.ok) {
          return XRepository.xFailed("delete", deleted.failure, logger, t);
        }
        await XRepository.charge("delete", X_PRICE.delete);
      }
      await db
        .update(xPosts)
        .set({
          state: XPostState.DELETED,
          key: sql`${xPosts.key} || ':deleted:' || ${xPosts.id}`,
        })
        .where(and(eq(xPosts.id, id), eq(xPosts.state, post.state)));
      return success({ deletedId: id, wasPublic: post.xId !== null });
    } catch (error) {
      return XRepository.crashed("delete", error, logger, t);
    }
  }

  // ----------------------------------------------------------- replies

  static async replies(
    data: XRepliesRequest,
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XRepliesResponse>> {
    try {
      const answer = db
        .select({ id: xPosts.id })
        .from(xPosts)
        .where(
          and(
            eq(xPosts.replyToId, xMentions.id),
            eq(xPosts.state, XPostState.SENT),
          ),
        );
      const sameAuthor = alias(xMentions, "same_author");
      const stopped = db
        .select({ id: sameAuthor.id })
        .from(sameAuthor)
        .where(
          and(eq(sameAuthor.authorId, xMentions.authorId), sameAuthor.optOut),
        );
      const where =
        data.show === XReplyFilter.ALL
          ? undefined
          : data.show === XReplyFilter.ANSWERED
            ? or(exists(answer), isNotNull(xMentions.doneAt))
            : and(
                notExists(answer),
                isNull(xMentions.doneAt),
                notExists(stopped),
              );
      const [total] = await db
        .select({ mentions: count() })
        .from(xMentions)
        .where(where);
      const pageCount = Math.max(
        1,
        Math.ceil((total?.mentions ?? 0) / XRepository.PAGE_SIZE),
      );
      const currentPage = Math.min(data.page, pageCount);
      const rows = await db
        .select({
          mention: xMentions,
          answered: sql<boolean>`${exists(answer)}`,
          optedOut: sql<boolean>`${exists(stopped)}`,
        })
        .from(xMentions)
        .where(where)
        .orderBy(desc(xMentions.writtenAt), desc(xMentions.id))
        .limit(XRepository.PAGE_SIZE)
        .offset((currentPage - 1) * XRepository.PAGE_SIZE);
      const conversations = await XRepository.conversations([
        ...new Set(rows.map(({ mention }) => mention.conversationId)),
      ]);
      const drafts = rows.length
        ? await db
            .select()
            .from(xPosts)
            .where(
              and(
                inArray(
                  xPosts.replyToId,
                  rows.map(({ mention }) => mention.id),
                ),
                inArray(xPosts.state, [XPostState.DRAFT, XPostState.FAILED]),
              ),
            )
        : [];
      return success({
        items: rows.map(({ mention, answered, optedOut }): XReplyView => {
          const draft = drafts.find(
            ({ replyToId }) => replyToId === mention.id,
          );
          return {
            id: mention.id,
            handle: mention.authorHandle,
            name: mention.authorName,
            text: mention.text,
            language: mention.language,
            writtenAt: mention.writtenAt,
            url: xPostUrl(mention.id),
            answered,
            done: mention.doneAt !== null,
            optOut: optedOut,
            conversation: (
              conversations.get(mention.conversationId) ?? []
            ).flatMap(({ authorId, ...message }) =>
              authorId === null || authorId === mention.authorId
                ? [message]
                : [],
            ),
            draft: draft ? { id: draft.id, text: draft.text } : null,
          };
        }),
        status: await XRepository.status("repliesReadAt"),
        total: total?.mentions ?? 0,
        currentPage,
        pageCount,
      });
    } catch (error) {
      return XRepository.crashed("replies", error, logger, t);
    }
  }

  /**
   * Under one post many people talk to us at once. `authorId` says whose talk
   * a message belongs to; null is the post itself, which all of them share.
   */
  private static async conversations(
    ids: string[],
  ): Promise<Map<string, XMessage[]>> {
    const result = new Map<string, XMessage[]>();
    if (ids.length === 0) {
      return result;
    }
    const [theirs, ours] = await Promise.all([
      db
        .select()
        .from(xMentions)
        .where(inArray(xMentions.conversationId, ids))
        .orderBy(asc(xMentions.writtenAt)),
      db
        .select({ post: xPosts, authorId: xMentions.authorId })
        .from(xPosts)
        .leftJoin(xMentions, eq(xMentions.id, xPosts.replyToId))
        .where(
          and(
            inArray(xPosts.conversationId, ids),
            eq(xPosts.state, XPostState.SENT),
          ),
        ),
    ]);
    const add = (conversationId: string | null, message: XMessage): void => {
      if (conversationId) {
        const list = result.get(conversationId) ?? [];
        list.push(message);
        result.set(conversationId, list);
      }
    };
    for (const mention of theirs) {
      add(mention.conversationId, {
        id: mention.id,
        authorId: mention.authorId,
        handle: mention.authorHandle,
        ours: false,
        text: mention.text,
        at: mention.writtenAt,
      });
    }
    for (const { post, authorId } of ours) {
      add(post.conversationId, {
        id: post.xId ?? post.id,
        authorId,
        handle: allowedHandle() ?? "",
        ours: true,
        text: composePost(post.text, post.link),
        at: post.sentAt ?? post.createdAt,
      });
    }
    for (const list of result.values()) {
      list.sort((a, b) => a.at.getTime() - b.at.getTime());
    }
    return result;
  }

  /** Fetches only what was written since the last time. */
  private static async refreshMentions(
    session: XSession,
    logger: EndpointLogger,
  ): Promise<XFailure | { read: number; microUsd: number }> {
    const [newest] = await db
      .select({ id: xMentions.id })
      .from(xMentions)
      .orderBy(desc(sql`${xMentions.id}::numeric`))
      .limit(1);
    const pages: XTimeline[] = [];
    let pageToken: string | undefined;
    let microUsd = 0;
    do {
      const page = await readTimeline(
        session.token,
        session.userId,
        "mentions",
        {
          limit: XRepository.MENTIONS_READ,
          sinceId: newest?.id,
          pageToken,
        },
      );
      if (!page.ok) {
        return page.failure;
      }
      pages.push(page.data);
      const authors = page.data.includes?.users.length ?? 0;
      const price =
        page.data.data.length * X_PRICE.postRead + authors * X_PRICE.userRead;
      await XRepository.charge("replyRead", price);
      microUsd += price;
      pageToken = page.data.meta?.next_token;
    } while (pageToken && pages.length < XRepository.MENTION_PAGES);
    if (pageToken) {
      logger.warn("X: more new replies than one refresh reads, oldest skipped");
    }
    const values = pages.flatMap((page) =>
      XRepository.mentionRows(page, session),
    );
    if (values.length > 0) {
      // In one statement: a half saved batch would hide the older ones.
      await db.insert(xMentions).values(values).onConflictDoNothing();
    }
    await markRead("repliesReadAt");
    return { read: values.length, microUsd };
  }

  private static mentionRows(
    page: XTimeline,
    session: XSession,
  ): (typeof xMentions.$inferInsert)[] {
    const authors = new Map(
      page.includes?.users.map((author) => [author.id, author]),
    );
    return page.data.flatMap((post) => {
      const author = authors.get(post.author_id ?? "");
      return !author || author.id === session.userId
        ? []
        : [
            {
              id: post.id,
              conversationId: post.conversation_id ?? post.id,
              authorId: author.id,
              authorHandle: author.username,
              authorName: author.name,
              text: post.text,
              language: post.lang ?? null,
              writtenAt: post.created_at,
              optOut: isOptOut(post.text),
            },
          ];
    });
  }

  /** Closes a message that needs no answer, or opens it again. */
  static async markDone(
    id: string,
    done: boolean,
    logger: EndpointLogger,
    t: XT,
  ): Promise<ResponseType<XReplyDoneResponse>> {
    try {
      const [saved] = await db
        .update(xMentions)
        .set({ doneAt: done ? new Date() : null })
        .where(eq(xMentions.id, id))
        .returning({ id: xMentions.id });
      return saved
        ? success({ savedId: saved.id, isDone: done })
        : fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
            expected: true,
          });
    } catch (error) {
      return XRepository.crashed("reply", error, logger, t);
    }
  }
}

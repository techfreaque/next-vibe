import "server-only";

import {
  and,
  asc,
  desc,
  eq,
  exists,
  isNotNull,
  isNull,
  ne,
  notExists,
  or,
  sql,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import type { z } from "zod";

import {
  type ChatFolder,
  chatFolders,
  chatMessages,
  chatThreads,
} from "../../../../../db";
import { ChatMessageRole } from "../../../../../enum";
import {
  canManageFolder,
  canViewFolder,
} from "../../../../../permissions/permissions";
import { supportsFolderProjects } from "../project-roots";
import {
  projectCanonEntries,
  projectCanonEvents,
  projectStoryCloseouts,
} from "./db";
import { StoryDetail, StoryRetention } from "./enum";
import { scopedTranslation } from "./i18n";
import {
  type CanonChange,
  canonKey,
  type eventSchema,
  type listFields,
  type reviewRequestSchema,
  reviewSchema,
  storyProposalSchema,
  type storySchema,
} from "./model";

type Tx = Parameters<Parameters<typeof db.transaction>[0]>[0];
type Story = z.infer<typeof storySchema>;
type Event = z.infer<typeof eventSchema>;
type List = { [K in keyof typeof listFields]: z.infer<(typeof listFields)[K]> };
type Review = z.infer<typeof reviewRequestSchema>;
type ReviewResult = { story: Story | null; event: Event | null };
type StoryRow = typeof projectStoryCloseouts.$inferSelect;
type EventRow = typeof projectCanonEvents.$inferSelect;
type CanonRow = typeof projectCanonEntries.$inferSelect;

const PAGE_SIZE = 20;

interface Context {
  user: JwtPayloadType;
  logger: EndpointLogger;
  locale: CountryLanguage;
  folderId: string;
}

function formatStory(row: StoryRow): Story {
  return {
    id: row.id,
    threadId: row.threadId,
    messageId: row.messageId,
    title: row.title,
    createdAt: row.createdAt.toISOString(),
    detailed: row.detailed,
    keepSummary: row.keepSummary,
    summary: row.summary,
    proposal: row.proposal,
    reviewedAt: row.reviewedAt?.toISOString() ?? null,
    accepted: row.accepted,
  };
}

function formatEvent(row: EventRow, canUndo: boolean): Event {
  return {
    sequence: row.sequence,
    storyId: row.storyId,
    undoOf: row.undoOf,
    at: row.at.toISOString(),
    changes: row.changes,
    canUndo,
  };
}

function problem(
  context: Context,
  key: "missing" | "source" | "denied" | "invalid" | "conflict" | "failed",
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(context.locale);
  const types = {
    missing: ErrorResponseTypes.NOT_FOUND,
    source: ErrorResponseTypes.NOT_FOUND,
    denied: ErrorResponseTypes.FORBIDDEN,
    invalid: ErrorResponseTypes.VALIDATION_ERROR,
    conflict: ErrorResponseTypes.CONFLICT,
    failed: ErrorResponseTypes.INTERNAL_ERROR,
  };
  return fail({ message: t(`errors.${key}`), errorType: types[key] });
}

async function currentEntries(
  tx: Tx,
  folderId: string,
  changes: readonly Pick<CanonChange, "kind" | "key">[],
): Promise<Map<string, CanonRow>> {
  if (changes.length === 0) {
    return new Map();
  }
  const rows = await tx
    .select()
    .from(projectCanonEntries)
    .where(
      and(
        eq(projectCanonEntries.folderId, folderId),
        or(
          ...changes.map(({ kind, key }) =>
            and(
              eq(projectCanonEntries.kind, kind),
              eq(projectCanonEntries.key, key),
            ),
          ),
        ),
      ),
    );
  return new Map(rows.map((row) => [canonKey(row), row]));
}

async function addEvent(
  tx: Tx,
  folderId: string,
  storyId: string,
  changes: CanonChange[],
  undoOf: number | null,
): Promise<EventRow | undefined> {
  const [event] = await tx
    .insert(projectCanonEvents)
    .values({ folderId, storyId, changes, undoOf })
    .returning();
  if (!event) {
    return undefined;
  }
  for (const change of changes) {
    const value = {
      folderId,
      kind: change.kind,
      key: change.key,
      value: change.after,
      revision: event.sequence,
    };
    await tx
      .insert(projectCanonEntries)
      .values(value)
      .onConflictDoUpdate({
        target: [
          projectCanonEntries.folderId,
          projectCanonEntries.kind,
          projectCanonEntries.key,
        ],
        set: { value: value.value, revision: value.revision },
      });
  }
  return event;
}

export class StoryCanonRepository {
  private static async withProject<T>(
    context: Context,
    writing: boolean,
    run: (
      tx: Tx,
      folder: ChatFolder,
      canManage: boolean,
    ) => Promise<ResponseType<T>>,
  ): Promise<ResponseType<T>> {
    const { user, locale, logger, folderId } = context;
    try {
      const [authorizedFolder] = await db
        .select()
        .from(chatFolders)
        .where(eq(chatFolders.id, folderId));
      if (
        !authorizedFolder?.userId ||
        !supportsFolderProjects(authorizedFolder.rootFolderId) ||
        !(await canViewFolder(user, authorizedFolder, logger, locale))
      ) {
        return problem(context, "missing");
      }
      // Permission helpers can read on another connection. Resolve them before
      // taking the project lock so Atlas's single-connection transactions progress.
      const canManage = await canManageFolder(
        user,
        authorizedFolder,
        logger,
        locale,
      );
      if (writing && !canManage) {
        return problem(context, "denied");
      }
      return await db.transaction(
        async (tx) => {
          const query = tx
            .select()
            .from(chatFolders)
            .where(eq(chatFolders.id, folderId));
          // A project row serializes all its closeouts, reviews and reversals.
          const [folder] = writing
            ? await query.for("no key update")
            : await query;
          if (
            !folder ||
            folder.userId !== authorizedFolder.userId ||
            folder.parentId !== authorizedFolder.parentId ||
            folder.rootFolderId !== authorizedFolder.rootFolderId ||
            JSON.stringify(folder.rolesView) !==
              JSON.stringify(authorizedFolder.rolesView) ||
            JSON.stringify(folder.rolesManage) !==
              JSON.stringify(authorizedFolder.rolesManage)
          ) {
            return problem(context, "missing");
          }
          return await run(tx, folder, canManage);
        },
        writing
          ? undefined
          : { isolationLevel: "repeatable read", accessMode: "read only" },
      );
    } catch (error) {
      logger.error("Project story canon operation failed", parseError(error), {
        folderId,
      });
      return problem(context, "failed");
    }
  }

  static list(context: Context, page: number): Promise<ResponseType<List>> {
    const { folderId, user } = context;
    const offset = (page - 1) * PAGE_SIZE;
    return StoryCanonRepository.withProject(
      context,
      false,
      async (tx, folder, canManage) => {
        const stories = await tx
          .select()
          .from(projectStoryCloseouts)
          .where(
            and(
              eq(projectStoryCloseouts.folderId, folderId),
              canManage
                ? undefined
                : isNotNull(projectStoryCloseouts.reviewedAt),
            ),
          )
          .orderBy(
            desc(projectStoryCloseouts.createdAt),
            desc(projectStoryCloseouts.id),
          )
          .limit(PAGE_SIZE + 1)
          .offset(offset);
        const events = await tx
          .select()
          .from(projectCanonEvents)
          .where(eq(projectCanonEvents.folderId, folderId))
          .orderBy(desc(projectCanonEvents.sequence))
          .limit(PAGE_SIZE + 1)
          .offset(offset);
        const entries = await tx
          .select()
          .from(projectCanonEntries)
          .where(
            and(
              eq(projectCanonEntries.folderId, folderId),
              isNotNull(projectCanonEntries.value),
            ),
          )
          .orderBy(asc(projectCanonEntries.kind), asc(projectCanonEntries.key))
          .limit(PAGE_SIZE + 1)
          .offset(offset);
        const sources =
          canManage && user.id
            ? await tx
                .select({ id: chatThreads.id, title: chatThreads.title })
                .from(chatThreads)
                .where(
                  and(
                    eq(chatThreads.folderId, folderId),
                    eq(chatThreads.rootFolderId, folder.rootFolderId),
                    eq(chatThreads.userId, user.id),
                    notExists(
                      tx
                        .select({ id: projectStoryCloseouts.id })
                        .from(projectStoryCloseouts)
                        .where(
                          and(
                            eq(projectStoryCloseouts.folderId, folderId),
                            eq(projectStoryCloseouts.threadId, chatThreads.id),
                          ),
                        ),
                    ),
                    exists(
                      tx
                        .select({ id: chatMessages.id })
                        .from(chatMessages)
                        .where(
                          and(
                            eq(chatMessages.threadId, chatThreads.id),
                            eq(chatMessages.role, ChatMessageRole.ASSISTANT),
                            isNotNull(chatMessages.content),
                            ne(chatMessages.content, ""),
                            sql`not coalesce(${chatMessages.metadata} @> '{"isCompacting":true}'::jsonb, false)`,
                          ),
                        ),
                    ),
                  ),
                )
                .orderBy(desc(chatThreads.updatedAt), desc(chatThreads.id))
                .limit(PAGE_SIZE + 1)
                .offset(offset)
            : [];
        const versions = await currentEntries(
          tx,
          folderId,
          events.slice(0, PAGE_SIZE).flatMap((event) => event.changes),
        );
        return success({
          canManage,
          rootFolderId: folder.rootFolderId,
          sources: sources.slice(0, PAGE_SIZE),
          stories: stories.slice(0, PAGE_SIZE).map(formatStory),
          events: events
            .slice(0, PAGE_SIZE)
            .map((event) =>
              formatEvent(
                event,
                canManage &&
                  event.undoOf === null &&
                  event.changes.every(
                    (change) =>
                      versions.get(canonKey(change))?.revision ===
                      event.sequence,
                  ),
              ),
            ),
          entries: entries
            .slice(0, PAGE_SIZE)
            .flatMap(({ kind, key, value }) =>
              value === null ? [] : [{ kind, key, after: value }],
            ),
          nextPage: [stories, events, entries, sources].some(
            (rows) => rows.length > PAGE_SIZE,
          )
            ? page + 1
            : null,
        });
      },
    );
  }

  static propose(
    context: Context,
    input: z.input<typeof storyProposalSchema>,
  ): Promise<ResponseType<{ story: Story }>> {
    const parsed = storyProposalSchema.safeParse(input);
    if (!parsed.success) {
      return Promise.resolve(problem(context, "invalid"));
    }
    const { folderId, user } = context;
    const { threadId, messageId, summary, detail, retention, changes } =
      parsed.data;
    return StoryCanonRepository.withProject(
      context,
      true,
      async (tx, folder) => {
        if (!user.id) {
          return problem(context, "denied");
        }
        const [thread] = await tx
          .select({ title: chatThreads.title })
          .from(chatThreads)
          .where(
            and(
              eq(chatThreads.id, threadId),
              eq(chatThreads.folderId, folderId),
              eq(chatThreads.rootFolderId, folder.rootFolderId),
              eq(chatThreads.userId, user.id),
            ),
          )
          .for("share");
        if (!thread) {
          return problem(context, "source");
        }
        const [existing] = await tx
          .select()
          .from(projectStoryCloseouts)
          .where(
            and(
              eq(projectStoryCloseouts.folderId, folderId),
              eq(projectStoryCloseouts.threadId, threadId),
            ),
          );
        if (existing) {
          return success({ story: formatStory(existing) });
        }

        const [source] = await tx
          .select({ id: chatMessages.id })
          .from(chatMessages)
          .where(
            and(
              eq(chatMessages.threadId, threadId),
              eq(chatMessages.role, ChatMessageRole.ASSISTANT),
              isNotNull(chatMessages.content),
              ne(chatMessages.content, ""),
              sql`not coalesce(${chatMessages.metadata} @> '{"isCompacting":true}'::jsonb, false)`,
              messageId ? eq(chatMessages.id, messageId) : undefined,
            ),
          )
          .orderBy(desc(chatMessages.createdAt), desc(chatMessages.id))
          .limit(1)
          .for("key share");
        if (!source) {
          return problem(context, "source");
        }

        const current = await currentEntries(tx, folderId, changes);
        const proposal = changes.flatMap((change) => {
          const entry = current.get(canonKey(change));
          const before = entry?.value ?? null;
          return before === change.after
            ? []
            : [{ ...change, before, revision: entry?.revision ?? null }];
        });
        const [row] = await tx
          .insert(projectStoryCloseouts)
          .values({
            folderId,
            threadId,
            messageId: source.id,
            title: thread.title,
            summary,
            proposal,
            detailed: detail === StoryDetail.DETAILED,
            keepSummary: retention === StoryRetention.KEEP,
          })
          .returning();
        return row
          ? success({ story: formatStory(row) })
          : problem(context, "failed");
      },
    );
  }

  static review(
    context: Context,
    input: Review,
  ): Promise<ResponseType<ReviewResult>> {
    const parsed = reviewSchema.safeParse(input);
    if (!parsed.success) {
      return Promise.resolve(problem(context, "invalid"));
    }
    const decision = parsed.data;
    return StoryCanonRepository.withProject<ReviewResult>(
      context,
      true,
      async (tx) =>
        decision.action === "undo"
          ? StoryCanonRepository.undo(context, tx, decision.sequence)
          : StoryCanonRepository.apply(
              context,
              tx,
              decision.storyId,
              decision.accepted,
            ),
    );
  }

  private static async apply(
    context: Context,
    tx: Tx,
    storyId: string,
    indexes: number[],
  ): Promise<ResponseType<ReviewResult>> {
    const { folderId } = context;
    const [story] = await tx
      .select()
      .from(projectStoryCloseouts)
      .where(
        and(
          eq(projectStoryCloseouts.folderId, folderId),
          eq(projectStoryCloseouts.id, storyId),
        ),
      );
    if (!story) {
      return problem(context, "missing");
    }
    const accepted = [...new Set(indexes)].toSorted(
      (left, right) => left - right,
    );
    if (story.accepted) {
      return story.accepted.length === accepted.length &&
        story.accepted.every((index, i) => index === accepted[i])
        ? success({ story: formatStory(story), event: null })
        : problem(context, "conflict");
    }
    if (accepted.some((index) => index >= story.proposal.length)) {
      return problem(context, "invalid");
    }
    const changes = accepted.flatMap((index) => {
      const change = story.proposal[index];
      return change ? [change] : [];
    });
    const current = await currentEntries(tx, folderId, changes);
    if (
      changes.some(
        (change) =>
          (current.get(canonKey(change))?.revision ?? null) !== change.revision,
      )
    ) {
      return problem(context, "conflict");
    }
    const event =
      changes.length > 0
        ? await addEvent(tx, folderId, storyId, changes, null)
        : null;
    if (event === undefined) {
      return problem(context, "failed");
    }
    const [reviewed] = await tx
      .update(projectStoryCloseouts)
      .set({
        accepted,
        reviewedAt: new Date(),
        summary: story.keepSummary ? story.summary : null,
        proposal: story.keepSummary ? story.proposal : [],
      })
      .where(eq(projectStoryCloseouts.id, storyId))
      .returning();
    return reviewed
      ? success({
          story: formatStory(reviewed),
          event: event && formatEvent(event, true),
        })
      : problem(context, "failed");
  }

  private static async undo(
    context: Context,
    tx: Tx,
    sequence: number,
  ): Promise<ResponseType<ReviewResult>> {
    const { folderId } = context;
    const [original] = await tx
      .select()
      .from(projectCanonEvents)
      .where(
        and(
          eq(projectCanonEvents.folderId, folderId),
          eq(projectCanonEvents.sequence, sequence),
          isNull(projectCanonEvents.undoOf),
        ),
      );
    if (!original) {
      return problem(context, "missing");
    }
    const [alreadyUndone] = await tx
      .select()
      .from(projectCanonEvents)
      .where(
        and(
          eq(projectCanonEvents.folderId, folderId),
          eq(projectCanonEvents.undoOf, sequence),
        ),
      );
    if (alreadyUndone) {
      return success({ story: null, event: formatEvent(alreadyUndone, false) });
    }
    const current = await currentEntries(tx, folderId, original.changes);
    if (
      original.changes.some(
        (change) => current.get(canonKey(change))?.revision !== sequence,
      )
    ) {
      return problem(context, "conflict");
    }
    const undoChanges = original.changes.map((change) => ({
      ...change,
      before: change.after,
      after: change.before,
      revision: sequence,
    }));
    const undone = await addEvent(
      tx,
      folderId,
      original.storyId,
      undoChanges,
      sequence,
    );
    return undone
      ? success({ story: null, event: formatEvent(undone, false) })
      : problem(context, "failed");
  }
}

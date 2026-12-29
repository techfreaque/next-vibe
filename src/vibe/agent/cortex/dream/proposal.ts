import "server-only";

/**
 * What one piece of a nightly memory run wants to change. The model has no
 * file tools there: it answers with this, and all of it is applied in one
 * transaction with the note how far the run got, or nothing is.
 */
import { and, eq, inArray } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { findReplace } from "../_shared/edit-operations";
import { type CortexNode, cortexNodes } from "../db";
import { scopedTranslation } from "../i18n";
import { publishCortexListChange } from "../list/list-invalidation";
import { CortexRevisionOperation } from "../revisions/enum";
import {
  commitCortex,
  type CortexCaller,
  type CortexCurrentFile,
  type CortexNextFile,
  type CortexTransaction,
} from "../store/store";

/** Only the person's own notes: no skills, tasks, chats or machines. */
const ownFile = z
  .string()
  .regex(/^\/(?:memories|documents)\/(?:[^/]+\/)*[^/]+\.md$/)
  .refine((path) => !path.split("/").some((part) => /^\.+$/.test(part)));

export const dreamProposalSchema = z.object({
  changes: z.array(
    z.discriminatedUnion("kind", [
      z.object({
        kind: z.literal("write"),
        path: ownFile,
        content: z.string().min(1),
      }),
      z.object({
        kind: z.literal("edit"),
        path: ownFile,
        find: z.string().min(1),
        replace: z.string(),
      }),
      z.object({ kind: z.literal("move"), path: ownFile, to: ownFile }),
    ]),
  ),
  /** What the person reads in the morning. Empty when nothing changed. */
  summary: z.string(),
});

export type DreamProposal = z.infer<typeof dreamProposalSchema>;

/** The text of each file the model was shown, by path. */
export type SeenFiles = ReadonlyMap<string, string>;

type Change = DreamProposal["changes"][number];

/** A file a piece wrote or moved, as it is now. */
export interface PieceFile {
  id: string;
  path: string;
  content: string;
}

type PieceNode = Pick<CortexNode, "id" | "path" | "content">;

/** What lies at these paths now, files and folders. */
function liveNodes(
  tx: CortexTransaction,
  userId: string,
  paths: string[],
): Promise<PieceNode[]> {
  return tx
    .select({
      id: cortexNodes.id,
      path: cortexNodes.path,
      content: cortexNodes.content,
    })
    .from(cortexNodes)
    .where(
      and(
        eq(cortexNodes.userId, userId),
        eq(cortexNodes.isDeleted, false),
        inArray(cortexNodes.path, paths),
      ),
    );
}

/** The text after one change, null when the change does not fit it. */
export function textAfter(
  change: Exclude<Change, { kind: "move" }>,
  text: string | undefined,
): string | null {
  if (change.kind === "write") {
    return change.content;
  }
  const edited = findReplace(text ?? "", change.find, change.replace, false);
  return edited.kind === "edited" ? edited.content : null;
}

/** The file after one change, or why the change does not fit it any more. */
function changed(
  change: Exclude<Change, { kind: "move" }>,
  current: CortexCurrentFile | null,
  expected: string | undefined,
  conflict: ReturnType<typeof fail>,
): ResponseType<CortexNextFile> {
  // Somebody changed the file since the model read it, or the model never
  // read the file it wants to replace: the newer text stays.
  if ((current?.content ?? undefined) !== expected) {
    return conflict;
  }
  const content = textAfter(change, expected);
  return content === null ? conflict : success({ content });
}

/**
 * Apply a piece. `record` writes the receipt and how far the run got, in the
 * same transaction: a stop, a refusal or a failure in between leaves files and
 * progress as they were.
 */
export async function commitPiece({
  caller,
  proposal,
  seen,
  record,
  logger,
}: {
  caller: CortexCaller;
  proposal: DreamProposal;
  seen: SeenFiles;
  record: (tx: CortexTransaction, paths: string[]) => Promise<void>;
  logger: EndpointLogger;
}): Promise<ResponseType<{ files: PieceFile[] }>> {
  const { t } = scopedTranslation.scopedT(caller.locale);
  let refused: ResponseType<{ files: PieceFile[] }> | undefined;
  try {
    const stored = await db.transaction(async (tx) => {
      const applied = await commitCortex(
        caller,
        async (store): Promise<ResponseType<{ files: PieceFile[] }>> => {
          // A second change of one piece builds on the first.
          const texts = new Map(seen);
          const files = new Map<string, PieceFile>();
          for (const change of proposal.changes) {
            const { path } = change;
            const conflict = fail({
              message: t("dream.conflict", { path }),
              errorType: ErrorResponseTypes.CONFLICT,
              expected: true,
            });
            if (change.kind === "move") {
              const text = texts.get(path);
              const nodes = await liveNodes(tx, caller.userId, [
                path,
                change.to,
              ]);
              const [node] = nodes;
              if (
                nodes.length !== 1 ||
                node.path !== path ||
                node.content === null ||
                node.content !== text
              ) {
                return conflict;
              }
              const moved = await store.move(path, change.to);
              if (!moved.success) {
                return moved;
              }
              texts.delete(path);
              texts.set(change.to, node.content);
              files.delete(path);
              files.set(change.to, {
                id: node.id,
                path: change.to,
                content: node.content,
              });
              continue;
            }
            const put = await store.put(
              path,
              change.kind === "write"
                ? CortexRevisionOperation.WRITE
                : CortexRevisionOperation.EDIT,
              (current) => changed(change, current, texts.get(path), conflict),
            );
            if (!put.success) {
              return put;
            }
            texts.set(path, put.data.content);
            files.set(path, {
              id: put.data.id,
              path,
              content: put.data.content,
            });
          }
          return success({ files: [...files.values()] });
        },
        tx,
      );
      if (!applied.success) {
        refused = applied;
        return tx.rollback();
      }
      await record(
        tx,
        applied.data.files.map(({ path }) => path),
      );
      return applied.data.files;
    });
    if (stored.length > 0) {
      publishCortexListChange(caller.userId, logger);
    }
    return success({ files: stored });
  } catch (error) {
    if (refused) {
      return refused;
    }
    logger.error("A piece of a memory run was not stored", {
      userId: caller.userId,
      error: parseError(error),
    });
    return fail({
      message: t("dream.notStored"),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}

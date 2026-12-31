import "server-only";

/**
 * A nightly memory run, and the same run when the person presses "Run now".
 *
 * It reads what is new since the last finished piece and works it off in
 * pieces. Each piece is one request without tools about the person's own words,
 * and one when there is something others wrote. At the end of the night comes
 * one for each document the person wants changed (documents.ts).
 *
 * A request is only sent when its whole price fits what is left of the run's
 * credits. The changes of a piece, its receipt and how far the run got are
 * stored together or not at all. What does not fit waits for the next night.
 */
import {
  type fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { Platform } from "next-vibe/platforms/platforms";
import { isDrainRequested } from "next-vibe/platforms/web/drain";

import type { AiStreamRunPostResponseOutput } from "../../ai-stream/run/definition";
import { queueEmbedding } from "../embeddings/auto-embed";
import { CortexCreditFeature } from "../enum";
import { scopedTranslation } from "../i18n";
import { type CortexCaller, cortexCaller } from "../store/store";
import { DreamAsker, type DreamRunParams, noRoom } from "./ask";
import type { MemoryRunDocument, MemoryRunLine } from "./constants";
import { cortexDreamLines, cortexDreamPieces } from "./db";
import type { DreamRunResponseOutput } from "./definition";
import { updateDocuments } from "./documents";
import { dreamFiles } from "./files";
import { dreamInput, dreamProgress } from "./input";
import { DOCUMENT_INSTRUCTIONS, DREAM_INSTRUCTIONS } from "./instructions";
import { logPath, reviewDue, reviewPath, withLog } from "./log";
import { withLines } from "./others";
import { askOutside } from "./outside";
import { askOwnWords, ownMaterial } from "./own";
import { type PaidAnswer, paidAnswers } from "./paid-answer";
import { FROM_OTHERS } from "./paths";
import { fitPiece, pieceCredits } from "./piece";
import {
  commitPiece,
  type DreamProposal,
  type PieceFile,
  type SeenFiles,
} from "./proposal";

/** More than this in one request and the model starts to skim. */
const PIECE_TOKENS = 40_000;
const MAX_PIECES = 10;

/** The fields of an AI run, because old tasks still come in as one. */
type DreamRunResult = AiStreamRunPostResponseOutput &
  Pick<DreamRunResponseOutput, "memoryRun">;

export async function runDream(
  params: DreamRunParams,
): Promise<ResponseType<DreamRunResult>> {
  const { data, user, locale, logger, toolExecutionContext, taskId } = params;
  const { t } = scopedTranslation.scopedT(locale);
  const now = new Date();
  const day = now.toISOString().slice(0, 10);
  const runId = crypto.randomUUID();
  const done = {
    messages: 0,
    files: 0,
    changed: new Set<string>(),
    pieces: 0,
    lines: [] as MemoryRunLine[],
    documents: [] as MemoryRunDocument[],
    /** One text for the night, written by the last piece that changed notes. */
    told: "",
    more: false,
  };
  /** Why the run ends before everything was read. */
  let stop: ReturnType<typeof fail> | null = null;

  const asker = await DreamAsker.create(params, {
    runId,
    title: t("dream.chatTitle", { day }),
  });
  if (!asker.success) {
    return asker;
  }
  const { data: dream } = asker;
  const caller: CortexCaller = {
    ...(await cortexCaller({
      userId: user.id,
      user,
      locale,
      toolExecutionContext: {
        ...toolExecutionContext,
        favoriteId: data.favoriteId,
        skillId: data.skill ?? undefined,
      },
      platform: Platform.CRON,
    })),
    // All pieces of a night are one change that can be undone.
    requestId: runId,
    taskId,
  };

  const store = ({ id, path, content }: PieceFile): void => {
    done.changed.add(path);
    queueEmbedding(id, path, content, {
      billCredits: true,
      user,
      locale,
      logger,
      feature: CortexCreditFeature.WRITE,
      toolExecutionContext,
    });
  };

  const paidBefore = await paidAnswers(user.id);
  let paid: readonly PaidAnswer[] = paidBefore;
  for (let piece = 0; stop === null; piece++) {
    const input = await dreamInput(
      user.id,
      await dreamProgress(user.id, now),
      now,
    );
    if (input.items.length === 0) {
      done.more = false;
      break;
    }
    done.more = true;
    if (
      piece === MAX_PIECES ||
      toolExecutionContext.abortSignal.aborted ||
      // A release waits for this run: finish here, the rest is not lost.
      (piece > 0 && isDrainRequested())
    ) {
      break;
    }
    const notes = await dreamFiles(user.id, locale);
    const credits = await dream.creditsLeft();
    if (!credits.success) {
      stop = credits;
      break;
    }
    const budget = dream.budget(DREAM_INSTRUCTIONS + notes.text, credits.data);
    const unread = input.items;
    const sizes = unread.map(({ text }) =>
      text === "" ? 0 : dream.tokens(text),
    );
    // The newest answer first, with all it can have read.
    const [resumed] = paid.flatMap((answer) => {
      const at = [...unread.keys()].findLast(
        (index) =>
          ownMaterial(notes.text, unread.slice(0, index + 1)) ===
          answer.material,
      );
      return at === undefined ? [] : [{ answer, count: at + 1 }];
    });
    const items = unread.slice(
      0,
      resumed?.count ??
        // Nothing of the person's own: nothing to ask, whatever is left.
        (sizes.every((size) => size === 0)
          ? unread.length
          : fitPiece(budget, sizes, PIECE_TOKENS)),
    );
    const end = items.at(-1);
    if (!end) {
      stop = noRoom(pieceCredits(budget, sizes[0] ?? 0), locale);
      break;
    }
    const isLast = !input.more && items.length === unread.length;
    const files: SeenFiles = new Map([...notes.seen, ...notes.all]);
    const first = await askOwnWords({
      asker: dream,
      notes,
      before: files,
      items,
      told: done.told,
      review:
        isLast && (await reviewDue(user.id, notes.all.keys(), now))
          ? reviewPath(day)
          : null,
      already: resumed?.answer,
      price: pieceCredits(
        budget,
        sizes.slice(0, items.length).reduce((sum, size) => sum + size, 0),
      ),
      left: budget.credits,
    });
    if (!first.success) {
      stop = first;
      break;
    }
    const { own, doubts } = first.data;
    const second = await askOutside({
      asker: dream,
      userId: user.id,
      locale,
      notes,
      items,
      own,
      paid,
      left: budget.credits - first.data.credits,
    });
    if (!second.success) {
      stop = second;
      break;
    }
    const { lines, agreed } = second.data;
    paid = [];

    const questions: MemoryRunLine[] = doubts.map(({ path, text }) => ({
      id: crypto.randomUUID(),
      text,
      source: path,
      path,
      target: path,
      doubt: true,
    }));
    const changes: DreamProposal["changes"] = [
      ...own.changes,
      ...(lines.length === 0
        ? []
        : [
            {
              kind: "write" as const,
              path: FROM_OTHERS,
              content: withLines(
                notes.all.get(FROM_OTHERS),
                t("dream.others.title"),
                lines,
              ),
            },
          ]),
    ];
    // Without a change there is nothing to tell.
    const summary =
      own.changes.length + own.orders.length + doubts.length === 0
        ? ""
        : own.summary;
    const messages = items.filter(({ kind }) => kind === "message").length;
    const stored = await commitPiece({
      caller,
      proposal: withLog(
        { changes, summary },
        day,
        notes.all.get(logPath(day)),
        done.told,
      ),
      seen: files,
      logger,
      record: async (tx, paths) => {
        await tx.insert(cortexDreamPieces).values({
          userId: user.id,
          runId,
          taskId,
          readUntil: end.at,
          readUntilId: end.id,
          messages,
          files: items.length - messages,
          paths,
          summary,
          credits: first.data.credits + second.data.credits,
          orders: own.orders,
          documents: [],
        });
        if (lines.length + questions.length > 0) {
          await tx.insert(cortexDreamLines).values(
            [...lines, ...questions].map((line) => ({
              ...line,
              agreed: agreed.has(line.id),
              userId: user.id,
              runId,
            })),
          );
        }
      },
    });
    if (!stored.success) {
      stop = stored;
      break;
    }
    done.messages += messages;
    done.files += items.length - messages;
    done.pieces += 1;
    done.lines.push(...lines, ...questions);
    done.told = summary || done.told;
    for (const file of stored.data.files) {
      store(file);
    }
  }

  // What was said about documents, once for the whole night. A run that has to
  // stop leaves it to the next one.
  if (
    done.pieces > 0 &&
    !toolExecutionContext.abortSignal.aborted &&
    !isDrainRequested()
  ) {
    const documents = await updateDocuments({
      caller,
      user,
      runId,
      logger,
      toolExecutionContext,
      ask: async ({ part, ours, read }) => {
        const credits = await dream.creditsLeft();
        return credits.success
          ? dream.ask({
              material: part,
              ours,
              instructions: DOCUMENT_INSTRUCTIONS,
              already: paidBefore.find(
                (answer) =>
                  answer.material === part && answer.ours === ours.join("\n\n"),
              ),
              price: dream.price(DOCUMENT_INSTRUCTIONS, part, ours),
              left: credits.data,
              read,
            })
          : credits;
      },
    });
    done.documents.push(...documents.looked);
    for (const file of documents.files) {
      store(file);
    }
  }

  // Nothing finished: the run says why. After the first piece the rest is
  // simply left for the next night, and the history says so.
  if (stop && done.pieces === 0) {
    return stop;
  }
  if (stop) {
    logger.info("Memory run ended before everything was read", {
      taskId,
      pieces: done.pieces,
      reason: stop.message,
    });
  }
  return success({
    text: done.told || null,
    promptTokens: dream.spent.promptTokens,
    completionTokens: dream.spent.completionTokens,
    creditCost: dream.spent.credits,
    threadId: dream.last?.threadId ?? null,
    lastAiMessageId: dream.last?.lastAiMessageId ?? null,
    threadTitle: dream.last?.threadTitle ?? null,
    threadCreatedAt: dream.last?.threadCreatedAt ?? null,
    preCallResults: [],
    memoryRun: {
      changeId: done.changed.size > 0 ? runId : null,
      messages: done.messages,
      files: done.files,
      changed: [...done.changed],
      ...(done.lines.length > 0 && { lines: done.lines }),
      ...(done.documents.length > 0 && { documents: done.documents }),
      more: done.more,
    },
  });
}

import "server-only";

/**
 * A nightly memory run, and the same run when the person presses "Run now".
 *
 * It reads what is new since the last finished piece and works it off in
 * pieces. Each piece is one request without tools that is only sent when its
 * whole price fits what is left of the run's credits. Its changes, its receipt
 * and how far the run got are stored together or not at all. What does not fit
 * waits for the next night.
 */
import { asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Platform } from "next-vibe/platforms/platforms";
import { isDrainRequested } from "next-vibe/platforms/web/drain";
import { TaskGuard } from "next-vibe/tasks/watchdog/guard";

import { scopedTranslation as creditsTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import {
  type ChatModelOption,
  getChatModelForUser,
} from "../../ai-stream/models";
import { AiStreamRepository } from "../../ai-stream/repository";
import { resolveModelSkill } from "../../ai-stream/repository/core/modality-resolver";
import { estimateRequestMessageTokens } from "../../ai-stream/repository/core/request-input";
import type { AiStreamRunPostResponseOutput } from "../../ai-stream/run/definition";
import { resolveRunFavorite } from "../../ai-stream/run/run-favorite";
import { getEnvAvailability } from "../../env-availability";
import {
  DEFAULT_INPUT_TOKENS,
  DEFAULT_OUTPUT_TOKENS,
} from "../../models/constants";
import { calculateCreditCost } from "../../models/models";
import { isOwnerMetered } from "../../usage-meter/policy";
import { queueEmbedding } from "../embeddings/auto-embed";
import { CortexCreditFeature } from "../enum";
import { scopedTranslation } from "../i18n";
import { type CortexCaller, cortexCaller } from "../store";
import { cortexDreamPieces } from "./db";
import { DREAM_LOG, dreamFiles } from "./files";
import { dreamInput, type DreamItem, dreamProgress } from "./input";
import {
  DREAM_CLOSING,
  DREAM_INSTRUCTIONS,
  materialLine,
  weeklyReview,
} from "./instructions";
import { paidAnswer, pieceMaterial } from "./paid-answer";
import { fitPiece, type PieceBudget, pieceCredits } from "./piece";
import {
  commitPiece,
  type DreamProposal,
  dreamProposalSchema,
  type PieceFile,
  type SeenFiles,
} from "./proposal";

type RunParams = Parameters<typeof AiStreamRepository.runAndWait>[0];

/** More than this in one request and the model starts to skim. */
const PIECE_TOKENS = 40_000;
/** The system prompt around our own text. */
const SYSTEM_TOKENS = 5_000;
const MAX_PIECES = 10;
/** An answer that cannot be used is asked for once more, with the reason. */
const TRIES = 2;
const REVIEW_EVERY_MS = 6 * 24 * 60 * 60 * 1000;
const REVIEW_FILE = new RegExp(
  `^${DREAM_LOG}/(\\d{4}-\\d{2}-\\d{2})-week\\.md$`,
);

/** A changed file the model has in its list is not sent a second time. */
function asListed(item: DreamItem, seen: SeenFiles): DreamItem {
  return item.path !== undefined && seen.has(item.path)
    ? {
        ...item,
        text: `[${item.at.toISOString()}] The file ${item.path} was changed. It reads as listed above.`,
      }
    : item;
}

/** The request as the model reads it. */
export function pieceRequest(
  title: string,
  mark: string,
  files: string,
  items: readonly DreamItem[],
  told: string,
  review: string | null,
): string {
  return [
    // The first line names the chat of the run.
    title,
    `The mark is ${mark}.`,
    materialLine(mark),
    pieceMaterial(files, items),
    materialLine(mark),
    ...(told === "" ? [] : [`# Already changed tonight\n${told}`]),
    DREAM_CLOSING,
    ...(review === null ? [] : [review]),
  ].join("\n\n");
}

const CHANGE =
  /^<(write|edit|move) path="([^"\n]+)"(?: to="([^"\n]+)")? *(?:\/>|>\n?([\s\S]*?)\n?<\/\1>)/gm;
const EDIT =
  /^\s*<find>\n?([\s\S]*?)\n?<\/find>\s*<replace>\n?([\s\S]*?)\n?<\/replace>\s*$/;

/**
 * The answer as a proposal, or null when it is none. Whole notes stand in it
 * as they are: in JSON one quotation mark too few made the answer useless.
 */
export function readProposal(answer: string): DreamProposal | null {
  // It comes last, so an answer that was cut off has none.
  const summary = /^<summary>([\s\S]*?)<\/summary>/m.exec(answer);
  if (!summary) {
    return null;
  }
  const body = answer.slice(0, summary.index);
  const changes = [...body.matchAll(CHANGE)].map(
    ([, kind, path, to, text = ""]) => {
      const edit = EDIT.exec(text);
      return kind === "edit"
        ? { kind, path, find: edit?.[1], replace: edit?.[2] }
        : { kind, path, to, content: text };
    },
  );
  // A change that cannot be read must not get lost silently.
  const rest = body.replaceAll(CHANGE, "");
  if (/^<(?:write|edit|move)\b/m.test(rest)) {
    return null;
  }
  const read = dreamProposalSchema.safeParse({
    changes,
    summary: (summary[1] ?? "").trim(),
  });
  return read.success ? read.data : null;
}

/**
 * The log of the day gets what the person reads in the morning. The text of a
 * later piece speaks for the whole night, so it takes the place of `told`.
 */
function withLog(
  proposal: DreamProposal,
  path: string,
  day: string,
  before: string | undefined,
  told: string,
): DreamProposal {
  if (proposal.summary === "") {
    return proposal;
  }
  const log = before?.trimEnd() ?? `# ${day}`;
  const rest =
    told !== "" && log.endsWith(told)
      ? log.slice(0, -told.length).trimEnd()
      : log;
  return {
    ...proposal,
    changes: [
      ...proposal.changes.filter((change) => change.path !== path),
      { kind: "write", path, content: `${rest}\n\n${proposal.summary}\n` },
    ],
  };
}

/** Is the weekly review due? Not before there was a week to look back on. */
async function reviewDue(
  userId: string,
  paths: Iterable<string>,
  now: Date,
): Promise<boolean> {
  const last = [...paths]
    .flatMap((path) => REVIEW_FILE.exec(path)?.[1] ?? [])
    .toSorted()
    .at(-1);
  const [first] = last
    ? []
    : await db
        .select({ at: cortexDreamPieces.createdAt })
        .from(cortexDreamPieces)
        .where(eq(cortexDreamPieces.userId, userId))
        .orderBy(asc(cortexDreamPieces.createdAt))
        .limit(1);
  const since = last ? new Date(`${last}T00:00:00Z`) : first?.at;
  return (
    since !== undefined && now.getTime() - since.getTime() >= REVIEW_EVERY_MS
  );
}

/** The model the person picked for these runs, as the run itself finds it. */
async function runModel({
  data,
  user,
  locale,
  logger,
  t,
}: RunParams & { user: JwtPrivatePayloadType }): Promise<
  ResponseType<ChatModelOption>
> {
  const { favoriteId, config } = await resolveRunFavorite({
    favoriteId: data.favoriteId,
    skill: data.skill,
    userId: user.id,
  });
  const model = data.model === "auto" ? undefined : data.model;
  const resolved = await resolveModelSkill({
    model,
    skill: model || !favoriteId ? data.skill || undefined : undefined,
    favoriteConfig: config,
    favoriteId: model ? undefined : favoriteId,
    user,
    locale,
    logger,
    t,
  });
  return resolved.success
    ? success(
        getChatModelForUser(
          resolved.data.model,
          user,
          await getEnvAvailability(),
        ),
      )
    : resolved;
}

async function creditsLeft(
  taskId: string,
  user: JwtPrivatePayloadType,
  locale: CountryLanguage,
  logger: EndpointLogger,
): Promise<ResponseType<number>> {
  const run = await TaskGuard.creditsLeft(taskId, new Date());
  // The owner's own runs are counted, not paid from a wallet.
  if (isOwnerMetered(user)) {
    return success(run);
  }
  const wallet = await CreditRepository.getCreditBalanceForUser(
    user,
    locale,
    logger,
    creditsTranslation.scopedT(locale).t,
  );
  return wallet.success ? success(Math.min(run, wallet.data.total)) : wallet;
}

export async function runDream(
  params: RunParams & { user: JwtPrivatePayloadType; taskId: string },
): Promise<ResponseType<AiStreamRunPostResponseOutput>> {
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
    /** One text for the night, written by the last piece that changed notes. */
    told: "",
    more: false,
  };
  const spent = { credits: 0, promptTokens: 0, completionTokens: 0 };
  let last: AiStreamRunPostResponseOutput | null = null;
  /** Why the run ends before everything was read. */
  let stop: ReturnType<typeof fail> | null = null;

  const model = await runModel(params);
  if (!model.success) {
    return model;
  }
  const modelCost = calculateCreditCost(
    model.data,
    DEFAULT_INPUT_TOKENS,
    DEFAULT_OUTPUT_TOKENS,
  );
  const tokens = (content: string): number =>
    estimateRequestMessageTokens([{ role: "user", content }], model.data);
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
  };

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
    const credits = await creditsLeft(taskId, user, locale, logger);
    if (!credits.success) {
      stop = credits;
      break;
    }
    const budget: PieceBudget = {
      model: model.data,
      modelCost,
      credits: credits.data,
      fixedTokens: SYSTEM_TOKENS + tokens(DREAM_INSTRUCTIONS + notes.text),
    };
    const unread = input.items.map((item) => asListed(item, notes.seen));
    const sizes = unread.map(({ text }) => tokens(text));
    // Only the run before this one can have left an answer behind.
    const paid =
      piece === 0 ? await paidAnswer(user.id, notes.text, unread) : null;
    const items = unread.slice(
      0,
      paid?.count ?? fitPiece(budget, sizes, PIECE_TOKENS),
    );
    const end = items.at(-1);
    if (!end) {
      stop = fail({
        message: t("dream.noRoom", {
          credits: Math.ceil(pieceCredits(budget, sizes[0] ?? 0)),
        }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        expected: true,
      });
      break;
    }
    const isLast = !input.more && items.length === unread.length;
    const request = pieceRequest(
      t("dream.chatTitle", { day }),
      // One mark for the night, so later pieces start like the first.
      runId,
      notes.text,
      items,
      done.told,
      isLast && (await reviewDue(user.id, notes.all.keys(), now))
        ? weeklyReview(`${DREAM_LOG}/${day}-week.md`)
        : null,
    );
    const itemTokens = sizes
      .slice(0, items.length)
      .reduce((sum, size) => sum + size, 0);

    let pieceSpent = 0;
    let stored: ResponseType<{ files: PieceFile[] }> | null = null;
    for (let tries = 0; tries < TRIES && !stored?.success; tries++) {
      if (
        stored &&
        pieceCredits(budget, itemTokens) > budget.credits - pieceSpent
      ) {
        break;
      }
      let text = paid?.text ?? "";
      if (paid && tries === 0) {
        pieceSpent += paid.credits;
      } else {
        const answer = await AiStreamRepository.runAndWait({
          ...params,
          data: {
            ...data,
            prompt: stored
              ? `${request}\n\nYour last answer could not be used: ${stored.message} Answer again.`
              : request,
            instructions: DREAM_INSTRUCTIONS,
            availableTools: [],
            pinnedTools: null,
            preCalls: null,
            excludeMemories: true,
            maxTurns: 1,
          },
        });
        if (!answer.success) {
          stored = answer;
          break;
        }
        last = answer.data;
        text = answer.data.text ?? "";
        pieceSpent += answer.data.creditCost ?? 0;
        spent.promptTokens += answer.data.promptTokens ?? 0;
        spent.completionTokens += answer.data.completionTokens ?? 0;
      }
      if (toolExecutionContext.abortSignal.aborted) {
        break;
      }
      const read = readProposal(text);
      if (!read) {
        stored = fail({
          message: t("dream.unreadable"),
          errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
        });
        continue;
      }
      // Without a change there is nothing to tell.
      const proposal =
        read.changes.length === 0 ? { ...read, summary: "" } : read;
      const logPath = `${DREAM_LOG}/${day}.md`;
      const log = notes.all.get(logPath);
      const seen: SeenFiles = new Map([
        ...notes.seen,
        ...(log === undefined ? [] : [[logPath, log] as const]),
      ]);
      const messages = items.filter(({ kind }) => kind === "message").length;
      stored = await commitPiece({
        caller,
        proposal: withLog(proposal, logPath, day, log, done.told),
        seen,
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
            summary: proposal.summary,
            credits: pieceSpent,
          });
        },
      });
      if (stored.success) {
        done.messages += messages;
        done.files += items.length - messages;
        done.pieces += 1;
        done.told = proposal.summary || done.told;
        for (const { id, path, content } of stored.data.files) {
          done.changed.add(path);
          queueEmbedding(id, path, content, {
            billCredits: true,
            user,
            locale,
            logger,
            feature: CortexCreditFeature.WRITE,
            toolExecutionContext,
          });
        }
      }
    }
    spent.credits += pieceSpent;
    if (stored?.success !== true) {
      stop =
        stored ??
        fail({
          message: t("dream.stopped"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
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
    promptTokens: spent.promptTokens,
    completionTokens: spent.completionTokens,
    creditCost: spent.credits,
    threadId: last?.threadId ?? null,
    lastAiMessageId: last?.lastAiMessageId ?? null,
    threadTitle: last?.threadTitle ?? null,
    threadCreatedAt: last?.threadCreatedAt ?? null,
    preCallResults: [],
    memoryRun: {
      changeId: done.changed.size > 0 ? runId : null,
      messages: done.messages,
      files: done.files,
      changed: [...done.changed],
      more: done.more,
    },
  });
}

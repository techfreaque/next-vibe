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
import { asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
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
import {
  type OutsideLine,
  type OwnAnswer,
  readOutside,
  readOwn,
} from "./answer";
import type { MemoryRunDocument, MemoryRunLine } from "./constants";
import { cortexDreamLines, cortexDreamPieces } from "./db";
import { updateDocuments } from "./documents";
import { type Doubt, keepFacts, withoutSecrets } from "./facts";
import { dreamFiles } from "./files";
import {
  answerBefore,
  dreamInput,
  type DreamItem,
  dreamProgress,
} from "./input";
import {
  DOCUMENT_INSTRUCTIONS,
  DREAM_CLOSING,
  DREAM_INSTRUCTIONS,
  lineCode,
  materialLine,
  numbered,
  OUTSIDE_INSTRUCTIONS,
  weeklyReview,
} from "./instructions";
import { type PaidAnswer, paidAnswers } from "./paid-answer";
import { DREAM_LOG, FROM_OTHERS } from "./paths";
import { fitPiece, type PieceBudget, pieceCredits } from "./piece";
import {
  commitPiece,
  type DreamProposal,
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

/** The request as the model reads it: the material, then what is ours. */
export function pieceRequest(
  title: string,
  mark: string,
  material: string,
  ours: readonly string[],
): string {
  return [
    // The first line names the chat of the run.
    title,
    `The mark is ${mark}.`,
    materialLine(mark),
    material,
    materialLine(mark),
    ...ours,
  ].join("\n\n");
}

/** What the person wrote. The number is the place in the piece. */
function ownMaterial(files: string, items: readonly DreamItem[]): string {
  return [
    `${files}# New since the last time`,
    ...items.flatMap(({ text }, index) =>
      text === "" ? [] : [numbered(index, text)],
    ),
  ].join("\n\n");
}

/** Something others wrote, with the name its lines will carry. */
interface OutsideItem {
  /** What its lines are marked with (instructions.ts). */
  code: string;
  /** The file it is, none for an answer. */
  path: string | null;
  source: string;
  text: string;
  /** The person said yes to it. */
  agreed: boolean;
}

function outsideMaterial(items: readonly OutsideItem[]): string {
  return items.map(({ code, text }) => `[${code}] ${text}`).join("\n\n");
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

/** The file of lines from others, with the new ones. */
function withLines(
  before: string | undefined,
  title: string,
  lines: readonly { source: string; text: string }[],
): string {
  return `${before?.trimEnd() ?? `# ${title}\n`}\n${lines
    .map(({ source, text }) => `- ${source}: ${text}`)
    .join("\n")}\n`;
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
    lines: [] as MemoryRunLine[],
    documents: [] as MemoryRunDocument[],
    /** One text for the night, written by the last piece that changed notes. */
    told: "",
    more: false,
  };
  const spent = { credits: 0, promptTokens: 0, completionTokens: 0 };
  const last: { turn: AiStreamRunPostResponseOutput | null } = { turn: null };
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
  /**
   * One request, or the answer to it that a stopped run had paid for. An
   * answer that cannot be used is asked for once more.
   */
  const ask = async <T>({
    request,
    instructions,
    already,
    price,
    left,
    read,
    concise = false,
  }: {
    request: string;
    instructions: string;
    already: PaidAnswer | undefined;
    /** The most it can cost, and what may be spent. */
    price: number;
    left: number;
    read: (answer: string) => T | null;
    /** It only restates what it reads: no long thinking. */
    concise?: boolean;
  }): Promise<ResponseType<{ answer: T; credits: number }>> => {
    let credits = already?.credits ?? 0;
    const taken = already && read(already.text);
    spent.credits += credits;
    if (taken) {
      return success({ answer: taken, credits });
    }
    let refused: ReturnType<typeof fail> | null = null;
    for (let tries = 0; tries < TRIES; tries++) {
      if (price > left - credits) {
        break;
      }
      const turn = await AiStreamRepository.runAndWait({
        ...params,
        toolExecutionContext: {
          ...toolExecutionContext,
          conciseThinking: concise,
        },
        data: {
          ...data,
          prompt: refused
            ? `${request}\n\nYour last answer could not be used: ${refused.message} Answer again.`
            : request,
          instructions,
          availableTools: [],
          pinnedTools: null,
          preCalls: null,
          excludeMemories: true,
          maxTurns: 1,
        },
      });
      if (!turn.success) {
        return turn;
      }
      last.turn = turn.data;
      credits += turn.data.creditCost ?? 0;
      spent.credits += turn.data.creditCost ?? 0;
      spent.promptTokens += turn.data.promptTokens ?? 0;
      spent.completionTokens += turn.data.completionTokens ?? 0;
      if (toolExecutionContext.abortSignal.aborted) {
        return fail({
          message: t("dream.stopped"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }
      const answer = read(turn.data.text ?? "");
      if (answer) {
        return success({ answer, credits });
      }
      refused = fail({
        message: t("dream.unreadable"),
        errorType: ErrorResponseTypes.EXTERNAL_SERVICE_ERROR,
      });
    }
    return (
      refused ??
      fail({
        message: t("dream.noRoom", { credits: Math.ceil(price) }),
        errorType: ErrorResponseTypes.PAYMENT_REQUIRED,
        expected: true,
      })
    );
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
    const unread = input.items;
    const sizes = unread.map(({ text }) => (text === "" ? 0 : tokens(text)));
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
    const logPath = `${DREAM_LOG}/${day}.md`;
    const files: SeenFiles = new Map([...notes.seen, ...notes.all]);
    const mark = runId;
    const onDay = new Intl.DateTimeFormat(stableIntlLocale(locale), {
      dateStyle: "medium",
      timeZone: "UTC",
    });
    const title = t("dream.chatTitle", { day });
    let pieceSpent = 0;

    // First what the person said. Only this may change a note about them.
    let own: OwnAnswer = {
      changes: [],
      orders: [],
      basis: new Map(),
      agreed: [],
      summary: "",
    };
    let doubts: Doubt[] = [];
    if (items.some(({ text }) => text !== "")) {
      const review =
        isLast && (await reviewDue(user.id, notes.all.keys(), now));
      const asked = await ask({
        request: pieceRequest(
          title,
          // One mark for the night, so later pieces start like the first.
          mark,
          ownMaterial(notes.text, items),
          [
            // Its own text, made from the person's words alone.
            ...(done.told === ""
              ? []
              : [`# Already changed tonight\n${done.told}`]),
            DREAM_CLOSING,
            ...(review ? [weeklyReview(`${DREAM_LOG}/${day}-week.md`)] : []),
          ],
        ),
        instructions: DREAM_INSTRUCTIONS,
        already: resumed?.answer,
        price: pieceCredits(
          budget,
          sizes.slice(0, items.length).reduce((sum, size) => sum + size, 0),
        ),
        left: budget.credits,
        read: (answer) => readOwn(answer, notes),
      });
      if (!asked.success) {
        stop = asked;
        break;
      }
      own = asked.data.answer;
      const said = items.map(({ said: words = "" }) => words);
      const facts = await keepFacts({ ...own, before: files, said });
      ({ doubts } = facts);
      own = {
        ...own,
        changes: facts.changes,
        summary: [
          withoutSecrets(own.summary, said),
          // It was written before the server looked.
          ...(doubts.length === 0
            ? []
            : [
                `${t("dream.kept")}\n${doubts.map(({ text }) => `- ${text}`).join("\n")}`,
              ]),
        ]
          .filter((part) => part !== "")
          .join("\n\n"),
      };
      pieceSpent += asked.data.credits;
    }

    // Then what others wrote, when there is any.
    const outside: OutsideItem[] = items.flatMap(({ id, at, outside: file }) =>
      file && !notes.locked(FROM_OTHERS)
        ? [
            {
              code: lineCode(id),
              path: file.path,
              source: t("dream.others.file", {
                path: file.path,
                date: onDay.format(at),
              }),
              text: `The file ${file.path}:\n${file.text}`,
              agreed: false,
            },
          ]
        : [],
    );
    for (const index of new Set(own.agreed)) {
      const item = items[index];
      const answer =
        item?.reply && !notes.locked(FROM_OTHERS)
          ? await answerBefore(user.id, item.reply)
          : null;
      if (item?.reply && answer !== null) {
        outside.push({
          code: lineCode(item.id),
          path: null,
          source: t("dream.others.agreed", {
            chat: item.reply.chat,
            date: onDay.format(item.at),
          }),
          text: `The assistant wrote:\n${answer}\n\nThe user replied:\n${item.reply.text}`,
          agreed: true,
        });
      }
    }
    // The notes as they are after the first request, new ones included.
    const targets = new Set(notes.memories);
    for (const change of own.changes) {
      const path = change.kind === "move" ? change.to : change.path;
      if (change.kind === "move") {
        targets.delete(change.path);
      }
      if (path.startsWith("/memories/")) {
        targets.add(path);
      }
    }
    const memories = [...targets].toSorted();
    let others: OutsideLine[] = [];
    if (outside.length > 0) {
      const material = outsideMaterial(outside);
      const ours = [
        `# Files a line can belong to\n${memories.join("\n")}`,
        DREAM_CLOSING,
      ];
      const asked = await ask({
        request: pieceRequest(title, mark, material, ours),
        instructions: OUTSIDE_INSTRUCTIONS,
        // It can only add lines that name their source.
        concise: true,
        already: paid.find((answer) => answer.material === material),
        price: pieceCredits(
          {
            ...budget,
            fixedTokens: SYSTEM_TOKENS + tokens(OUTSIDE_INSTRUCTIONS),
          },
          tokens([material, ...ours].join("\n\n")),
        ),
        left: budget.credits - pieceSpent,
        read: (answer) =>
          readOutside(answer, {
            codes: outside.map(({ code }) => code),
            memories,
          }),
      });
      if (!asked.success) {
        stop = asked;
        break;
      }
      others = asked.data.answer;
      pieceSpent += asked.data.credits;
    }
    paid = [];

    const known = notes.all.get(FROM_OTHERS);
    const agreed = new Set<string>();
    const lines: MemoryRunLine[] = others
      .filter(({ text }) => !known?.includes(text))
      .map(({ item, target, text }) => {
        const id = crypto.randomUUID();
        if (outside[item]?.agreed) {
          agreed.add(id);
        }
        return {
          id,
          text,
          source: outside[item]?.source ?? "",
          path: outside[item]?.path ?? null,
          target,
        };
      });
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
              content: withLines(known, t("dream.others.title"), lines),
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
        logPath,
        day,
        notes.all.get(logPath),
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
          credits: pieceSpent,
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
        const credits = await creditsLeft(taskId, user, locale, logger);
        return credits.success
          ? ask({
              request: pieceRequest(
                t("dream.chatTitle", { day }),
                runId,
                part,
                ours,
              ),
              instructions: DOCUMENT_INSTRUCTIONS,
              already: paidBefore.find(
                (answer) =>
                  answer.material === part && answer.ours === ours.join("\n\n"),
              ),
              price: pieceCredits(
                {
                  model: model.data,
                  modelCost,
                  credits: credits.data,
                  fixedTokens: SYSTEM_TOKENS + tokens(DOCUMENT_INSTRUCTIONS),
                },
                tokens([part, ...ours].join("\n\n")),
              ),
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
    promptTokens: spent.promptTokens,
    completionTokens: spent.completionTokens,
    creditCost: spent.credits,
    threadId: last.turn?.threadId ?? null,
    lastAiMessageId: last.turn?.lastAiMessageId ?? null,
    threadTitle: last.turn?.threadTitle ?? null,
    threadCreatedAt: last.turn?.threadCreatedAt ?? null,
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

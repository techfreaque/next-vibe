import "server-only";

import { setTimeout } from "node:timers/promises";

import { DrizzleQueryError } from "drizzle-orm";
import { makeHeadlessContext } from "next-vibe/core/execution-context";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db, isDatabaseClosing, trackPendingDbWork } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import type { EndpointLogger } from "next-vibe/logger/types";
import { isCliPlatform, type Platform } from "next-vibe/platforms/platforms";

import { cortexNodes } from "../../db";
import { embedsPath } from "../chat-embedding";
import { estimateEmbeddingTokens } from "../chunking";
import {
  EMBEDDING_USD_PER_MILLION_TOKENS,
  type EmbeddingResult,
  generateEmbeddingWithCost,
} from "../service";
import { upsertVirtualNode } from "../sync-virtual";
import type {
  CortexBackfillRequestOutput,
  CortexBackfillResponseOutput,
} from "./definition";
import { CortexBackfillAction } from "./enum";
import type { CortexBackfillT } from "./i18n";
import {
  type BackfillRoot,
  clearVectors,
  getAllUserIds,
  HOLDS_COPIED_TEXT,
  missingRows,
  removeCopiedText,
  rowsWithoutVector,
  writeVector,
} from "./missing";
import {
  type BackfillRun,
  claimRun,
  EMPTY_RUN,
  readRun,
  saveRun,
  stopRun,
} from "./state";

/** About 100 embeddings per minute: live chats use the same provider. */
const EMBED_PAUSE_MS = 600;
/** After a row without an embedding, and between accounts. */
const ROW_PAUSE_MS = 10;
const SAVE_EVERY_MS = 5_000;
/** One after another: the provider is down or the key is missing. */
const FAILURES_IN_A_ROW = 20;

const COUNTER = {
  "/threads": "chats",
  "/uploads": "uploads",
  "/searches": "searches",
  "/gens": "gens",
  "/skills": "skills",
  "/tasks": "tasks",
} as const satisfies Record<BackfillRoot, keyof BackfillRun>;

export type EmbedText = (text: string) => Promise<EmbeddingResult | null>;

/** Maintenance has no stream: a thread-less context embeds live. */
const embedLive: EmbedText = (text) =>
  generateEmbeddingWithCost(
    text,
    makeHeadlessContext(undefined, undefined, "UTC"),
    { systemEmbedding: true },
  );

const estimateUsd = (text: string): number =>
  (estimateEmbeddingTokens(text) * EMBEDDING_USD_PER_MILLION_TOKENS) /
  1_000_000;

/** Counts or fills until all is done, someone stops it, or the money is used. */
export async function work(
  run: BackfillRun,
  logger: EndpointLogger,
  {
    embed = embedLive,
    /** Only these accounts. */
    userIds,
  }: { embed?: EmbedText; userIds?: string[] } = {},
): Promise<void> {
  let savedAt = 0;
  let failedInARow = 0;
  /** Whether to go on; writes the progress now and then. */
  const goOn = async (now = false): Promise<boolean> => {
    if (run.state !== "running") {
      return false;
    }
    if (isDatabaseClosing()) {
      run.state = "stopped";
      return false;
    }
    if (now || Date.now() - savedAt > SAVE_EVERY_MS) {
      savedAt = Date.now();
      if (!(await saveRun(run))) {
        run.state = "stopped";
        return false;
      }
    }
    return true;
  };
  /** One file: count it, or embed and store it. False ends the run. */
  const handle = async (
    path: string,
    text: string,
    counter: (typeof COUNTER)[BackfillRoot] | "vectors",
    store: (embedding?: number[]) => Promise<boolean>,
  ): Promise<boolean> => {
    const embeds = embedsPath(path);
    const estimate = embeds ? estimateUsd(text) : 0;
    if (!run.fill) {
      run[counter]++;
      run.costUsd += estimate;
      return goOn();
    }
    if (run.costUsd + estimate > run.limitUsd) {
      run.state = "costLimit";
      return false;
    }
    if (!embeds) {
      // Its row alone lets search find it by words.
      if (await store()) {
        run[counter]++;
      }
      await setTimeout(ROW_PAUSE_MS);
      return goOn();
    }
    const result = await embed(text);
    if (result) {
      failedInARow = 0;
      run.costUsd += result.costUsd;
      if (await store(result.embedding)) {
        run[counter]++;
      }
    } else {
      run.failed++;
      if (++failedInARow >= FAILURES_IN_A_ROW) {
        logger.error("Cortex backfill stopped: no embedding came back", {
          inARow: failedInARow,
        });
        run.state = "stopped";
        return false;
      }
    }
    await setTimeout(EMBED_PAUSE_MS);
    return goOn();
  };

  if (userIds !== undefined) {
    await goOn(true);
  } else if (run.fill) {
    if (run.force) {
      await clearVectors(() => goOn(true));
      run.force = !(await goOn(true));
    }
    if (await goOn(true)) {
      await removeCopiedText((updated) => {
        run.copiedText += updated;
        return goOn(true);
      });
    }
  } else {
    run.copiedText = await db.$count(cortexNodes, HOLDS_COPIED_TEXT);
  }

  const accounts = userIds ?? (await getAllUserIds());
  run.accountsTotal = accounts.length;
  const { cursor } = run;
  for (const userId of accounts) {
    if (cursor !== null && userId <= cursor) {
      continue;
    }
    if (!(await goOn())) {
      break;
    }
    try {
      for await (const { root, path, content } of missingRows(userId)) {
        const next = await handle(
          path,
          content,
          COUNTER[root],
          async (embedding) => {
            await upsertVirtualNode(userId, path, content, embedding);
            return true;
          },
        );
        if (!next) {
          break;
        }
      }
    } catch (error) {
      run.failed++;
      logger.error("Cortex search rows of an account could not be added", {
        userId,
        ...databaseFailureDiagnostics(parseError(error)),
      });
    }
    if (run.state !== "running") {
      break;
    }
    run.cursor = userId;
    run.accounts++;
    await setTimeout(ROW_PAUSE_MS);
  }

  // Rows that are there and have no vector.
  if (userIds === undefined && (await goOn())) {
    for await (const { node, text } of rowsWithoutVector()) {
      if (text.trim().length === 0) {
        continue;
      }
      const next = await handle(
        node.path,
        text,
        "vectors",
        async (embedding) =>
          embedding !== undefined &&
          (await writeVector(node, text, embedding, logger)),
      );
      if (!next) {
        break;
      }
    }
  }
}

/** The run as the endpoint shows it. */
const answer = (run: BackfillRun): CortexBackfillResponseOutput => ({
  state: run.state,
  filled: run.fill,
  accounts: run.accounts,
  accountsTotal: run.accountsTotal,
  chats: run.chats,
  uploads: run.uploads,
  searches: run.searches,
  gens: run.gens,
  skills: run.skills,
  tasks: run.tasks,
  vectors: run.vectors,
  copiedText: run.copiedText,
  failed: run.failed,
  costUsd: run.costUsd,
  limitUsd: run.limitUsd,
});

async function runToEnd(
  run: BackfillRun,
  logger: EndpointLogger,
): Promise<void> {
  try {
    await work(run, logger);
    if (run.state === "running" && !isDatabaseClosing()) {
      run.state = "done";
    }
  } catch (error) {
    run.state = "stopped";
    logger.error(
      "Cortex embedding backfill failed",
      error instanceof DrizzleQueryError
        ? databaseFailureDiagnostics(error)
        : parseError(error),
    );
  }
  await saveRun(run);
  logger.info("Cortex backfill ended", answer(run));
}

async function report(): Promise<ResponseType<CortexBackfillResponseOutput>> {
  const run = await readRun();
  return success(run ? answer(run) : { ...answer(EMPTY_RUN), state: "none" });
}

export const CortexBackfillRepository = {
  /** Reads every account and embeds at a limited rate: hours, not a request. */
  async backfill(
    data: CortexBackfillRequestOutput,
    platform: Platform,
    logger: EndpointLogger,
    t: CortexBackfillT,
  ): Promise<ResponseType<CortexBackfillResponseOutput>> {
    if (data.action === CortexBackfillAction.STOP) {
      await stopRun();
    } else if (data.action !== CortexBackfillAction.STATUS) {
      const run = await claimRun({
        fill: data.action === CortexBackfillAction.FILL,
        force: data.force,
        limitUsd: data.maxCostUsd,
      });
      if (!run) {
        return fail({
          message: t("post.errors.conflict.description"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const ended = runToEnd(run, logger);
      trackPendingDbWork(ended);
      if (isCliPlatform(platform)) {
        // The process ends with the command and would take the work with it.
        await ended;
      }
    }
    return report();
  },
};

import "server-only";

import { inArray, sql } from "drizzle-orm";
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
import type { EndpointLogger } from "next-vibe/logger/types";

import { chatMessages, chatThreads } from "../../../chat/db";
import { ChatMessageRole } from "../../../chat/enum";
import { RUN_CHANNELS, UNKNOWN_CHANNEL } from "../input";
import type { RunOrderMarksInput, RunOrderMarksOutput } from "./definition";
import { scopedTranslation } from "./i18n";

/** Short transactions: people write in the same table. */
const BATCH = 200;
const PAUSE_MS = 250;

interface MarkedMessage extends Record<string, string | boolean | null> {
  id: string;
  author: string | null;
  background: boolean;
  /** A channel of a run paid for a part of the turn. */
  by_run: boolean;
  /** Some channel is known for the turn. */
  known: boolean;
}

/**
 * Marked messages of the span, with who paid for the turn after each. Only
 * some rows of a turn name the channel, so all up to the next message count.
 */
async function markedMessages(
  from: string,
  to: string,
): Promise<MarkedMessage[]> {
  const channels = sql.join(
    RUN_CHANNELS.map((channel) => sql`${channel}`),
    sql`, `,
  );
  const { rows } = await db.execute<MarkedMessage>(sql`
    WITH marked AS MATERIALIZED (
      SELECT message.id, message.thread_id, message.author_id,
        message.created_at, thread.root_folder_id
      FROM ${chatMessages} message
      JOIN ${chatThreads} thread ON thread.id = message.thread_id
      WHERE message.created_at >= ${from}::timestamptz AT TIME ZONE 'UTC'
        AND message.created_at < ${to}::timestamptz AT TIME ZONE 'UTC'
        AND message.role = ${ChatMessageRole.USER}
        AND message.metadata->>'isRunOrder' = 'true'
    )
    SELECT marked.id, marked.author_id AS author,
      marked.root_folder_id = ${DefaultFolderId.BACKGROUND} AS background,
      coalesce(turn.by_run, false) AS by_run,
      coalesce(turn.known, false) AS known
    FROM marked
    LEFT JOIN LATERAL (
      SELECT min(later.created_at) AS at FROM ${chatMessages} later
      WHERE later.thread_id = marked.thread_id
        AND later.role = ${ChatMessageRole.USER}
        AND later.created_at > marked.created_at
    ) next ON true
    LEFT JOIN LATERAL (
      SELECT bool_or(part.metadata->>'usageChannel' IN (${channels})) AS by_run,
        bool_or(part.metadata->>'usageChannel' <> ${UNKNOWN_CHANNEL}) AS known
      FROM ${chatMessages} part
      WHERE part.thread_id = marked.thread_id
        AND part.created_at >= marked.created_at
        AND (next.at IS NULL OR part.created_at < next.at)
    ) turn ON true
    ORDER BY marked.created_at, marked.id
  `);
  return rows;
}

export async function clearRunOrderMarks(
  data: RunOrderMarksInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<ResponseType<RunOrderMarksOutput>> {
  const { t } = scopedTranslation.scopedT(locale);
  try {
    const marked = await markedMessages(data.from, data.to);
    // In a background chat agents write to each other, too: its marks stay.
    const byRun = marked.filter((row) => row.background || row.by_run);
    const typed = marked.filter(
      (row) => !row.background && !row.by_run && row.known,
    );
    let cleared = 0;
    if (!data.dryRun) {
      for (let start = 0; start < typed.length; start += BATCH) {
        if (signal?.aborted) {
          break;
        }
        const rows = await db
          .update(chatMessages)
          .set({ metadata: sql`${chatMessages.metadata} - 'isRunOrder'` })
          .where(
            inArray(
              chatMessages.id,
              typed.slice(start, start + BATCH).map((row) => row.id),
            ),
          )
          .returning({ id: chatMessages.id });
        cleared += rows.length;
        await new Promise((resolve) => {
          setTimeout(resolve, PAUSE_MS);
        });
      }
    }
    const result: RunOrderMarksOutput = {
      marked: marked.length,
      typed: typed.length,
      people: new Set(typed.map((row) => row.author)).size,
      byRun: byRun.length,
      unclear: marked.length - byRun.length - typed.length,
      cleared,
    };
    logger.info("Run order marks checked", {
      dryRun: data.dryRun,
      ...result,
    });
    return success(result);
  } catch (error) {
    logger.error("Run order marks could not be checked", parseError(error));
    return fail({
      message: t("failed"),
      errorType: ErrorResponseTypes.DATABASE_ERROR,
    });
  }
}

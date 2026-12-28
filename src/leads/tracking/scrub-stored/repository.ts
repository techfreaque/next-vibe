/**
 * Clean what is already stored with the rules every new row goes through: the
 * values of failed queries, addresses with tokens, credentials. Shows counts
 * only. A call handles one batch and names where the next one goes on; a
 * second pass over clean rows changes nothing.
 */

import "server-only";

import { type SQL, sql } from "drizzle-orm";
import { moveHasToWait } from "next-vibe/agent/chat/storage/move-inline-attachments/pause";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  sanitizeLeadUrlMetadata,
  sanitizeTelemetryUrl,
} from "next-vibe/core/utils/telemetry-url";
import { db } from "next-vibe/database";
import { databaseFailureDiagnostics } from "next-vibe/database/error-diagnostics";
import { withRunLock } from "next-vibe/database/run-lock";
import {
  sanitizeLogText,
  scrubStoredLogValue,
  withoutTypedValues,
} from "next-vibe/logger/telemetry-privacy";
import type { EndpointLogger, LoggerMetadata } from "next-vibe/logger/types";
import { readHostCpuSample } from "next-vibe/platforms/web/start/event-loop-scheduler";

import type { ScrubStoredInput, ScrubStoredOutput } from "./definition";
import { scopedTranslation } from "./i18n";

const PAGE_SIZE = 500;
const MAX_BATCH_MS = 25_000;
const LOCK_KEY = "scrub-stored-logs";

type LeadMetadata = Record<string, string | number | boolean | null>;

interface StoredRow extends Record<
  string,
  string | null | undefined | LeadMetadata | LoggerMetadata[]
> {
  id: string;
  metadata?: LeadMetadata | LoggerMetadata[] | null;
  recent_evidence?: LoggerMetadata[];
  first_landing_path?: string | null;
  last_landing_path?: string | null;
  message?: string;
  stack_trace?: string | null;
}

type Column =
  | "metadata"
  | "recent_evidence"
  | "first_landing_path"
  | "last_landing_path"
  | "message"
  | "stack_trace";
const JSON_COLUMNS: ReadonlySet<Column> = new Set([
  "metadata",
  "recent_evidence",
]);
type RowValues = Partial<Pick<StoredRow, Column>>;

interface Patch {
  id: string;
  before_value: RowValues;
  after_value: RowValues;
}

interface Target {
  table: string;
  columns: readonly Column[];
}

const TARGETS: Record<ScrubStoredInput["part"], readonly Target[]> = {
  errorRows: [
    {
      table: "error_logs",
      columns: ["metadata", "recent_evidence", "message", "stack_trace"],
    },
  ],
  leadLinks: [
    { table: "lead_engagements", columns: ["metadata"] },
    { table: "leads", columns: ["metadata"] },
    {
      table: "growth_journeys",
      columns: ["first_landing_path", "last_landing_path"],
    },
  ],
};

function clean(column: Column, row: StoredRow): RowValues[Column] {
  if (column === "metadata") {
    const { metadata } = row;
    if (!metadata) {
      return metadata;
    }
    return Array.isArray(metadata)
      ? metadata.map((entry) => scrubStoredLogValue(entry))
      : sanitizeLeadUrlMetadata(metadata);
  }
  if (column === "recent_evidence") {
    return row.recent_evidence?.map((entry) => scrubStoredLogValue(entry));
  }
  const text = row[column];
  if (!text) {
    return text;
  }
  return column === "message" || column === "stack_trace"
    ? sanitizeLogText(text)
    : sanitizeTelemetryUrl(text);
}

function patchRow(target: Target, row: StoredRow): Patch | null {
  const before: RowValues = {};
  const after: RowValues = {};
  for (const column of target.columns) {
    Object.assign(before, { [column]: row[column] });
    Object.assign(after, { [column]: clean(column, row) });
  }
  return JSON.stringify(before) === JSON.stringify(after)
    ? null
    : { id: row.id, before_value: before, after_value: after };
}

/** Whether an error in the row still quotes the values it failed on. */
function holdsTypedText(value: LoggerMetadata): boolean {
  if (typeof value === "string") {
    return withoutTypedValues(value) !== value;
  }
  return (
    typeof value === "object" &&
    value !== null &&
    Object.values(value).some((entry) => holdsTypedText(entry))
  );
}

/** One column out of the JSON of a patch, in the type the table holds. */
function patchValue(
  record: "before_value" | "after_value",
  column: Column,
): SQL {
  return JSON_COLUMNS.has(column)
    ? sql`nullif(patch.${sql.identifier(record)}->${sql.raw(`'${column}'`)}, 'null'::jsonb)`
    : sql`patch.${sql.identifier(record)}->>${sql.raw(`'${column}'`)}`;
}

async function writeRows(target: Target, patches: Patch[]): Promise<number> {
  const { rows } = await db.execute<{ id: string }>(sql`
    UPDATE ${sql.identifier(target.table)} AS stored
    SET ${sql.join(
      target.columns.map(
        (column) =>
          sql`${sql.identifier(column)} = ${patchValue("after_value", column)}`,
      ),
      sql`, `,
    )}
    FROM jsonb_to_recordset(${JSON.stringify(patches)}::jsonb)
      AS patch(id uuid, before_value jsonb, after_value jsonb)
    WHERE stored.id = patch.id AND ${sql.join(
      target.columns.map(
        (column) =>
          sql`stored.${sql.identifier(column)} IS NOT DISTINCT FROM ${patchValue("before_value", column)}`,
      ),
      sql` AND `,
    )}
    RETURNING stored.id`);
  return rows.length;
}

/** One statement for the page; row by row when one of them is refused. */
async function writePage(
  target: Target,
  patches: Patch[],
  result: ScrubStoredOutput,
  logger: EndpointLogger,
): Promise<void> {
  if (patches.length === 0) {
    return;
  }
  try {
    const changed = await writeRows(target, patches);
    result.changed += changed;
    result.changedMeanwhile += patches.length - changed;
  } catch (error) {
    if (patches.length > 1) {
      for (const patch of patches) {
        await writePage(target, [patch], result, logger);
      }
      return;
    }
    result.failed += 1;
    logger.error("A stored row could not be cleaned", {
      table: target.table,
      rowId: patches[0]?.id,
      ...databaseFailureDiagnostics(parseError(error)),
    });
  }
}

async function scrubBatch(
  data: ScrubStoredInput,
  result: ScrubStoredOutput,
  logger: EndpointLogger,
  signal: AbortSignal | undefined,
): Promise<void> {
  const targets = TARGETS[data.part];
  const [startTable, startId] = data.cursor?.split(":") ?? [];
  let index = Math.max(
    0,
    targets.findIndex(({ table }) => table === startTable),
  );
  let after = targets[index]?.table === startTable ? startId : undefined;
  const startedAt = performance.now();
  let cpu = await readHostCpuSample();
  for (let target = targets[index]; target; target = targets[index]) {
    if (
      signal?.aborted ||
      result.checked >= data.scanLimit ||
      performance.now() - startedAt > MAX_BATCH_MS
    ) {
      return;
    }
    result.stopped = await moveHasToWait(cpu);
    if (result.stopped) {
      return;
    }
    cpu = await readHostCpuSample();
    const size = Math.min(PAGE_SIZE, data.scanLimit - result.checked);
    const { rows } = await db.execute<StoredRow>(sql`
      SELECT id, ${sql.join(
        target.columns.map((column) => sql.identifier(column)),
        sql`, `,
      )}
      FROM ${sql.identifier(target.table)}
      ${after ? sql`WHERE id > ${after}::uuid` : sql``}
      ORDER BY id LIMIT ${size}`);
    const patches = rows.flatMap((row) => patchRow(target, row) ?? []);
    for (const { before_value } of patches) {
      const kind = holdsTypedText(Object.values(before_value))
        ? "typedValues"
        : "links";
      result[kind] += 1;
    }
    if (!data.dryRun) {
      await writePage(target, patches, result, logger);
    }
    result.checked += rows.length;
    // Only a finished page moves the cursor, so a stop loses nothing.
    after = rows.at(-1)?.id ?? after;
    if (rows.length < size) {
      index += 1;
      after = undefined;
      const next = targets[index];
      result.nextCursor = next
        ? `${next.table}:00000000-0000-0000-0000-000000000000`
        : null;
    } else {
      result.nextCursor = `${target.table}:${after}`;
    }
  }
}

export async function scrubStored(
  data: ScrubStoredInput,
  locale: CountryLanguage,
  logger: EndpointLogger,
  signal?: AbortSignal,
): Promise<ResponseType<ScrubStoredOutput>> {
  const result: ScrubStoredOutput = {
    preview: data.dryRun,
    checked: 0,
    typedValues: 0,
    links: 0,
    changed: 0,
    changedMeanwhile: 0,
    failed: 0,
    stopped: null,
    nextCursor:
      data.cursor ??
      `${TARGETS[data.part][0]?.table}:00000000-0000-0000-0000-000000000000`,
  };
  try {
    const finished = await withRunLock(LOCK_KEY, async () => {
      await scrubBatch(data, result, logger, signal);
      return true;
    });
    if (!finished) {
      result.stopped = "otherRun";
    }
    return success(result);
  } catch (error) {
    logger.error("Stored rows could not be cleaned", {
      part: data.part,
      ...databaseFailureDiagnostics(parseError(error)),
    });
    return fail({
      message: scopedTranslation.scopedT(locale).t("failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

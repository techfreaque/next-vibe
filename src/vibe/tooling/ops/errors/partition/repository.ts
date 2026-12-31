import "server-only";

import { sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { openCollectionSummary } from "next-vibe/dataflow/dashboard/collection-summary";
import { numberColumn, textColumn } from "next-vibe/dataflow/dashboard/figures";
import type { SenseActor } from "next-vibe/dataflow/engine/executor";
import type { EndpointLogger } from "next-vibe/logger/types";

import { imagePushEnv } from "../../../image-push/env";
import { readOpsCommand } from "../../source-reader";
import endpoints, {
  ERROR_PARTITION_ALIAS,
  type ErrorPartitionRequest,
  type ErrorPartitionResponse,
} from "./definition";
import type { scopedTranslation } from "./i18n";
import { partitionCountsQuery } from "./query";
import { readReadyRegisters } from "./registers";
import {
  type ErrorPartitionStatus,
  errorPartitionStatusSchema,
  partitionCountsSchema,
  partitionNames,
} from "./schema";

export async function readErrorPartitionStatus(
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  signal: AbortSignal,
  remoteRequest: boolean,
): Promise<ResponseType<ErrorPartitionStatus>> {
  try {
    const reader = remoteRequest
      ? undefined
      : imagePushEnv.VIBE_OPS_ERROR_COUNT_READER;
    const hermes = remoteRequest ? undefined : imagePushEnv.VIBE_OPS_HERMES_CLI;
    const source = imagePushEnv.VIBE_OPS_SOURCE_INSTANCE;
    const [counts, registers] = await Promise.all([
      reader
        ? readOpsCommand(
            reader,
            [partitionCountsQuery],
            partitionCountsSchema,
            logger,
            signal,
            "json",
          )
        : hermes && source
          ? readOpsCommand(
              hermes,
              [
                "--hermes",
                `--remote=${source}`,
                "ops-error-partition-status",
                "-o",
                "json",
              ],
              errorPartitionStatusSchema,
              logger,
              signal,
              "json",
            )
          : source && !remoteRequest
            ? Promise.resolve({ error: "production_reader_unavailable" })
            : db
                .execute<{ report: string }>(sql.raw(partitionCountsQuery))
                .then(({ rows }) => ({
                  data: partitionCountsSchema.parse(
                    JSON.parse(rows[0]?.report ?? "null"),
                  ),
                })),
      readReadyRegisters(signal),
    ]);
    if ("data" in counts) {
      return success({ partitions: counts.data.partitions, ...registers });
    }
  } catch (error) {
    logger.error("Could not read unresolved log partition counts", {
      error: parseError(error),
    });
  }
  return fail({
    message: t("error"),
    errorType: ErrorResponseTypes.INTERNAL_ERROR,
  });
}

export function openErrorPartitionStatus(
  data: ErrorPartitionRequest,
  actor: SenseActor,
  logger: EndpointLogger,
  t: ReturnType<typeof scopedTranslation.scopedT>["t"],
  signal: AbortSignal,
  remoteRequest: boolean,
): Promise<ResponseType<ErrorPartitionResponse>> {
  if (remoteRequest && !data.figures?.length) {
    return readErrorPartitionStatus(logger, t, signal, remoteRequest);
  }
  return openCollectionSummary({
    read: () => readErrorPartitionStatus(logger, t, signal, remoteRequest),
    responseSchema: endpoints.GET.responseSchema,
    request: data,
    alias: ERROR_PARTITION_ALIAS,
    title: t("title"),
    actor,
    companyId: () => null,
    canShare: true,
    logger,
    result: ({ partitions }) => ({
      kind: "records",
      columns: [
        textColumn("partition", t("partitions")),
        numberColumn("open", t("open")),
        numberColumn("recent", t("recent")),
      ],
      rows: partitionNames.map((name) => ({
        key: name,
        cells: { partition: t(name), ...partitions[name] },
      })),
      filteredTotal: partitionNames.length,
      nextCursor: null,
    }),
  });
}

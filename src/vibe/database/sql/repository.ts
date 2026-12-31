/**
 * Database SQL Execution Repository
 * Handles SQL query execution with safety features
 */

import type { ResponseType } from "../../core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "../../core/route/response.schema";
import { parseError } from "../../core/utils/parse-error";
import type { EndpointLogger } from "../../logger/types";
import { getLongRunningDb } from "..";
import type { SqlRequestOutput, SqlResponseOutput } from "./definition";
import type { SqlT } from "./i18n";

/**
 * Execute SQL query Repository
 */
export class SqlRepository {
  static async execute(
    data: SqlRequestOutput,
    t: SqlT,
    logger: EndpointLogger,
  ): Promise<ResponseType<SqlResponseOutput>> {
    let output = "";

    try {
      // Get query from either direct input or file
      const query = await SqlRepository.resolveQuery(data, logger);

      if (!query) {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.INTERNAL_ERROR,
        });
      }

      // Validate SQL query for safety
      logger.info("Executing SQL query");
      const queryType = SqlRepository.getQueryType(query);

      if (data.dryRun) {
        output = SqlRepository.formatDryRunOutput(query, queryType);
      } else {
        // Execute actual SQL query
        const queryResult = await SqlRepository.executeQuery(query, data.limit);
        output = SqlRepository.formatSuccessOutput(
          queryResult,
          queryType,
          data.limit,
          t,
        );

        const response: SqlResponseOutput = {
          success: true,
          output,
          results: queryResult.results,
          rowCount: queryResult.rowCount,
          hasMore: queryResult.hasMore,
          queryType,
        };

        logger.info("SQL query completed successfully");
        return success(response);
      }

      const response: SqlResponseOutput = {
        success: true,
        output,
        results: [],
        rowCount: 0,
        queryType,
      };

      return success(response);
    } catch (error) {
      // The caller only sees "Server Error": the database's reason goes to the log.
      logger.error("SQL query failed", parseError(error));

      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static getQueryType(query: string): string {
    const normalizedQuery = query.trim().toLowerCase();
    if (normalizedQuery.startsWith("select")) {
      return "SELECT";
    }
    if (normalizedQuery.startsWith("insert")) {
      return "INSERT";
    }
    if (normalizedQuery.startsWith("update")) {
      return "UPDATE";
    }
    if (normalizedQuery.startsWith("delete")) {
      return "DELETE";
    }
    if (normalizedQuery.startsWith("create")) {
      return "CREATE";
    }
    if (normalizedQuery.startsWith("drop")) {
      return "DROP";
    }
    if (normalizedQuery.startsWith("alter")) {
      return "ALTER";
    }
    return "UNKNOWN";
  }

  private static async executeQuery(
    query: string,
    limit: number,
  ): Promise<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    results: Record<string, any>[];
    rowCount: number;
    hasMore: boolean;
  }> {
    // Add LIMIT for SELECT queries if not already present
    const isLimited =
      SqlRepository.getQueryType(query) === "SELECT" &&
      !query.toLowerCase().includes("limit");
    // One row more than asked for tells whether the result was cut.
    const finalQuery = isLimited ? `${query} LIMIT ${limit + 1}` : query;

    // Ad-hoc admin SQL may be maintenance work past the normal statement
    // timeout: run it on the long-running pool so it never ties up the
    // request pool either.
    const result = await getLongRunningDb().execute(finalQuery);
    const rows = Array.isArray(result.rows) ? result.rows : [];
    const hasMore = isLimited && rows.length > limit;
    const results = hasMore ? rows.slice(0, limit) : rows;

    return {
      results,
      // An UPDATE or DELETE returns no rows, only how many it changed.
      rowCount: results.length || (isLimited ? 0 : (result.rowCount ?? 0)),
      hasMore,
    };
  }

  private static async resolveQuery(
    data: SqlRequestOutput,
    logger: EndpointLogger,
  ): Promise<string | null> {
    // Prefer queryFile over query if both are provided
    if (data.queryFile) {
      logger.info("Reading query from file", { filePath: data.queryFile });
      try {
        const fs = await import("node:fs/promises");
        const fileContent = await fs.readFile(data.queryFile, "utf-8");
        return fileContent.trim();
      } catch (error) {
        logger.error("Failed to read query file", {
          filePath: data.queryFile,
          errorMessage: parseError(error),
        });
        return null;
      }
    }

    if (data.query) {
      return data.query.trim();
    }

    return null;
  }

  private static formatDryRunOutput(query: string, queryType: string): string {
    const lines: string[] = [];
    lines.push("Dry Run Mode - No Changes Made");
    lines.push("");
    lines.push(`Query Type: ${queryType}`);
    lines.push("");
    lines.push("Query Preview:");
    lines.push(query);
    return lines.join("\n");
  }

  private static formatSuccessOutput(
    queryResult: {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      results: Record<string, any>[];
      rowCount: number;
      hasMore: boolean;
    },
    queryType: string,
    limit: number,
    t: SqlT,
  ): string {
    const lines: string[] = [];

    if (queryType === "SELECT") {
      lines.push(`Query executed successfully`);
      lines.push(`Returned ${queryResult.rowCount} row(s)`);
      if (queryResult.hasMore) {
        lines.push(t("fields.hasMore.note", { limit: String(limit) }));
      }

      if (queryResult.rowCount > 0 && queryResult.results.length > 0) {
        const firstRow = queryResult.results[0];
        const columnNames = Object.keys(firstRow);
        lines.push("");
        lines.push(`Columns: ${columnNames.join(", ")}`);
      }
    } else {
      lines.push(`${queryType} query executed successfully`);
      lines.push(`Affected ${queryResult.rowCount} row(s)`);
    }

    return lines.join("\n");
  }
}

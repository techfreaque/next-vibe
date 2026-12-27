import "server-only";

import type { ToolExecutionContext } from "next-vibe/core/execution-context";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import {
  markHttpRefusalReported,
  withRouteFailureSource,
} from "next-vibe/logger/security-event";

import { normalizePath, normalizeToCanonicalPath } from "../repository";
import type {
  CortexProposeRequestOutput,
  CortexProposeResponseOutput,
} from "./definition";
import type { CortexProposeT } from "./i18n";

export class CortexProposeRepository {
  /**
   * Runs once the user has pressed approve. The stored result is the approval:
   * the store reads it back (change-scope.ts), so it also counts after a new
   * run and on another server.
   */
  static approve({
    data,
    locale,
    toolExecutionContext,
    t,
  }: {
    data: CortexProposeRequestOutput;
    locale: CountryLanguage;
    toolExecutionContext: ToolExecutionContext;
    t: CortexProposeT;
  }): ResponseType<CortexProposeResponseOutput> {
    if (toolExecutionContext.isConfirmedReExecution !== true) {
      const refusal = withRouteFailureSource(
        fail({
          message: t("post.notConfirmed"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        }),
        "handler-result",
        "cortex-propose-not-confirmed",
      );
      markHttpRefusalReported(refusal);
      return refusal;
    }
    return success({
      approved: data.changes.map(({ path, action }) => ({
        path: normalizeToCanonicalPath(normalizePath(path), locale),
        action,
      })),
      note: t("post.response.note.text"),
    });
  }
}

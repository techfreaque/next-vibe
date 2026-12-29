/**
 * Time Off Request Cancel Repository
 * Thin entry point; the status rules live in ../../actions.ts.
 */

import "server-only";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import type { EndpointLogger } from "next-vibe/logger/types";

import { changeRequestStatus } from "../../shared/actions";
import type { TimeOffRequestCancelResponseOutput } from "./definition";

export class TimeOffRequestCancelRepository {
  static async cancelRequest(
    requestId: string,
    decisionNote: string | undefined,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TimeOffRequestCancelResponseOutput>> {
    return changeRequestStatus(
      "cancel",
      requestId,
      decisionNote,
      userId,
      logger,
      locale,
    );
  }
}

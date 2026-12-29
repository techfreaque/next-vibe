import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import {
  type UserPermissionRoleValue,
  UserRole,
} from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { RefundNoticeT } from "../i18n";
import { listNoticeProblems } from "../problems";
import type definition from "./definition";

export class RefundNoticeRecordRepository {
  static async get(
    id: string,
    roles: readonly (typeof UserPermissionRoleValue)[],
    logger: EndpointLogger,
    t: RefundNoticeT,
  ): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
    const missing = fail({
      message: t("errors.missing"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
    if (!roles.includes(UserRole.ADMIN)) {
      return missing;
    }
    try {
      const [row] = await listNoticeProblems(new Date(), id);
      return row
        ? success({
            caseId: row.caseId,
            reason: row.reason,
            since: row.since.toISOString(),
          })
        : missing;
    } catch (error) {
      logger.error("Reading a refund notice failed", parseError(error));
      return fail({
        message: t("errors.failed"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

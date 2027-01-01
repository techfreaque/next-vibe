import "server-only";

import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import { withRouteFailureSource } from "next-vibe/logger/security-event";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import type {
  ProtectiveRefundRequest,
  ProtectiveRefundResponse,
} from "./definition";
import { runProtectiveRefund } from "./engine";
import type { ProtectiveRefundT } from "./i18n";
import { maybeSendCompletedProtectiveRefund } from "./send-mail";

const paymentIdsSchema = z.array(z.uuid()).min(1);

export async function executeProtectiveRefund(
  data: ProtectiveRefundRequest,
  actor: JwtPrivatePayloadType,
  logger: EndpointLogger,
  t: ProtectiveRefundT,
): Promise<ResponseType<ProtectiveRefundResponse>> {
  if (!actor.roles.includes(UserRole.ADMIN)) {
    return fail({
      message: t("validation"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  const paymentIds = paymentIdsSchema.safeParse(
    data.paymentIds?.split(/[\s,]+/u).filter(Boolean),
  );
  const selectedFields = {
    selectsAccount: Boolean(data.userId),
    selectsPayments: Boolean(data.paymentIds),
    selectsCase: Boolean(data.caseId),
  };
  const fieldCount = Object.values(selectedFields).filter(Boolean).length;
  if (
    fieldCount !== 1 ||
    (selectedFields.selectsPayments && !paymentIds.success)
  ) {
    return withRouteFailureSource(
      fail({
        message: t("validation"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      "handler-result",
      fieldCount !== 1
        ? "protective-refund-scope-count"
        : "protective-refund-invalid-payment-ids",
      selectedFields,
    );
  }
  if (!data.caseId && !data.reason) {
    return withRouteFailureSource(
      fail({
        message: t("reasonMissing"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      }),
      "handler-result",
      "protective-refund-reason-missing",
      selectedFields,
    );
  }
  const result = await runProtectiveRefund(
    {
      actorUserId: actor.id,
      reason: data.reason,
      scope: data.caseId
        ? { kind: "case", caseId: data.caseId }
        : data.userId
          ? { kind: "user", userId: data.userId }
          : { kind: "payments", paymentIds: paymentIds.data ?? [] },
    },
    logger,
  );
  if (!result.success) {
    return result;
  }
  const { caseId, payments, complete } = result.data;
  const notice = await maybeSendCompletedProtectiveRefund(result.data, logger);
  return success({ refundCaseId: caseId, complete, payments, notice });
}

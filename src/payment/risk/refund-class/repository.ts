import "server-only";

import { and, eq, inArray, sql } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { UserRole } from "next-vibe/identity/roles/enum";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { paymentRefunds } from "../../db";
import { RefundStatus } from "../../enum";
import type { RefundClassRequest, RefundClassResponse } from "./definition";
import type { RefundClassT } from "./i18n";

const paymentIdList = z.array(z.uuid()).min(1).max(50);

export function parsePaymentIds(raw: string): string[] | null {
  const parsed = paymentIdList.safeParse(
    raw.split(/[\s,;]+/u).filter((part) => part.length > 0),
  );
  return parsed.success ? [...new Set(parsed.data)] : null;
}

/**
 * Classifies the succeeded refunds of the given payments as protective.
 * Refunds issued in a provider dashboard arrive by webhook without intent, so
 * this is how an admin tells books, refund-spike alerts and the risk ledger
 * that the refund stopped fraud. Finance ingest re-reads the flag on its next
 * pull of the window (`metadata.source = 'protective'`).
 */
export async function markRefundsProtective(
  input: RefundClassRequest,
  actor: JwtPrivatePayloadType,
  logger: EndpointLogger,
  t: RefundClassT,
): Promise<ResponseType<RefundClassResponse>> {
  if (!actor.roles.includes(UserRole.ADMIN)) {
    return fail({
      message: t("errors.forbidden"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  const paymentIds = parsePaymentIds(input.paymentIds);
  if (!paymentIds) {
    return fail({
      message: t("errors.validation"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  try {
    const result = await db.transaction(async (tx) => {
      const refunds = await tx
        .select({
          id: paymentRefunds.id,
          protective: sql<boolean>`coalesce(${paymentRefunds.metadata}->>'source' = 'protective', false)`,
        })
        .from(paymentRefunds)
        .where(
          and(
            inArray(paymentRefunds.transactionId, paymentIds),
            eq(paymentRefunds.status, RefundStatus.SUCCEEDED),
          ),
        )
        .for("update");
      const open = refunds.filter((refund) => !refund.protective);
      if (open.length > 0) {
        await tx
          .update(paymentRefunds)
          .set({
            metadata: sql`coalesce(${paymentRefunds.metadata}, '{}'::jsonb) || ${JSON.stringify(
              {
                source: "protective",
                markedBy: actor.id,
                markedAt: new Date().toISOString(),
                markedReason: input.reason,
              },
            )}::jsonb`,
            updatedAt: new Date(),
          })
          .where(
            inArray(
              paymentRefunds.id,
              open.map((refund) => refund.id),
            ),
          );
      }
      return {
        marked: open.length,
        alreadyMarked: refunds.length - open.length,
      };
    });
    if (result.marked + result.alreadyMarked === 0) {
      return fail({
        message: t("errors.missing"),
        errorType: ErrorResponseTypes.NOT_FOUND,
      });
    }
    return success(result);
  } catch (error) {
    logger.error("Marking refunds protective failed", parseError(error));
    return fail({
      message: t("errors.failed"),
      errorType: ErrorResponseTypes.INTERNAL_ERROR,
    });
  }
}

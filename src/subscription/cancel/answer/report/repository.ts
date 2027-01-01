import "server-only";

import { and, eq, isNotNull, isNull, sql } from "drizzle-orm";
import {
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { sendOperatorAlert } from "@/subscription/cancellation";
import { subscriptions } from "@/subscription/db";
import { CancellationTrigger } from "@/subscription/enum";

import { subscriptionCancellations } from "../db";
import type { CancellationReportResponseOutput } from "./definition";

/** Time to answer before the operators hear about a cancellation. */
export const ANSWER_TIME_MS = 15 * 60_000;
/** A cancellation from before the answers had a table is not news. */
const REPORT_MAX_AGE_MS = 7 * 86_400_000;

export class CancellationReportRepository {
  /**
   * One operator mail per cancellation a customer asked for, with the answer in
   * it. A later answer sends it again. A plan that was kept in the meantime was
   * a tap by mistake and needs no mail.
   */
  static async run(
    logger: EndpointLogger,
    now: Date = new Date(),
  ): Promise<ResponseType<CancellationReportResponseOutput>> {
    const lastNews = sql`greatest(${subscriptionCancellations.canceledAt}, ${subscriptionCancellations.answeredAt})`;
    const waiting = await db
      .select({ id: subscriptionCancellations.id, subscription: subscriptions })
      .from(subscriptionCancellations)
      .innerJoin(
        subscriptions,
        eq(subscriptions.id, subscriptionCancellations.subscriptionId),
      )
      .where(
        and(
          isNull(subscriptionCancellations.reportedAt),
          isNull(subscriptionCancellations.closedAt),
          isNotNull(subscriptionCancellations.userId),
          eq(
            subscriptions.cancellationTrigger,
            CancellationTrigger.CUSTOMER_REQUEST,
          ),
          sql`${lastNews} <= ${new Date(now.getTime() - ANSWER_TIME_MS).toISOString()}::timestamptz`,
          sql`${lastNews} > ${new Date(now.getTime() - REPORT_MAX_AGE_MS).toISOString()}::timestamptz`,
        ),
      );
    let reported = 0;
    for (const { id, subscription } of waiting) {
      const [answer] = await db
        .update(subscriptionCancellations)
        .set({ reportedAt: now })
        .where(
          and(
            eq(subscriptionCancellations.id, id),
            isNull(subscriptionCancellations.reportedAt),
          ),
        )
        .returning();
      if (!answer) {
        continue;
      }
      let sent = false;
      try {
        sent = await sendOperatorAlert(
          subscription,
          logger,
          now,
          null,
          null,
          answer,
        );
      } catch (error) {
        logger.error("Cancellation alert failed", {
          error: parseError(error),
          subscriptionId: subscription.id,
        });
      }
      if (sent) {
        reported += 1;
      } else {
        await db
          .update(subscriptionCancellations)
          .set({ reportedAt: null })
          .where(
            and(
              eq(subscriptionCancellations.id, id),
              eq(subscriptionCancellations.reportedAt, now),
            ),
          );
      }
    }
    return success({ sent: reported });
  }
}

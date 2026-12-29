import "server-only";

import { and, asc, eq, inArray, lte, sql } from "drizzle-orm";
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
import { Platform } from "next-vibe/platforms/platforms";

import { companies } from "@/companies/db";

import { paymentBills } from "../../db";
import { scopedTranslation } from "../list/i18n";
import {
  billDuplicateReportSchema,
  type ScheduledBillDuplicateReport,
} from "../shared/duplicate-types";
import { readBillDuplicates } from "../shared/duplicates";
import { billDuplicateReviewQueue } from "./db";
import type { BillDuplicateReviewRun } from "./definition";

export class BillDuplicateReviewRepository {
  private static readonly batchSize = 10;
  private static readonly savedPairs = 25;

  static async runFromCron(
    platform: Platform,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<BillDuplicateReviewRun>> {
    if (platform !== Platform.CRON) {
      return fail({
        message: scopedTranslation
          .scopedT(locale)
          .t("get.errors.forbidden.title"),
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
    return await this.runDue(logger, locale);
  }

  static async runDue(
    logger: EndpointLogger,
    locale: CountryLanguage,
    now = new Date(),
  ): Promise<ResponseType<BillDuplicateReviewRun>> {
    const { t } = scopedTranslation.scopedT(locale);
    const queue = billDuplicateReviewQueue;
    try {
      // Discover existing bills from all intake paths. Only this internal task
      // enqueues scans. Each review query receives one claimed company ID.
      await db.execute(sql`
        insert into ${queue} (company_id, due_at)
        select distinct ${paymentBills.companyId}, ${now.toISOString()}::timestamptz
        from ${paymentBills}
        join ${companies} on ${companies.id} = ${paymentBills.companyId} and ${companies.isActive}
        where not exists (
          select 1 from ${queue} where ${queue.companyId} = ${paymentBills.companyId}
        )
        on conflict (company_id) do nothing
      `);
      const due = await db
        .select({ companyId: queue.companyId })
        .from(queue)
        .innerJoin(
          companies,
          and(eq(companies.id, queue.companyId), eq(companies.isActive, true)),
        )
        .where(lte(queue.dueAt, now))
        .orderBy(asc(queue.dueAt), asc(queue.companyId))
        .limit(this.batchSize);
      let reviewed = 0;
      let failed = false;
      for (const { companyId } of due) {
        try {
          if (await this.reviewCompany(companyId, now)) {
            reviewed++;
          }
        } catch (error) {
          failed = true;
          logger.error(
            "Recurring supplier bill review failed for a queued company",
            parseError(error),
          );
        }
      }
      return failed
        ? fail({
            message: t("get.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          })
        : success({ reviewed });
    } catch (error) {
      logger.error(
        "Recurring supplier bill review queue failed",
        parseError(error),
      );
      return fail({
        message: t("get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  private static async reviewCompany(
    companyId: string,
    now: Date,
  ): Promise<boolean> {
    const queue = billDuplicateReviewQueue;
    return await db.transaction(async (tx) => {
      const [claim] = await tx
        .select({ companyId: queue.companyId })
        .from(queue)
        .innerJoin(
          companies,
          and(eq(companies.id, queue.companyId), eq(companies.isActive, true)),
        )
        .where(and(eq(queue.companyId, companyId), lte(queue.dueAt, now)))
        .for("update", { of: queue, skipLocked: true });
      if (!claim) {
        return false;
      }

      const report = await readBillDuplicates(tx, {
        companyId: claim.companyId,
        limit: this.savedPairs,
      });
      const dueAt = new Date(now);
      dueAt.setUTCDate(dueAt.getUTCDate() + 1);
      await tx
        .update(queue)
        .set({ reviewedAt: now, dueAt, report })
        .where(eq(queue.companyId, claim.companyId));
      return true;
    });
  }

  // Call only after the bill list has authorized company management.
  static async read(
    companyId: string,
  ): Promise<ScheduledBillDuplicateReport | undefined> {
    const [row] = await db
      .select({
        report: billDuplicateReviewQueue.report,
        reviewedAt: billDuplicateReviewQueue.reviewedAt,
      })
      .from(billDuplicateReviewQueue)
      .where(eq(billDuplicateReviewQueue.companyId, companyId))
      .limit(1);
    const report = billDuplicateReportSchema.safeParse(row?.report);
    if (!row?.reviewedAt || !report.success) {
      return undefined;
    }

    const { pairs, hasMore } = report.data;
    const ids = [
      ...new Set(pairs.flatMap(({ first, second }) => [first.id, second.id])),
    ];
    const records =
      ids.length > 0
        ? await db
            .select({ id: paymentBills.id })
            .from(paymentBills)
            .where(
              and(
                eq(paymentBills.companyId, companyId),
                inArray(paymentBills.id, ids),
              ),
            )
        : [];
    const scope = new Set(records.map(({ id }) => id));
    return {
      reviewedAt: row.reviewedAt.toISOString(),
      pairs: pairs.filter(
        ({ first, second }) => scope.has(first.id) && scope.has(second.id),
      ),
      hasMore,
    };
  }
}

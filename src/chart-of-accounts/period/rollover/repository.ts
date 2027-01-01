/**
 * Chart of Accounts - Period Rollover Repository
 * Opens the following accounting period before the latest one ends, so that a
 * new year needs nobody to remember it.
 */

import "server-only";

import { desc, eq } from "drizzle-orm";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";

import { accountingPeriods } from "../../db";
import { lockLedgerCompany } from "../../shared/ledger-write";
import type {
  CoaPeriodRolloverRequestOutput,
  CoaPeriodRolloverResponseOutput,
} from "./definition";
import type { CoaPeriodRolloverT } from "./i18n";
import { periodsToOpen } from "./policy";

export class CoaPeriodRolloverRepository {
  static async run(
    data: CoaPeriodRolloverRequestOutput,
    logger: EndpointLogger,
    t: CoaPeriodRolloverT,
    now: Date = new Date(),
  ): Promise<ResponseType<CoaPeriodRolloverResponseOutput>> {
    const opened: CoaPeriodRolloverResponseOutput["opened"] = [];
    let failedCount = 0;
    const active = await db
      .selectDistinct({ id: companies.id, name: companies.name })
      .from(companies)
      .innerJoin(
        accountingPeriods,
        eq(accountingPeriods.companyId, companies.id),
      )
      .where(eq(companies.isActive, true));

    for (const company of active) {
      try {
        const periods = await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, company.id);
          const [latest, previous] = await tx
            .select()
            .from(accountingPeriods)
            .where(eq(accountingPeriods.companyId, company.id))
            .orderBy(desc(accountingPeriods.endDate))
            .limit(2);
          const due = latest ? periodsToOpen(latest, previous, now) : [];
          if (due.length > 0 && !data.dryRun) {
            await tx
              .insert(accountingPeriods)
              .values(
                due.map((period) => ({ companyId: company.id, ...period })),
              );
          }
          return due;
        });
        for (const period of periods) {
          opened.push({
            companyName: company.name,
            name: period.name,
            startDate: period.startDate.toISOString().slice(0, 10),
            endDate: period.endDate.toISOString().slice(0, 10),
          });
          if (!data.dryRun) {
            logger.info("Accounting period opened ahead of time", {
              companyId: company.id,
              name: period.name,
            });
          }
        }
      } catch (error) {
        failedCount++;
        logger.error("The next accounting period could not be opened", {
          companyId: company.id,
          error: parseError(error),
        });
      }
    }

    if (failedCount > 0 && failedCount === active.length) {
      return fail({
        message: t("post.errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
    return success({ opened, failedCount, dryRunApplied: data.dryRun });
  }
}

/** Finds one recurring invoice and checks that the caller may see or change it. */

import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import type { CompanyMember } from "@/companies/db";
import { CompanyAuthRepository } from "@/companies/repository";
import { recurringInvoiceSchedules } from "@/payment/db";

import { scopedTranslation } from "../i18n";

export async function openRecurringSchedule(
  scheduleId: string,
  userId: string,
  minimumRole: CompanyMember["role"],
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<
  ResponseType<{
    schedule: typeof recurringInvoiceSchedules.$inferSelect;
    member: CompanyMember;
  }>
> {
  const [schedule] = await db
    .select()
    .from(recurringInvoiceSchedules)
    .where(eq(recurringInvoiceSchedules.id, scheduleId))
    .limit(1);
  if (!schedule) {
    return fail({
      message: scopedTranslation.scopedT(locale).t("errors.notFound.title"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  const member = await CompanyAuthRepository.requireMember(
    userId,
    schedule.companyId,
    minimumRole,
    logger,
    locale,
  );
  return member.success ? success({ schedule, member: member.data }) : member;
}

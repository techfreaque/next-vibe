/** What a recurring invoice says: checked the same way for a new and an edited one. */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import type { UserRoleValue } from "next-vibe/identity/roles/enum";

import {
  type LedgerTransaction,
  lockLedgerCompany,
} from "@/chart-of-accounts/shared/ledger-write";
import type { CompanyMember } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { resolveDocumentCustomer } from "@/contacts/partner/shared/document-customer";
import {
  companyPaymentSettings,
  recurringInvoiceSchedules,
} from "@/payment/db";
import { DEFAULT_PAYMENT_DAYS } from "@/payment/payment-terms/schedule";

import { prepareInvoiceDraft } from "../../shared/draft";
import type { RecurringCreateRequest } from "../create/definition";
import {
  type RecurringDelivery,
  RecurringStatus,
  type RecurringStatusValue,
} from "../enum";
import { scopedTranslation } from "../i18n";
import { billingDay, todayIso } from "./schedule-math";

type Schedule = typeof recurringInvoiceSchedules.$inferSelect;
type ScheduleValues = typeof recurringInvoiceSchedules.$inferInsert;

export type RecurringScheduleInput = Omit<
  RecurringCreateRequest,
  "companyId" | "isEnabled"
>;

export async function prepareRecurringSchedule(
  tx: LedgerTransaction,
  {
    companyId,
    userId,
    callerRoles,
    data,
    saved,
    locale,
  }: {
    companyId: string;
    userId: string;
    callerRoles: readonly UserRoleValue[];
    data: RecurringScheduleInput;
    saved?: Pick<Schedule, "nextRunDate" | "anchorDay">;
    locale: CountryLanguage;
  },
): Promise<
  ResponseType<
    Omit<ScheduleValues, "companyId" | "isEnabled" | "createdByUserId">
  >
> {
  const { t } = scopedTranslation.scopedT(locale);
  const invalid = (message: ReturnType<typeof t>): ReturnType<typeof fail> =>
    fail({ message, errorType: ErrorResponseTypes.VALIDATION_ERROR });

  const keepsDate = data.nextRunDate === saved?.nextRunDate;
  if (!keepsDate && data.nextRunDate < todayIso()) {
    return invalid(t("errors.pastDate"));
  }
  if (data.endDate && data.endDate < data.nextRunDate) {
    return invalid(t("errors.endBeforeStart"));
  }
  const customer = await resolveDocumentCustomer(tx, data.partnerId, companyId);
  if (!customer) {
    return invalid(t("errors.customerMissing"));
  }
  if (data.delivery === "ISSUE_AND_EMAIL" && !customer.email) {
    return invalid(t("errors.customerEmail", { name: customer.name }));
  }
  // The same rules as an invoice written today, so the first run cannot fail
  // on something that could have been said while typing.
  const company = await lockLedgerCompany(tx, companyId);
  const draft = await prepareInvoiceDraft(tx, {
    companyId,
    companyCurrency: company?.currency,
    userId,
    callerRoles,
    data: {
      partnerId: customer.id,
      currency: data.currency,
      vatTreatment: data.vatTreatment,
      dueDate: new Date(`${data.nextRunDate}T00:00:00Z`),
      notes: data.notes,
      lineItems: data.lineItems,
    },
    locale,
  });
  if (!draft.success) {
    return draft;
  }
  const { values, lines } = draft.data;
  return success({
    title: data.title || lines[0].description.slice(0, 160),
    partnerId: customer.id,
    customerName: customer.name,
    customerEmail: customer.email,
    frequency: data.frequency,
    nextRunDate: data.nextRunDate,
    anchorDay: keepsDate
      ? (saved?.anchorDay ?? billingDay(data.nextRunDate))
      : billingDay(data.nextRunDate),
    endDate: data.endDate ?? null,
    dueDays:
      data.dueDays ?? customer.customerPaymentTermsDays ?? DEFAULT_PAYMENT_DAYS,
    currency: values.currency,
    vatTreatment: data.vatTreatment ?? null,
    notes: values.notes,
    lineTemplates: lines.map((line) => ({
      description: line.description,
      quantity: line.quantity,
      unitPrice: line.unitPrice,
      taxRate: line.taxRate,
      productId: line.productId,
    })),
    autoIssue: data.delivery !== "DRAFT",
    autoSendEmail: data.delivery === "ISSUE_AND_EMAIL",
  });
}

/**
 * Turns the company's recurring invoices on together with its first active
 * one. A company that switched them off while others are active keeps its
 * switch, or those would start too. Only a company admin may flip it.
 */
export async function switchOnWithFirstSchedule(
  tx: LedgerTransaction,
  {
    companyId,
    scheduleId,
    member,
  }: { companyId: string; scheduleId: string; member: CompanyMember },
): Promise<void> {
  if (
    member.role !== CompanyMemberRole.OWNER &&
    member.role !== CompanyMemberRole.ADMIN
  ) {
    return;
  }
  const [other] = await tx
    .select({ id: recurringInvoiceSchedules.id })
    .from(recurringInvoiceSchedules)
    .where(
      and(
        eq(recurringInvoiceSchedules.companyId, companyId),
        eq(recurringInvoiceSchedules.isEnabled, true),
        ne(recurringInvoiceSchedules.id, scheduleId),
      ),
    )
    .limit(1);
  if (other) {
    return;
  }
  const on = {
    recurringInvoicesEnabled: true,
    updatedByUserId: member.userId,
    updatedAt: new Date(),
  };
  await tx
    .insert(companyPaymentSettings)
    .values({ companyId, ...on })
    .onConflictDoUpdate({
      target: companyPaymentSettings.companyId,
      set: on,
    });
}

export function recurringStatus(
  schedule: Pick<Schedule, "isEnabled" | "nextRunDate" | "endDate">,
): RecurringStatusValue {
  if (schedule.endDate && schedule.nextRunDate > schedule.endDate) {
    return RecurringStatus.ENDED;
  }
  return schedule.isEnabled ? RecurringStatus.ACTIVE : RecurringStatus.PAUSED;
}

export function recurringDelivery(
  schedule: Pick<Schedule, "autoIssue" | "autoSendEmail">,
): RecurringDelivery {
  if (!schedule.autoIssue) {
    return "DRAFT";
  }
  return schedule.autoSendEmail ? "ISSUE_AND_EMAIL" : "ISSUE";
}

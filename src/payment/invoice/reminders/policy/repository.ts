import "server-only";

import { and, asc, desc, eq, isNull, sql } from "drizzle-orm";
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

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { normalizeCustomerEmail } from "@/payment/credit-control/calculator";
import { paymentInvoices } from "@/payment/db";

import {
  paymentInvoiceReminderDeliveries,
  paymentInvoiceReminderHolds,
  paymentInvoiceReminderPolicies,
} from "../db";
import { scopedTranslation } from "../i18n";
import { extractInvoiceNumber, runDueInvoiceReminders } from "../shared/engine";
import type {
  InvoiceReminderPolicyGetRequest,
  InvoiceReminderPolicyGetResponse,
  InvoiceReminderPolicyPostRequest,
  InvoiceReminderPolicyPostResponse,
} from "./definition";

export class InvoiceReminderPolicyRepository {
  static async getPolicy(
    userId: string,
    data: InvoiceReminderPolicyGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InvoiceReminderPolicyGetResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.VIEWER,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    const manageAuth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    const canManage = manageAuth.success;

    try {
      const [policyRows, holdRows, deliveryRows, previewSummary] =
        await Promise.all([
          db
            .select()
            .from(paymentInvoiceReminderPolicies)
            .where(eq(paymentInvoiceReminderPolicies.companyId, data.companyId))
            .orderBy(asc(paymentInvoiceReminderPolicies.customerEmail)),
          db
            .select({
              hold: paymentInvoiceReminderHolds,
              invoiceNumber: paymentInvoices.invoiceNumber,
              invoiceSequenceNumber: paymentInvoices.invoiceSequenceNumber,
              providerInvoiceId: paymentInvoices.providerInvoiceId,
            })
            .from(paymentInvoiceReminderHolds)
            .innerJoin(
              paymentInvoices,
              eq(paymentInvoices.id, paymentInvoiceReminderHolds.invoiceId),
            )
            .where(eq(paymentInvoiceReminderHolds.companyId, data.companyId))
            .orderBy(
              sql`${paymentInvoiceReminderHolds.releasedAt} IS NOT NULL`,
              desc(paymentInvoiceReminderHolds.createdAt),
            )
            .limit(100),
          db
            .select({
              delivery: paymentInvoiceReminderDeliveries,
              invoiceNumber: paymentInvoices.invoiceNumber,
              invoiceSequenceNumber: paymentInvoices.invoiceSequenceNumber,
              providerInvoiceId: paymentInvoices.providerInvoiceId,
            })
            .from(paymentInvoiceReminderDeliveries)
            .innerJoin(
              paymentInvoices,
              eq(
                paymentInvoices.id,
                paymentInvoiceReminderDeliveries.invoiceId,
              ),
            )
            .where(
              eq(paymentInvoiceReminderDeliveries.companyId, data.companyId),
            )
            .orderBy(desc(paymentInvoiceReminderDeliveries.createdAt))
            .limit(50),
          runDueInvoiceReminders({
            companyId: data.companyId,
            asOfDate: data.asOfDate,
            dryRun: true,
            logger,
            locale,
          }),
        ]);

      const companyDefault = policyRows.find((r) => r.customerEmail === null);
      const customerOverrides = policyRows
        .filter(
          (
            r,
          ): r is typeof r & {
            customerEmail: string;
          } => r.customerEmail !== null,
        )
        .map((r) => ({
          id: r.id,
          customerEmail: r.customerEmail,
          enabled: r.enabled,
          excluded: r.excluded,
          preDueDays: r.preDueDays,
          stage1Days: r.stage1Days,
          stage2Days: r.stage2Days,
          stage3Days: r.stage3Days,
          customStage1Text: r.customStage1Text,
          customStage2Text: r.customStage2Text,
          customStage3Text: r.customStage3Text,
          updatedAt: r.updatedAt.toISOString(),
        }));

      return success({
        selectedCompanyId: data.companyId,
        canManage,
        policy: {
          enabled: companyDefault?.enabled ?? false,
          excluded: companyDefault?.excluded ?? false,
          preDueDays: companyDefault?.preDueDays ?? null,
          stage1Days: companyDefault?.stage1Days ?? 7,
          stage2Days: companyDefault?.stage2Days ?? 14,
          stage3Days: companyDefault?.stage3Days ?? 30,
          customStage1Text: companyDefault?.customStage1Text ?? null,
          customStage2Text: companyDefault?.customStage2Text ?? null,
          customStage3Text: companyDefault?.customStage3Text ?? null,
          updatedAt: companyDefault?.updatedAt.toISOString() ?? null,
        },
        customerOverrides,
        holds: holdRows.map((row) => ({
          id: row.hold.id,
          invoiceId: row.hold.invoiceId,
          invoiceNumber: extractInvoiceNumber({
            invoiceNumber: row.invoiceNumber,
            invoiceSequenceNumber: row.invoiceSequenceNumber,
            providerInvoiceId: row.providerInvoiceId,
          }),
          reason: row.hold.reason,
          note: row.hold.note,
          createdAt: row.hold.createdAt.toISOString(),
          releasedAt: row.hold.releasedAt?.toISOString() ?? null,
        })),
        recentDeliveries: deliveryRows.map((row) => ({
          id: row.delivery.id,
          invoiceId: row.delivery.invoiceId,
          invoiceNumber: extractInvoiceNumber({
            invoiceNumber: row.invoiceNumber,
            invoiceSequenceNumber: row.invoiceSequenceNumber,
            providerInvoiceId: row.providerInvoiceId,
          }),
          stage: row.delivery.stage,
          status: row.delivery.status,
          stopReason: row.delivery.stopReason,
          recipientEmail: row.delivery.recipientEmail,
          openAmount: row.delivery.openAmount,
          currency: row.delivery.currency,
          paymentReference: row.delivery.paymentReference,
          paymentUrl: row.delivery.paymentUrl,
          attemptCount: row.delivery.attemptCount,
          lastError: row.delivery.lastError,
          scheduledForDate: row.delivery.scheduledForDate,
          sentAt: row.delivery.sentAt?.toISOString() ?? null,
          createdAt: row.delivery.createdAt.toISOString(),
        })),
        upcomingPreview: previewSummary.items.map((item) => ({
          invoiceId: item.invoiceId,
          invoiceNumber: item.invoiceNumber,
          recipientEmail: item.recipientEmail,
          dueDate: item.dueDate,
          daysOverdue: item.daysOverdue,
          openAmount: item.openAmount,
          currency: item.currency,
          stage: item.stage,
          status: item.status,
          stopReason: item.stopReason,
        })),
      });
    } catch (error) {
      logger.error(
        "Failed to read invoice payment reminder policy",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async updatePolicy(
    userId: string,
    data: InvoiceReminderPolicyPostRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<InvoiceReminderPolicyPostResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      if (
        data.action === "save_policy" ||
        data.action === "upsert_customer_override"
      ) {
        if (
          !(
            data.stage1Days < data.stage2Days &&
            data.stage2Days < data.stage3Days
          )
        ) {
          return fail({
            message: t("policy.stageOrderInvalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
      }

      if (data.action === "save_policy") {
        await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);
          const [existing] = await tx
            .select({ id: paymentInvoiceReminderPolicies.id })
            .from(paymentInvoiceReminderPolicies)
            .where(
              and(
                eq(paymentInvoiceReminderPolicies.companyId, data.companyId),
                isNull(paymentInvoiceReminderPolicies.customerEmail),
              ),
            )
            .limit(1);

          const payload = {
            enabled: data.enabled,
            excluded: data.excluded,
            preDueDays:
              data.preDueDays && data.preDueDays > 0 ? data.preDueDays : null,
            stage1Days: data.stage1Days,
            stage2Days: data.stage2Days,
            stage3Days: data.stage3Days,
            customStage1Text: data.customStage1Text?.trim() || null,
            customStage2Text: data.customStage2Text?.trim() || null,
            customStage3Text: data.customStage3Text?.trim() || null,
            updatedByUserId: userId,
            updatedAt: new Date(),
          };

          if (existing) {
            await tx
              .update(paymentInvoiceReminderPolicies)
              .set(payload)
              .where(eq(paymentInvoiceReminderPolicies.id, existing.id));
          } else {
            await tx.insert(paymentInvoiceReminderPolicies).values({
              companyId: data.companyId,
              customerEmail: null,
              ...payload,
            });
          }
        });
        return success({ saved: true, actionPerformed: data.action });
      }

      if (data.action === "upsert_customer_override") {
        const normalizedEmail = normalizeCustomerEmail(data.customerEmail);
        if (!normalizedEmail) {
          return fail({
            message: t("policy.customerEmailRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }

        await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);
          const [existing] = await tx
            .select({ id: paymentInvoiceReminderPolicies.id })
            .from(paymentInvoiceReminderPolicies)
            .where(
              and(
                eq(paymentInvoiceReminderPolicies.companyId, data.companyId),
                eq(
                  paymentInvoiceReminderPolicies.customerEmail,
                  normalizedEmail,
                ),
              ),
            )
            .limit(1);

          const payload = {
            enabled: data.excluded ? false : data.enabled,
            excluded: data.excluded,
            preDueDays:
              data.preDueDays && data.preDueDays > 0 ? data.preDueDays : null,
            stage1Days: data.stage1Days,
            stage2Days: data.stage2Days,
            stage3Days: data.stage3Days,
            customStage1Text: data.customStage1Text?.trim() || null,
            customStage2Text: data.customStage2Text?.trim() || null,
            customStage3Text: data.customStage3Text?.trim() || null,
            updatedByUserId: userId,
            updatedAt: new Date(),
          };

          if (existing) {
            await tx
              .update(paymentInvoiceReminderPolicies)
              .set(payload)
              .where(eq(paymentInvoiceReminderPolicies.id, existing.id));
          } else {
            await tx.insert(paymentInvoiceReminderPolicies).values({
              companyId: data.companyId,
              customerEmail: normalizedEmail,
              ...payload,
            });
          }
        });
        return success({ saved: true, actionPerformed: data.action });
      }

      if (data.action === "delete_customer_override") {
        const normalizedEmail = normalizeCustomerEmail(data.customerEmail);
        if (!normalizedEmail) {
          return fail({
            message: t("policy.customerEmailRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        await db
          .delete(paymentInvoiceReminderPolicies)
          .where(
            and(
              eq(paymentInvoiceReminderPolicies.companyId, data.companyId),
              eq(paymentInvoiceReminderPolicies.customerEmail, normalizedEmail),
            ),
          );
        return success({ saved: true, actionPerformed: data.action });
      }

      if (data.action === "set_hold" || data.action === "release_hold") {
        if (!data.invoiceId) {
          return fail({
            message: t("policy.invoiceIdRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const invoiceId = data.invoiceId;
        const [invoice] = await db
          .select({
            id: paymentInvoices.id,
            companyId: paymentInvoices.companyId,
          })
          .from(paymentInvoices)
          .where(
            and(
              eq(paymentInvoices.id, invoiceId),
              eq(paymentInvoices.companyId, data.companyId),
            ),
          )
          .limit(1);

        if (!invoice) {
          return fail({
            message: t("policy.invoiceNotInCompany"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (data.action === "set_hold") {
          await db
            .insert(paymentInvoiceReminderHolds)
            .values({
              companyId: data.companyId,
              invoiceId,
              reason: data.holdReason,
              note: data.holdNote?.trim() || null,
              createdByUserId: userId,
              releasedAt: null,
            })
            .onConflictDoUpdate({
              target: paymentInvoiceReminderHolds.invoiceId,
              set: {
                companyId: data.companyId,
                reason: data.holdReason,
                note: data.holdNote?.trim() || null,
                createdByUserId: userId,
                releasedAt: null,
              },
            });
        } else {
          await db
            .update(paymentInvoiceReminderHolds)
            .set({ releasedAt: new Date() })
            .where(
              and(
                eq(paymentInvoiceReminderHolds.companyId, data.companyId),
                eq(paymentInvoiceReminderHolds.invoiceId, invoiceId),
                isNull(paymentInvoiceReminderHolds.releasedAt),
              ),
            );
        }

        return success({ saved: true, actionPerformed: data.action });
      }

      return fail({
        message: t("errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    } catch (error) {
      logger.error(
        "Failed to update invoice payment reminder policy",
        parseError(error),
      );
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

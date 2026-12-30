import "server-only";

import { and, asc, desc, eq, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { SenseDashboardRepository } from "next-vibe/dataflow/dashboard/repository";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { getInvoiceOpenBalanceParts } from "@/finance/document-balance";
import { paymentInvoices } from "@/payment/db";
import { InvoiceStatus } from "@/payment/enum";

import {
  calculateDraftLateCharge,
  diffDaysUtc,
  formatCentsToMoney,
  parseMoneyToCents,
} from "../calculator";
import { invoiceLateChargeDrafts } from "../db";
import { scopedTranslation } from "../i18n";
import {
  LATE_CHARGE_LIST_LIMIT,
  type lateChargeDraftItemSchema,
} from "./[id]/shared/fields";
import type {
  LateChargesDashboardResponse,
  LateChargesGetRequest,
  LateChargesGetResponse,
  LateChargesPostRequest,
  LateChargesPostResponse,
} from "./definition";

function extractInvoiceNumber(row: {
  invoiceNumber: string | null;
  invoiceSequenceNumber: number | null;
  providerInvoiceId: string;
}): string {
  const explicit = row.invoiceNumber?.trim();
  if (explicit) {
    return explicit;
  }
  if (row.invoiceSequenceNumber !== null) {
    return `INV-${row.invoiceSequenceNumber}`;
  }
  return row.providerInvoiceId;
}

import { lateChargesDashboard } from "./layout";

export class CreditControlLateChargesRepository {
  static async openDashboard(
    data: LateChargesGetRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LateChargesDashboardResponse>> {
    const report = await this.listDrafts(user.id, data, logger, locale);
    if (!report.success) {
      return report;
    }
    const dashboard = await SenseDashboardRepository.open({
      actor: { user, locale },
      shipped: lateChargesDashboard,
      title: scopedTranslation.scopedT(locale).t("lateCharges.title"),
      companyId: data.companyId,
      canShare: report.data.canManage,
      sourceParams: {
        ...(data.invoiceId ? { lateChargeInvoiceId: data.invoiceId } : {}),
        ...(data.status ? { lateChargeStatus: data.status } : {}),
      },
      defaultSourceParams: {
        lateChargeAsOfDate: report.data.evaluatedAsOfDate,
      },
      period: data.period,
      editing: data.editing,
      logger,
    });
    return dashboard.success
      ? success({ ...report.data, ...dashboard.data })
      : dashboard;
  }

  static async listDrafts(
    userId: string,
    data: LateChargesGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LateChargesGetResponse>> {
    const result = await CreditControlLateChargesRepository.readDrafts(
      userId,
      data,
      logger,
      locale,
    );
    if (!result.success) {
      return result;
    }
    return success({
      ...result.data,
      drafts: result.data.drafts.map((draft) => ({
        id: draft.id,
        invoiceNumber: draft.invoiceNumber,
        asOfDate: draft.asOfDate,
        daysOverdue: draft.daysOverdue,
        currency: draft.currency,
        totalChargeAmount: draft.totalChargeAmount,
        status: draft.status,
      })),
    });
  }

  static async readDrafts(
    userId: string,
    data: LateChargesGetRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
    draftId?: string,
  ): Promise<
    ResponseType<
      Omit<LateChargesGetResponse, "drafts"> & {
        drafts: (typeof lateChargeDraftItemSchema)["_output"][];
      }
    >
  > {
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
    const asOfDate = data.asOfDate ?? new Date().toISOString().slice(0, 10);

    try {
      const balanceParts = getInvoiceOpenBalanceParts(db, data.companyId);

      const [draftRows, openInvoices] = await Promise.all([
        db
          .select({
            draft: invoiceLateChargeDrafts,
            invoiceNumber: paymentInvoices.invoiceNumber,
            invoiceSequenceNumber: paymentInvoices.invoiceSequenceNumber,
            providerInvoiceId: paymentInvoices.providerInvoiceId,
          })
          .from(invoiceLateChargeDrafts)
          .innerJoin(
            paymentInvoices,
            and(
              eq(paymentInvoices.id, invoiceLateChargeDrafts.invoiceId),
              eq(paymentInvoices.companyId, invoiceLateChargeDrafts.companyId),
            ),
          )
          .where(
            and(
              eq(invoiceLateChargeDrafts.companyId, data.companyId),
              draftId ? eq(invoiceLateChargeDrafts.id, draftId) : undefined,
              data.invoiceId
                ? eq(invoiceLateChargeDrafts.invoiceId, data.invoiceId)
                : undefined,
              data.status
                ? eq(invoiceLateChargeDrafts.status, data.status)
                : undefined,
            ),
          )
          .orderBy(desc(invoiceLateChargeDrafts.createdAt))
          .limit(draftId ? 1 : LATE_CHARGE_LIST_LIMIT),
        draftId
          ? []
          : db
              .select({
                id: paymentInvoices.id,
                invoiceNumber: paymentInvoices.invoiceNumber,
                invoiceSequenceNumber: paymentInvoices.invoiceSequenceNumber,
                providerInvoiceId: paymentInvoices.providerInvoiceId,
                currency: paymentInvoices.currency,
                dueDate: paymentInvoices.dueDate,
                openAmount: balanceParts.openAmount,
              })
              .from(paymentInvoices)
              .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
              .leftJoin(balanceParts.credits, balanceParts.creditJoin)
              .where(
                and(
                  eq(paymentInvoices.companyId, data.companyId),
                  eq(paymentInvoices.status, InvoiceStatus.OPEN),
                  data.invoiceId
                    ? eq(paymentInvoices.id, data.invoiceId)
                    : undefined,
                  sql`${paymentInvoices.amount} > 0`,
                  sql`${paymentInvoices.dueDate} IS NOT NULL`,
                ),
              )
              .orderBy(asc(paymentInvoices.dueDate))
              .limit(LATE_CHARGE_LIST_LIMIT),
      ]);

      let draftCount = 0;
      let approvedCount = 0;
      let waivedCount = 0;

      const drafts = draftRows.map((row) => {
        if (row.draft.status === "DRAFT") {
          draftCount += 1;
        } else if (row.draft.status === "APPROVED") {
          approvedCount += 1;
        } else if (row.draft.status === "WAIVED") {
          waivedCount += 1;
        }
        return {
          id: row.draft.id,
          invoiceId: row.draft.invoiceId,
          invoiceNumber: extractInvoiceNumber({
            invoiceNumber: row.invoiceNumber,
            invoiceSequenceNumber: row.invoiceSequenceNumber,
            providerInvoiceId: row.providerInvoiceId,
          }),
          asOfDate: row.draft.asOfDate,
          daysOverdue: row.draft.daysOverdue,
          principalAmount: row.draft.principalAmount,
          currency: row.draft.currency,
          regime: row.draft.regime,
          annualInterestRatePercent: row.draft.annualInterestRatePercent,
          dayCountBasis: row.draft.dayCountBasis,
          interestAmount: row.draft.interestAmount,
          flatRecoveryAmount: row.draft.flatRecoveryAmount,
          contractualPenaltyAmount: row.draft.contractualPenaltyAmount,
          totalChargeAmount: row.draft.totalChargeAmount,
          status: row.draft.status,
          note: row.draft.note,
          createdByUserId: row.draft.createdByUserId,
          createdAt: row.draft.createdAt.toISOString(),
        };
      });

      const overdueInvoices: Array<{
        invoiceId: string;
        invoiceNumber: string;
        dueDate: string;
        daysOverdue: number;
        openAmount: string;
        currency: string;
      }> = [];

      for (const inv of openInvoices) {
        if (!inv.dueDate) {
          continue;
        }
        const openCents = parseMoneyToCents(inv.openAmount) ?? BigInt(0);
        if (openCents <= BigInt(0)) {
          continue;
        }
        const dueDateIso = inv.dueDate.toISOString().slice(0, 10);
        const daysOverdue = diffDaysUtc(asOfDate, dueDateIso);
        if (daysOverdue <= 0) {
          continue;
        }
        overdueInvoices.push({
          invoiceId: inv.id,
          invoiceNumber: extractInvoiceNumber(inv),
          dueDate: dueDateIso,
          daysOverdue,
          openAmount: formatCentsToMoney(openCents),
          currency: inv.currency.toUpperCase(),
        });
      }

      return success({
        selectedCompanyId: data.companyId,
        canManage,
        evaluatedAsOfDate: asOfDate,
        disclaimer: t("lateCharges.disclaimer"),
        summary: {
          draftCount,
          approvedCount,
          waivedCount,
          overdueInvoiceCount: overdueInvoices.length,
        },
        drafts,
        overdueInvoices,
      });
    } catch (error) {
      logger.error("Failed to list late-charge drafts", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async mutateDraft(
    userId: string,
    data: LateChargesPostRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<LateChargesPostResponse>> {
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

    const disclaimer = t("lateCharges.disclaimer");

    try {
      if (data.action === "calculate_draft") {
        if (!data.invoiceId) {
          return fail({
            message: t("instalments.invoiceRequired"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const invoiceId = data.invoiceId;
        const asOfDate = data.asOfDate ?? new Date().toISOString().slice(0, 10);

        return await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);

          const [invoice] = await tx
            .select({
              id: paymentInvoices.id,
              companyId: paymentInvoices.companyId,
              status: paymentInvoices.status,
              currency: paymentInvoices.currency,
              amount: paymentInvoices.amount,
              dueDate: paymentInvoices.dueDate,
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
              message: t("instalments.invoiceNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (invoice.status !== InvoiceStatus.OPEN) {
            return fail({
              message: t("lateCharges.invoiceNotOpen"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (!invoice.dueDate) {
            return fail({
              message: t("lateCharges.invoiceNotOverdue"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const dueDateIso = invoice.dueDate.toISOString().slice(0, 10);
          const daysOverdue = diffDaysUtc(asOfDate, dueDateIso);
          if (daysOverdue <= 0) {
            return fail({
              message: t("lateCharges.invoiceNotOverdue"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const balanceParts = getInvoiceOpenBalanceParts(
            tx,
            data.companyId,
            invoice.currency,
          );
          const [balanceRow] = await tx
            .select({ openAmount: balanceParts.openAmount })
            .from(paymentInvoices)
            .leftJoin(balanceParts.payments, balanceParts.paymentJoin)
            .leftJoin(balanceParts.credits, balanceParts.creditJoin)
            .where(eq(paymentInvoices.id, invoice.id))
            .limit(1);

          const principalCents =
            parseMoneyToCents(balanceRow?.openAmount ?? invoice.amount) ??
            BigInt(0);
          if (principalCents <= BigInt(0)) {
            return fail({
              message: t("lateCharges.invoiceAlreadySettled"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const calculated = calculateDraftLateCharge({
            principalCents,
            currency: invoice.currency.toUpperCase(),
            daysOverdue,
            regime: data.regime,
            annualInterestRatePercent: data.annualInterestRatePercent,
            dayCountBasis: data.dayCountBasis,
            flatRecoveryAmount: data.flatRecoveryAmount,
            contractualPenaltyPercent: data.contractualPenaltyPercent,
            contractualPenaltyFixed: data.contractualPenaltyFixed,
          });

          if (!calculated) {
            return fail({
              message: t("lateCharges.invalidParameters"),
              errorType: ErrorResponseTypes.VALIDATION_ERROR,
            });
          }

          // Strictly records an auditable DRAFT row — never auto-posts GL or sends legal demands.
          const [inserted] = await tx
            .insert(invoiceLateChargeDrafts)
            .values({
              companyId: data.companyId,
              invoiceId: invoice.id,
              asOfDate,
              daysOverdue: calculated.daysOverdue,
              principalAmount: calculated.principalAmount,
              currency: calculated.currency,
              regime: calculated.regime,
              annualInterestRatePercent: calculated.annualInterestRatePercent,
              dayCountBasis: calculated.dayCountBasis,
              interestAmount: calculated.interestAmount,
              flatRecoveryAmount: calculated.flatRecoveryAmount,
              contractualPenaltyAmount: calculated.contractualPenaltyAmount,
              totalChargeAmount: calculated.totalChargeAmount,
              status: "DRAFT",
              note: data.note?.trim() || null,
              createdByUserId: userId,
            })
            .returning();

          if (!inserted) {
            return fail({
              message: t("errors.server.title"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          return success({
            saved: true,
            actionPerformed: data.action,
            resultDraftId: inserted.id,
            draftStatus: inserted.status,
            resultInvoiceId: inserted.invoiceId,
            calculatedAsOfDate: inserted.asOfDate,
            daysOverdue: inserted.daysOverdue,
            principalAmount: inserted.principalAmount,
            currency: inserted.currency,
            calculatedRegime: inserted.regime,
            appliedAnnualRatePercent: inserted.annualInterestRatePercent,
            appliedDayCountBasis: inserted.dayCountBasis,
            interestAmount: inserted.interestAmount,
            appliedFlatRecoveryAmount: inserted.flatRecoveryAmount,
            contractualPenaltyAmount: inserted.contractualPenaltyAmount,
            totalChargeAmount: inserted.totalChargeAmount,
            disclaimer,
          });
        });
      }

      if (!data.draftId) {
        return fail({
          message: t("lateCharges.draftNotFound"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const draftId = data.draftId;

      if (data.action === "approve_draft" || data.action === "waive_draft") {
        return await db.transaction(async (tx) => {
          await lockLedgerCompany(tx, data.companyId);

          const [draft] = await tx
            .select()
            .from(invoiceLateChargeDrafts)
            .where(
              and(
                eq(invoiceLateChargeDrafts.id, draftId),
                eq(invoiceLateChargeDrafts.companyId, data.companyId),
              ),
            )
            .limit(1);

          if (!draft) {
            return fail({
              message: t("lateCharges.draftNotFound"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
          }

          if (data.action === "approve_draft" && draft.status === "WAIVED") {
            return fail({
              message: t("lateCharges.draftAlreadyWaived"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          const nextStatus =
            data.action === "approve_draft" ? "APPROVED" : "WAIVED";

          const [updated] = await tx
            .update(invoiceLateChargeDrafts)
            .set({
              status: nextStatus,
              note: data.note?.trim() || draft.note,
            })
            .where(eq(invoiceLateChargeDrafts.id, draft.id))
            .returning();

          if (!updated) {
            return fail({
              message: t("errors.server.title"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          return success({
            saved: true,
            actionPerformed: data.action,
            resultDraftId: updated.id,
            draftStatus: updated.status,
            resultInvoiceId: updated.invoiceId,
            calculatedAsOfDate: updated.asOfDate,
            daysOverdue: updated.daysOverdue,
            principalAmount: updated.principalAmount,
            currency: updated.currency,
            calculatedRegime: updated.regime,
            appliedAnnualRatePercent: updated.annualInterestRatePercent,
            appliedDayCountBasis: updated.dayCountBasis,
            interestAmount: updated.interestAmount,
            appliedFlatRecoveryAmount: updated.flatRecoveryAmount,
            contractualPenaltyAmount: updated.contractualPenaltyAmount,
            totalChargeAmount: updated.totalChargeAmount,
            disclaimer,
          });
        });
      }

      return fail({
        message: t("errors.validation.title"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    } catch (error) {
      logger.error("Failed to mutate late-charge draft", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

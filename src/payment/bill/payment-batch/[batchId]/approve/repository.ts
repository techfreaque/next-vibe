/**
 * Payment Batch Approve Repository
 * Enforces maker-checker separation, ADMIN/OWNER role, optimistic revision concurrency,
 * and live re-verification of every bill's APPROVED status & open balance under lockLedgerCompany.
 */

import "server-only";

import { and, asc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { lockLedgerCompany } from "@/chart-of-accounts/shared/ledger-write";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { findUnreviewedPaymentIban } from "@/finance/audit-controls/payment-iban";
import { BillStatus } from "@/payment/enum";

import { paymentBatches, paymentBatchItems } from "../../db";
import { scopedTranslation } from "../../i18n";
import { loadBillOpenSnapshots } from "../../model";
import { amountToCents, formatCentsDecimal } from "../../sepa-pain001";
import {
  loadPaymentRunApprovers,
  settlePaymentRunNotices,
} from "../shared/approvers";
import type {
  PaymentBatchApproveRequestOutput,
  PaymentBatchApproveResponseOutput,
  PaymentBatchApproveUrlPathParams,
} from "./definition";

export class PaymentBatchApproveRepository {
  static async reviewBatch(
    userId: string,
    urlPathParams: PaymentBatchApproveUrlPathParams,
    data: PaymentBatchApproveRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PaymentBatchApproveResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const [observed] = await db
        .select({
          companyId: paymentBatches.companyId,
          preparedByUserId: paymentBatches.preparedByUserId,
        })
        .from(paymentBatches)
        .where(eq(paymentBatches.id, urlPathParams.batchId))
        .limit(1);

      if (!observed) {
        return fail({
          message: t("errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }

      // Whoever prepared a run may also take it back.
      const minimumRole =
        data.action === "cancel" && observed.preparedByUserId === userId
          ? CompanyMemberRole.ACCOUNTANT
          : CompanyMemberRole.ADMIN;
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        observed.companyId,
        minimumRole,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      const reviewed = await db.transaction(async (tx) => {
        await lockLedgerCompany(tx, observed.companyId);

        const txAuth = await CompanyAuthRepository.requireMember(
          userId,
          observed.companyId,
          minimumRole,
          logger,
          locale,
          tx,
        );
        if (!txAuth.success) {
          return txAuth;
        }

        const [batch] = await tx
          .select()
          .from(paymentBatches)
          .where(
            and(
              eq(paymentBatches.id, urlPathParams.batchId),
              eq(paymentBatches.companyId, observed.companyId),
            ),
          )
          .limit(1)
          .for("update");

        if (!batch) {
          return fail({
            message: t("errors.notFound.title"),
            errorType: ErrorResponseTypes.NOT_FOUND,
          });
        }

        if (batch.revision !== data.expectedRevision) {
          return fail({
            message: t("errors.staleRevision", {
              expected: data.expectedRevision,
              current: batch.revision,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const note = data.note?.trim() || null;
        const now = new Date();
        const nextRevision = batch.revision + 1;

        if (data.action === "approve" || data.action === "reject") {
          // Maker and checker are two people, unless the owner is the only
          // person in the company who could check.
          if (
            userId === batch.preparedByUserId &&
            !(await loadPaymentRunApprovers(tx, batch.companyId, userId))
              .makerIsSoleApprover
          ) {
            return fail({
              message: t("errors.selfApprovalForbidden"),
              errorType: ErrorResponseTypes.FORBIDDEN,
            });
          }

          if (batch.status !== "PENDING_APPROVAL") {
            return fail({
              message: t("errors.invalidStatusTransition", {
                action: data.action,
                status: batch.status,
              }),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }

          if (data.action === "approve") {
            const items = await tx
              .select()
              .from(paymentBatchItems)
              .where(eq(paymentBatchItems.batchId, batch.id))
              .orderBy(
                asc(paymentBatchItems.createdAt),
                asc(paymentBatchItems.id),
              );

            if (items.length === 0) {
              return fail({
                message: t("errors.emptyItems"),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            const snapshots = await loadBillOpenSnapshots(
              tx,
              batch.companyId,
              items.map((item) => item.billId),
            );

            for (const item of items) {
              const snapshot = snapshots.get(item.billId);
              const itemCents = amountToCents(item.amount);
              if (!snapshot) {
                return fail({
                  message: t("errors.billChangedSincePrep", {
                    billNumber: item.billNumber,
                    status: "MISSING",
                    open: "0.00",
                    amount: formatCentsDecimal(itemCents),
                  }),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }

              const billCurrency = snapshot.currency.trim().toUpperCase();
              const batchCurrency = batch.currency.trim().toUpperCase();
              if (
                snapshot.status !== BillStatus.APPROVED ||
                snapshot.paidAt !== null ||
                billCurrency !== batchCurrency ||
                snapshot.openCents < itemCents
              ) {
                return fail({
                  message: t("errors.billChangedSincePrep", {
                    billNumber: item.billNumber,
                    status: snapshot.status,
                    open: formatCentsDecimal(snapshot.openCents),
                    amount: formatCentsDecimal(itemCents),
                  }),
                  errorType: ErrorResponseTypes.CONFLICT,
                });
              }
            }

            const unreviewedBill = await findUnreviewedPaymentIban(
              tx,
              batch.companyId,
              items,
            );
            if (unreviewedBill !== null) {
              return fail({
                message: t("errors.supplierIbanReviewRequired", {
                  billNumber: unreviewedBill,
                }),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }

            const [updated] = await tx
              .update(paymentBatches)
              .set({
                status: "APPROVED",
                approvedByUserId: userId,
                approvedAt: now,
                approvalNote: note,
                revision: nextRevision,
                updatedAt: now,
              })
              .where(eq(paymentBatches.id, batch.id))
              .returning();

            if (!updated) {
              return fail({
                message: t("errors.server.title"),
                errorType: ErrorResponseTypes.INTERNAL_ERROR,
              });
            }

            logger.info("AP payment batch approved", {
              batchId: updated.id,
              batchNumber: updated.batchNumber,
              preparedByUserId: updated.preparedByUserId,
              approvedByUserId: userId,
              revision: updated.revision,
            });

            return success({
              id: updated.id,
              batchNumber: updated.batchNumber,
              status: updated.status,
              revision: updated.revision,
              approvedByUserId: updated.approvedByUserId,
              approvedAt: updated.approvedAt,
              approvalNote: updated.approvalNote,
            });
          }

          // action === "reject"
          const [rejected] = await tx
            .update(paymentBatches)
            .set({
              status: "CANCELLED",
              approvedByUserId: userId,
              approvedAt: now,
              approvalNote: note,
              revision: nextRevision,
              updatedAt: now,
            })
            .where(eq(paymentBatches.id, batch.id))
            .returning();

          if (!rejected) {
            return fail({
              message: t("errors.server.title"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          logger.info("AP payment batch rejected", {
            batchId: rejected.id,
            batchNumber: rejected.batchNumber,
            rejectedByUserId: userId,
            revision: rejected.revision,
          });

          return success({
            id: rejected.id,
            batchNumber: rejected.batchNumber,
            status: rejected.status,
            revision: rejected.revision,
            approvedByUserId: rejected.approvedByUserId,
            approvedAt: rejected.approvedAt,
            approvalNote: rejected.approvalNote,
          });
        }

        // action === "cancel"
        if (batch.status !== "DRAFT" && batch.status !== "PENDING_APPROVAL") {
          return fail({
            message: t("errors.invalidStatusTransition", {
              action: data.action,
              status: batch.status,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const [cancelled] = await tx
          .update(paymentBatches)
          .set({
            status: "CANCELLED",
            approvalNote: note ?? batch.approvalNote,
            revision: nextRevision,
            updatedAt: now,
          })
          .where(eq(paymentBatches.id, batch.id))
          .returning();

        if (!cancelled) {
          return fail({
            message: t("errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        logger.info("AP payment batch cancelled", {
          batchId: cancelled.id,
          batchNumber: cancelled.batchNumber,
          cancelledByUserId: userId,
          revision: cancelled.revision,
        });

        return success({
          id: cancelled.id,
          batchNumber: cancelled.batchNumber,
          status: cancelled.status,
          revision: cancelled.revision,
          approvedByUserId: cancelled.approvedByUserId,
          approvedAt: cancelled.approvedAt,
          approvalNote: cancelled.approvalNote,
        });
      });
      if (reviewed.success) {
        await settlePaymentRunNotices(reviewed.data.id, logger);
      }
      return reviewed;
    } catch (error) {
      logger.error("Failed to review payment batch", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

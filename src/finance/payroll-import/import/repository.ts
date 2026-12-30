/**
 * External Payroll Journal Import Repository
 *
 * Parses a payroll payload into exact integer cents, fingerprints it with
 * SHA-256, verifies the payroll accounting identity (per line and per batch)
 * and persists the batch plus its lines. Balanced batches become RECONCILED,
 * unbalanced batches stay DRAFT with explicit discrepancy lines. Nothing is
 * posted to the general ledger here.
 *
 * Every check runs before the first write, so no failure is returned after a
 * DB write inside the transaction.
 */

import "server-only";

import { and, eq, ne } from "drizzle-orm";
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

import {
  type PayrollImportBatch,
  payrollImportBatches,
  payrollImportLines,
} from "../db";
import { scopedTranslation } from "../i18n";
import {
  canonicalizePayrollLines,
  parseIsoCalendarDate,
  parsePayrollImportPayload,
  translateParseFailure,
} from "../parser";
import { nextBatchNumber, sha256Hex } from "../shared";
import type {
  PayrollImportRequestOutput,
  PayrollImportResponseOutput,
} from "./definition";

const LINE_INSERT_CHUNK = 500;
const MAX_RETURNED_DISCREPANT_LINES = 50;

function toResponse(
  batch: PayrollImportBatch,
  discrepantLines: PayrollImportResponseOutput["discrepantLines"],
  idempotentReplay: boolean,
  disclaimer: string,
): PayrollImportResponseOutput {
  return {
    id: batch.id,
    batchNumber: batch.batchNumber,
    status: batch.status,
    payrollPeriodResponse: batch.payrollPeriod,
    payDateResponse: batch.payDate,
    currencyResponse: batch.currency,
    sourceSha256: batch.sourceSha256 ?? "",
    employeeCount: batch.employeeCount,
    totalGrossCents: batch.totalGrossCents,
    totalEmployerSocialCents: batch.totalEmployerSocialCents,
    totalEmployerHealthCents: batch.totalEmployerHealthCents,
    totalEmployeeSocialCents: batch.totalEmployeeSocialCents,
    totalEmployeeHealthCents: batch.totalEmployeeHealthCents,
    totalIncomeTaxCents: batch.totalIncomeTaxCents,
    totalOtherDeductionsCents: batch.totalOtherDeductionsCents,
    totalNetPayableCents: batch.totalNetPayableCents,
    isBalanced: batch.isBalanced,
    discrepancyCents: batch.discrepancyCents,
    discrepantLines,
    idempotentReplay,
    disclaimer,
  };
}

export class PayrollImportRepository {
  static async importBatch(
    userId: string,
    data: PayrollImportRequestOutput,
    logger: EndpointLogger,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<PayrollImportResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    let rollbackFailure: ResponseType<PayrollImportResponseOutput> | null =
      null;

    try {
      const authResult = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        CompanyMemberRole.ACCOUNTANT,
        logger,
        locale,
      );
      if (!authResult.success) {
        return authResult;
      }

      if (!parseIsoCalendarDate(data.payDate)) {
        return fail({
          message: t("errors.invalidDate"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const parsed = parsePayrollImportPayload({
        sourceFormat: data.sourceFormat,
        rawPayload: data.rawPayload,
        manualLines: data.manualLines,
      });
      if (!parsed.ok) {
        return fail({
          message: translateParseFailure(t, parsed.code, parsed.lineNumber),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const { lines, totals } = parsed.data;

      // SHA-256 of the raw payload bytes; manual summaries hash their
      // canonical integer-cents representation.
      const sourceSha256 = sha256Hex(
        data.sourceFormat === "MANUAL_SUMMARY"
          ? canonicalizePayrollLines(lines)
          : (data.rawPayload ?? ""),
      );
      const idempotencyKey = data.idempotencyKey?.trim() || null;
      const disclaimer = t("disclaimer");

      return await db.transaction(async (tx) => {
        const company = await lockLedgerCompany(tx, data.companyId);
        if (!company) {
          return fail({
            message: t("errors.forbidden.description"),
            errorType: ErrorResponseTypes.FORBIDDEN,
          });
        }

        const currency = (data.currency ?? company.currency ?? "EUR")
          .trim()
          .toUpperCase();

        if (idempotencyKey) {
          const [existing] = await tx
            .select()
            .from(payrollImportBatches)
            .where(
              and(
                eq(payrollImportBatches.companyId, data.companyId),
                eq(payrollImportBatches.idempotencyKey, idempotencyKey),
              ),
            )
            .limit(1);
          if (existing) {
            if (
              existing.sourceSha256 === sourceSha256 &&
              existing.payrollPeriod === data.payrollPeriod
            ) {
              return success(toResponse(existing, [], true, disclaimer));
            }
            return fail({
              message: t("errors.idempotencyConflict"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }

        // The same payload must not enter the books twice. A reversed batch
        // releases its fingerprint.
        const [duplicate] = await tx
          .select({
            batchNumber: payrollImportBatches.batchNumber,
          })
          .from(payrollImportBatches)
          .where(
            and(
              eq(payrollImportBatches.companyId, data.companyId),
              eq(payrollImportBatches.sourceSha256, sourceSha256),
              ne(payrollImportBatches.status, "REVERSED"),
            ),
          )
          .limit(1);
        if (duplicate) {
          return fail({
            message: t("errors.duplicatePayload", {
              batchNumber: duplicate.batchNumber,
            }),
            errorType: ErrorResponseTypes.CONFLICT,
          });
        }

        const batchNumber = await nextBatchNumber(
          tx,
          data.companyId,
          data.payrollPeriod,
        );
        const status = totals.isBalanced ? "RECONCILED" : "DRAFT";

        const [batch] = await tx
          .insert(payrollImportBatches)
          .values({
            companyId: data.companyId,
            batchNumber,
            payrollPeriod: data.payrollPeriod,
            payDate: data.payDate,
            sourceFormat: data.sourceFormat,
            sourceFileName: data.sourceFileName?.trim() || null,
            sourceSha256,
            currency,
            employeeCount: totals.employeeCount,
            totalGrossCents: totals.totalGrossCents,
            totalEmployerSocialCents: totals.totalEmployerSocialCents,
            totalEmployerHealthCents: totals.totalEmployerHealthCents,
            totalEmployeeSocialCents: totals.totalEmployeeSocialCents,
            totalEmployeeHealthCents: totals.totalEmployeeHealthCents,
            totalIncomeTaxCents: totals.totalIncomeTaxCents,
            totalOtherDeductionsCents: totals.totalOtherDeductionsCents,
            totalNetPayableCents: totals.totalNetPayableCents,
            isBalanced: totals.isBalanced,
            discrepancyCents: totals.discrepancyCents,
            status,
            idempotencyKey,
            notes: data.notes?.trim() || null,
            createdByUserId: userId,
          })
          .returning();

        if (!batch) {
          rollbackFailure = fail({
            message: t("errors.server.description"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
          return tx.rollback();
        }

        for (let start = 0; start < lines.length; start += LINE_INSERT_CHUNK) {
          await tx.insert(payrollImportLines).values(
            lines.slice(start, start + LINE_INSERT_CHUNK).map((line) => ({
              batchId: batch.id,
              companyId: data.companyId,
              employeeRef: line.employeeRef,
              costCentreCode: line.costCentreCode,
              grossCents: line.grossCents,
              employerSocialCents: line.employerSocialCents,
              employerHealthCents: line.employerHealthCents,
              employeeSocialCents: line.employeeSocialCents,
              employeeHealthCents: line.employeeHealthCents,
              incomeTaxCents: line.incomeTaxCents,
              otherDeductionsCents: line.otherDeductionsCents,
              netPayableCents: line.netPayableCents,
              lineDiscrepancyCents: line.lineDiscrepancyCents,
            })),
          );
        }

        logger.info("Payroll import batch stored", {
          batchId: batch.id,
          batchNumber,
          companyId: data.companyId,
          status,
          employeeCount: totals.employeeCount,
        });

        return success(
          toResponse(
            batch,
            lines
              .filter((line) => line.lineDiscrepancyCents !== 0)
              .slice(0, MAX_RETURNED_DISCREPANT_LINES)
              .map((line) => ({
                employeeRef: line.employeeRef,
                lineDiscrepancyCents: line.lineDiscrepancyCents,
              })),
            false,
            disclaimer,
          ),
        );
      });
    } catch (error) {
      if (rollbackFailure) {
        return rollbackFailure;
      }
      logger.error("Failed to import payroll batch", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

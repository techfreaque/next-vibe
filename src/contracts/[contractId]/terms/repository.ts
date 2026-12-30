import "server-only";

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { termProblem } from "../../create/repository";
import { contractPriceLines, contracts } from "../../db";
import { ContractStatus } from "../../enum";
import {
  contractAccess,
  contractFail,
  RevisionEvent,
  writeRevision,
} from "../../shared/server";
import type { ContractTermsRequest, ContractTermsResponse } from "./definition";

export class ContractTermsRepository {
  static async change(
    contractId: string,
    data: ContractTermsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractTermsResponse>> {
    try {
      const access = await contractAccess(
        contractId,
        userId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { contract, company } = access.data;
      if (contract.status === ContractStatus.TERMINATED) {
        return contractFail(
          locale,
          "errors.alreadyEnded",
          ErrorResponseTypes.CONFLICT,
        );
      }
      // Signed terms change only with the signing role.
      if (contract.status !== ContractStatus.DRAFT && !company.canSign) {
        return contractFail(
          locale,
          "errors.signRole",
          ErrorResponseTypes.FORBIDDEN,
        );
      }
      const endDate = data.openEnded
        ? null
        : (data.endDate ?? contract.endDate);
      const autoRenew = data.autoRenew ?? contract.autoRenew;
      const renewalMonths = data.renewalMonths ?? contract.renewalMonths;
      const problem = termProblem({
        startDate: contract.startDate,
        endDate,
        autoRenew,
        renewalMonths,
      });
      if (problem) {
        return contractFail(
          locale,
          problem,
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      const signed = contract.status !== ContractStatus.DRAFT;
      const now = new Date();
      const version = signed ? contract.version + 1 : contract.version;
      await db.transaction(async (tx) => {
        await writeRevision(
          tx,
          contract,
          RevisionEvent.TERMS_CHANGED,
          userId,
          data.note ?? null,
        );
        await tx
          .update(contracts)
          .set({
            title: data.title ?? contract.title,
            endDate,
            noticeDays: data.noticeDays ?? contract.noticeDays,
            reminderDays: data.reminderDays ?? contract.reminderDays,
            autoRenew,
            renewalMonths,
            monthlyAmount:
              data.monthlyAmount === undefined
                ? contract.monthlyAmount
                : (data.monthlyAmount?.toFixed(2) ?? null),
            totalValue:
              data.totalValue === undefined
                ? contract.totalValue
                : data.totalValue.toFixed(2),
            priceTolerancePercent:
              data.priceTolerancePercent === undefined
                ? contract.priceTolerancePercent
                : data.priceTolerancePercent.toFixed(2),
            terms: data.terms ?? contract.terms,
            version,
            // A new end date earns a new reminder.
            reminderSentFor:
              endDate === contract.endDate ? contract.reminderSentFor : null,
            updatedAt: now,
          })
          .where(eq(contracts.id, contract.id));
        if (data.prices) {
          await tx
            .delete(contractPriceLines)
            .where(eq(contractPriceLines.contractId, contract.id));
          if (data.prices.length > 0) {
            await tx.insert(contractPriceLines).values(
              data.prices.map((price, index) => ({
                contractId: contract.id,
                productId: price.productId ?? null,
                description: price.description,
                unit: price.unit ?? null,
                unitPrice: price.unitPrice.toFixed(4),
                sortOrder: index,
              })),
            );
          }
        }
      });
      logger.info("Contract terms changed", { contractId, version });
      return success({ contractNumber: contract.contractNumber, version });
    } catch (error) {
      logger.error("Failed to change contract terms", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

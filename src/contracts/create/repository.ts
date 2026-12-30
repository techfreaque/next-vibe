import "server-only";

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

import { contractMilestones, contractPriceLines, contracts } from "../db";
import { ContractStatus } from "../enum";
import { expiryFacts, isoToday } from "../shared/logic";
import {
  contractCompany,
  contractFail,
  lockCompany,
  nextContractNumber,
  partnerInCompany,
  projectInCompany,
  RevisionEvent,
  writeRevision,
} from "../shared/server";
import type {
  ContractCreateRequest,
  ContractCreateResponse,
} from "./definition";

/** Shared term checks for create and term changes. */
export function termProblem(input: {
  startDate: string;
  endDate?: string | null;
  autoRenew: boolean;
  renewalMonths?: number | null;
}): "errors.endBeforeStart" | "errors.renewalNeedsEnd" | null {
  if (input.endDate && input.endDate < input.startDate) {
    return "errors.endBeforeStart";
  }
  if (input.autoRenew && (!input.endDate || !input.renewalMonths)) {
    return "errors.renewalNeedsEnd";
  }
  return null;
}

export class ContractCreateRepository {
  static async create(
    data: ContractCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractCreateResponse>> {
    try {
      const company = await contractCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const problem = termProblem(data);
      if (problem) {
        return contractFail(
          locale,
          problem,
          ErrorResponseTypes.VALIDATION_ERROR,
        );
      }
      if (!(await partnerInCompany(db, data.companyId, data.partnerId))) {
        return contractFail(
          locale,
          "errors.partnerNotFound",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      if (
        data.projectId &&
        !(await projectInCompany(db, data.companyId, data.projectId))
      ) {
        return contractFail(
          locale,
          "errors.projectNotFound",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const created = await db.transaction(async (tx) => {
        await lockCompany(tx, data.companyId);
        const contractNumber = await nextContractNumber(tx, data.companyId);
        const [contract] = await tx
          .insert(contracts)
          .values({
            companyId: data.companyId,
            contractNumber,
            kind: data.kind,
            partnerId: data.partnerId,
            projectId: data.projectId ?? null,
            title: data.title,
            status: ContractStatus.DRAFT,
            startDate: data.startDate,
            endDate: data.endDate ?? null,
            noticeDays: data.noticeDays,
            reminderDays: data.reminderDays,
            autoRenew: data.autoRenew,
            renewalMonths: data.renewalMonths ?? null,
            currency: data.currency ?? company.data.currency,
            monthlyAmount: data.monthlyAmount?.toFixed(2) ?? null,
            totalValue:
              data.totalValue === undefined ? null : data.totalValue.toFixed(2),
            priceTolerancePercent: data.priceTolerancePercent.toFixed(2),
            terms: data.terms ?? null,
            ownerUserId: userId,
            createdByUserId: userId,
          })
          .returning();
        if (!contract) {
          return null;
        }
        const prices = data.prices ?? [];
        if (prices.length > 0) {
          await tx.insert(contractPriceLines).values(
            prices.map((price, index) => ({
              contractId: contract.id,
              productId: price.productId ?? null,
              description: price.description,
              unit: price.unit ?? null,
              unitPrice: price.unitPrice.toFixed(4),
              sortOrder: index,
            })),
          );
        }
        const milestones = data.milestones ?? [];
        if (milestones.length > 0) {
          await tx.insert(contractMilestones).values(
            milestones.map((milestone, index) => ({
              contractId: contract.id,
              title: milestone.title,
              dueDate: milestone.dueDate ?? null,
              amount:
                milestone.amount === undefined
                  ? null
                  : milestone.amount.toFixed(2),
              sortOrder: index,
            })),
          );
        }
        await writeRevision(tx, contract, RevisionEvent.CREATED, userId, null);
        return contract;
      });
      if (!created) {
        return contractFail(
          locale,
          "errors.server.description",
          ErrorResponseTypes.INTERNAL_ERROR,
        );
      }
      logger.info("Contract created", {
        contractId: created.id,
        companyId: data.companyId,
      });
      return success({
        contractId: created.id,
        contractNumber: created.contractNumber,
        statusOut: created.status,
        titleOut: created.title,
        monthlyAmountOut: created.monthlyAmount,
        currencyOut: created.currency,
        noticeDeadline: expiryFacts(created, isoToday()).noticeDeadline,
      });
    } catch (error) {
      logger.error("Failed to create contract", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

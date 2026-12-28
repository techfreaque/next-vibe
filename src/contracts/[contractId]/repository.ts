import "server-only";

import { desc, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";

import { contractRevisions } from "../db";
import { scopedTranslation } from "../i18n";
import {
  contractAccess,
  contractFail,
  contractProfitability,
  isRevisionEvent,
  loadContractHeaders,
  loadLinkedDocuments,
  loadMilestones,
  loadPriceLines,
  priceDifferences,
} from "../shared/server";
import type { ContractDetailResponse } from "./definition";

async function userName(userId: string | null): Promise<string | null> {
  if (!userId) {
    return null;
  }
  const [row] = await db
    .select({ name: users.privateName })
    .from(users)
    .where(eq(users.id, userId))
    .limit(1);
  return row?.name ?? null;
}

export class ContractDetailRepository {
  static async get(
    contractId: string,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ContractDetailResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const access = await contractAccess(
        contractId,
        userId,
        CompanyMemberRole.VIEWER,
        logger,
        locale,
      );
      if (!access.success) {
        return access;
      }
      const { contract, company } = access.data;
      const [header] = await loadContractHeaders(db, contract.companyId, {
        contractIds: [contract.id],
      });
      if (!header) {
        return contractFail(
          locale,
          "errors.notFound.description",
          ErrorResponseTypes.NOT_FOUND,
        );
      }
      const revisions = await db
        .select({
          version: contractRevisions.version,
          event: contractRevisions.event,
          note: contractRevisions.note,
          changedBy: users.privateName,
          changedAt: contractRevisions.changedAt,
        })
        .from(contractRevisions)
        .leftJoin(users, eq(users.id, contractRevisions.changedByUserId))
        .where(eq(contractRevisions.contractId, contract.id))
        .orderBy(desc(contractRevisions.changedAt));
      return success({
        contract: {
          ...header,
          companyId: contract.companyId,
          noticeDays: contract.noticeDays,
          reminderDays: contract.reminderDays,
          renewalMonths: contract.renewalMonths,
          priceTolerancePercent: contract.priceTolerancePercent,
          terms: contract.terms,
          owner: await userName(contract.ownerUserId),
          signedAt: contract.signedAt ? contract.signedAt.toISOString() : null,
          signedBy: await userName(contract.signedByUserId),
          terminatedAt: contract.terminatedAt
            ? contract.terminatedAt.toISOString()
            : null,
          terminationReason: contract.terminationReason,
        },
        prices: (await loadPriceLines(db, [contract.id])).map((price) => ({
          id: price.id,
          productId: price.productId,
          description: price.description,
          unit: price.unit,
          unitPrice: price.unitPrice,
        })),
        milestones: await loadMilestones(db, contract.id, contract.kind),
        documents: await loadLinkedDocuments(db, contract.id),
        profitability: await contractProfitability(
          db,
          contract,
          company.currency,
        ),
        priceIssues: await priceDifferences(db, contract.companyId, {
          contractId: contract.id,
        }),
        revisions: revisions.map((revision) => ({
          version: revision.version,
          event: isRevisionEvent(revision.event)
            ? t(revision.event)
            : revision.event,
          note: revision.note,
          changedBy: revision.changedBy ?? null,
          changedAt: revision.changedAt.toISOString(),
        })),
        canManage: company.canManage,
        canSign: company.canSign,
      });
    } catch (error) {
      logger.error("Failed to load contract", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

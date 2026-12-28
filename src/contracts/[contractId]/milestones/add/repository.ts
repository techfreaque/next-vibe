import "server-only";

import { eq, sql } from "drizzle-orm";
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

import { contractMilestones } from "../../../db";
import { ContractStatus } from "../../../enum";
import { contractAccess, contractFail } from "../../../shared/server";
import type { MilestoneAddRequest, MilestoneAddResponse } from "./definition";

export class MilestoneAddRepository {
  static async add(
    contractId: string,
    data: MilestoneAddRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<MilestoneAddResponse>> {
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
      const { contract } = access.data;
      if (
        contract.status === ContractStatus.TERMINATED ||
        contract.status === ContractStatus.EXPIRED
      ) {
        return contractFail(
          locale,
          "errors.alreadyEnded",
          ErrorResponseTypes.CONFLICT,
        );
      }
      const [order] = await db
        .select({
          next: sql<number>`coalesce(max(${contractMilestones.sortOrder}), -1) + 1`.mapWith(
            Number,
          ),
        })
        .from(contractMilestones)
        .where(eq(contractMilestones.contractId, contractId));
      const [row] = await db
        .insert(contractMilestones)
        .values({
          contractId,
          title: data.title,
          dueDate: data.dueDate ?? null,
          amount: data.amount === undefined ? null : data.amount.toFixed(2),
          note: data.note ?? null,
          sortOrder: order?.next ?? 0,
        })
        .returning({ id: contractMilestones.id });
      if (!row) {
        return contractFail(
          locale,
          "errors.server.description",
          ErrorResponseTypes.INTERNAL_ERROR,
        );
      }
      return success({
        milestoneId: row.id,
        contractNumber: contract.contractNumber,
      });
    } catch (error) {
      logger.error("Failed to add contract milestone", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

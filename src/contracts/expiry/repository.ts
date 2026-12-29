import "server-only";

import { and, eq, inArray, isNotNull } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { NotificationType } from "@/notifications/enum";
import { NotificationsRepository } from "@/notifications/repository";

import { type Contract, contracts } from "../db";
import { ContractStatus } from "../enum";
import { expiryStep, isoToday } from "../shared/logic";
import { contractFail, RevisionEvent, writeRevision } from "../shared/server";
import type { ExpiryRunRequest, ExpiryRunResponse } from "./definition";

/** Contract owner plus the company's active owners and admins. */
async function recipients(contract: Contract): Promise<string[]> {
  const rows = await db
    .select({ userId: companyMembers.userId })
    .from(companyMembers)
    .where(
      and(
        eq(companyMembers.companyId, contract.companyId),
        activeCompanyOperationsMembership(),
        inArray(companyMembers.role, [
          CompanyMemberRole.OWNER,
          CompanyMemberRole.ADMIN,
        ]),
      ),
    );
  const ids = new Set(rows.map((row) => row.userId));
  if (contract.ownerUserId) {
    const [owner] = await db
      .select({ userId: companyMembers.userId })
      .from(companyMembers)
      .where(
        and(
          eq(companyMembers.companyId, contract.companyId),
          eq(companyMembers.userId, contract.ownerUserId),
          activeCompanyOperationsMembership(),
        ),
      )
      .limit(1);
    if (owner) {
      ids.add(owner.userId);
    }
  }
  return [...ids];
}

export class ContractExpiryRepository {
  static async run(
    data: ExpiryRunRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<ExpiryRunResponse>> {
    try {
      const today = data.asOf ?? isoToday();
      const running = await db
        .select()
        .from(contracts)
        .where(
          and(
            eq(contracts.status, ContractStatus.ACTIVE),
            isNotNull(contracts.endDate),
            data.companyId
              ? eq(contracts.companyId, data.companyId)
              : undefined,
          ),
        );
      const result: ExpiryRunResponse = {
        checked: running.length,
        reminded: 0,
        renewed: 0,
        expired: 0,
        notifications: 0,
        steps: [],
      };
      for (const contract of running) {
        const step = expiryStep(contract, today);
        if (step.kind === "none") {
          continue;
        }
        if (step.kind === "remind") {
          result.reminded += 1;
          result.steps.push({
            contractId: contract.id,
            contractNumber: contract.contractNumber,
            outcome: "remind",
            endDate: contract.endDate,
          });
          if (data.dryRun) {
            continue;
          }
          const noticeOpen = step.daysToNotice >= 0;
          for (const userId of await recipients(contract)) {
            const created = await NotificationsRepository.notify(
              {
                userId,
                type: noticeOpen
                  ? NotificationType.CONTRACT_NOTICE
                  : NotificationType.CONTRACT_ENDING,
                params: {
                  name: `${contract.contractNumber} ${contract.title}`,
                  amount: noticeOpen ? step.daysToNotice : step.daysToEnd,
                },
                // Admin record: no product link (tool pages are not linked).
                link: null,
                dedupeKey: `contract-expiry:${contract.id}:${contract.endDate ?? ""}`,
                metadata: {
                  contractId: contract.id,
                  companyId: contract.companyId,
                  endDate: contract.endDate,
                },
              },
              logger,
            );
            if (created) {
              result.notifications += 1;
            }
          }
          await db
            .update(contracts)
            .set({ reminderSentFor: contract.endDate, updatedAt: new Date() })
            .where(eq(contracts.id, contract.id));
          continue;
        }
        const outcome = step.kind;
        if (outcome === "renew") {
          result.renewed += 1;
        } else {
          result.expired += 1;
        }
        result.steps.push({
          contractId: contract.id,
          contractNumber: contract.contractNumber,
          outcome,
          endDate: outcome === "renew" ? step.newEndDate : contract.endDate,
        });
        if (data.dryRun) {
          continue;
        }
        await db.transaction(async (tx) => {
          const [current] = await tx
            .select()
            .from(contracts)
            .where(eq(contracts.id, contract.id))
            .for("update");
          // Someone renewed or ended it meanwhile: leave it alone.
          if (
            !current ||
            current.status !== ContractStatus.ACTIVE ||
            current.endDate !== contract.endDate
          ) {
            return;
          }
          await writeRevision(
            tx,
            current,
            outcome === "renew"
              ? RevisionEvent.AUTO_RENEWED
              : RevisionEvent.EXPIRED,
            null,
            null,
          );
          await tx
            .update(contracts)
            .set(
              step.kind === "renew"
                ? {
                    endDate: step.newEndDate,
                    version: current.version + 1,
                    reminderSentFor: null,
                    updatedAt: new Date(),
                  }
                : { status: ContractStatus.EXPIRED, updatedAt: new Date() },
            )
            .where(eq(contracts.id, contract.id));
        });
      }
      logger.info("Contract expiry run finished", {
        today,
        checked: result.checked,
        reminded: result.reminded,
        renewed: result.renewed,
        expired: result.expired,
        dryRun: data.dryRun,
      });
      return success(result);
    } catch (error) {
      logger.error("Contract expiry run failed", parseError(error));
      return contractFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

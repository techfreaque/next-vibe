import "server-only";

import { and, eq } from "drizzle-orm";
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

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { posSessions, posTerminals } from "../../../db";
import { PosSessionStatus } from "../../../enum";
import { scopedTranslation } from "../../../i18n";
import { findTillWarehouse, isTillCashAccount } from "../../shared/links";
import type {
  PosTerminalUpdateRequest,
  PosTerminalUpdateResponse,
} from "./definition";

export class PosTerminalUpdateRepository {
  static async update(
    terminalId: string,
    data: PosTerminalUpdateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PosTerminalUpdateResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [till] = await db
        .select({ companyId: posTerminals.companyId })
        .from(posTerminals)
        .where(eq(posTerminals.id, terminalId))
        .limit(1);
      if (!till) {
        return fail({
          message: t("terminalList.get.errors.notFound.title"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        till.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }
      return await db.transaction(async (tx) => {
        // Opening a shift reads the same row, so both cannot pass at once.
        await tx
          .select({ id: posTerminals.id })
          .from(posTerminals)
          .where(eq(posTerminals.id, terminalId))
          .for("update");
        if (data.isActive === false) {
          const [open] = await tx
            .select({ id: posSessions.id })
            .from(posSessions)
            .where(
              and(
                eq(posSessions.terminalId, terminalId),
                eq(posSessions.status, PosSessionStatus.OPEN),
              ),
            )
            .limit(1);
          if (open) {
            return fail({
              message: t("terminalUpdate.openShift"),
              errorType: ErrorResponseTypes.CONFLICT,
            });
          }
        }
        if (
          data.warehouseId &&
          !(await findTillWarehouse(tx, till.companyId, data.warehouseId))
        ) {
          return fail({
            message: t("workflow.warehouseInstruction"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        if (
          data.cashAccountNodeId &&
          !(await isTillCashAccount(tx, till.companyId, data.cashAccountNodeId))
        ) {
          return fail({
            message: t("terminalCreate.post.cashAccountNodeId.invalid"),
            errorType: ErrorResponseTypes.VALIDATION_ERROR,
          });
        }
        const [saved] = await tx
          .update(posTerminals)
          .set({
            name: data.name,
            location: data.location === "" ? null : data.location,
            cashAccountNodeId: data.cashAccountNodeId,
            warehouseId: data.warehouseId,
            isActive: data.isActive,
            updatedAt: new Date(),
          })
          .where(eq(posTerminals.id, terminalId))
          .returning({ savedName: posTerminals.name });
        return saved
          ? success(saved)
          : fail({
              message: t("terminalList.get.errors.notFound.title"),
              errorType: ErrorResponseTypes.NOT_FOUND,
            });
      });
    } catch (error) {
      logger.error("Till could not be saved", parseError(error));
      return fail({
        message: t("terminalUpdate.notSaved"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

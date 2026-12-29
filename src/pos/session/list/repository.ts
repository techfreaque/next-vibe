import "server-only";

import { and, count, desc, eq, inArray, ne, sum } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  activeCompanyOperationsMembership,
  companyMembers,
} from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { posOrders, posSessions, posTerminals } from "../../db";
import { PosOrderStatus } from "../../enum";
import { scopedTranslation } from "../../i18n";
import { getPosSessionsCash } from "../shared/cash-totals";
import type {
  PosSessionListRequest,
  PosSessionListResponse,
} from "./definition";

export class PosSessionListRepository {
  static async list(
    data: PosSessionListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<PosSessionListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      if (data.companyId) {
        const auth = await CompanyAuthRepository.requireMember(
          userId,
          data.companyId,
          CompanyMemberRole.MEMBER,
          logger,
          locale,
        );
        if (!auth.success) {
          return auth;
        }
      }
      const where = and(
        data.companyId
          ? eq(posTerminals.companyId, data.companyId)
          : inArray(
              posTerminals.companyId,
              db
                .select({ id: companyMembers.companyId })
                .from(companyMembers)
                .where(
                  and(
                    eq(companyMembers.userId, userId),
                    activeCompanyOperationsMembership(),
                    ne(companyMembers.role, CompanyMemberRole.VIEWER),
                  ),
                ),
            ),
        data.status ? eq(posSessions.status, data.status) : undefined,
      );
      const [{ total }] = await db
        .select({ total: count() })
        .from(posSessions)
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .where(where);
      const pageSize = data.pageSize ?? 20;
      const rows = await db
        .select({
          id: posSessions.id,
          terminalName: posTerminals.name,
          cashierName: users.privateName,
          openedAt: posSessions.openedAt,
          closedAt: posSessions.closedAt,
          status: posSessions.status,
          currency: posTerminals.currency,
          openingFloat: posSessions.openingFloat,
          closingFloat: posSessions.closingFloat,
        })
        .from(posSessions)
        .innerJoin(posTerminals, eq(posTerminals.id, posSessions.terminalId))
        .leftJoin(users, eq(users.id, posSessions.cashierUserId))
        .where(where)
        .orderBy(desc(posSessions.openedAt), desc(posSessions.id))
        .limit(pageSize)
        .offset(((data.page ?? 1) - 1) * pageSize);

      const ids = rows.map(({ id }) => id);
      const [cash, sales] = await Promise.all([
        getPosSessionsCash(db, rows),
        db
          .select({ id: posOrders.sessionId, total: sum(posOrders.total) })
          .from(posOrders)
          .where(
            and(
              inArray(posOrders.sessionId, ids),
              eq(posOrders.status, PosOrderStatus.COMPLETED),
            ),
          )
          .groupBy(posOrders.sessionId),
      ]);
      const salesById = new Map(
        sales.map((row) => [row.id, Number(row.total ?? 0)]),
      );
      return success({
        count: total,
        selectedCompanyId: data.companyId ?? null,
        shifts: rows.map(({ openingFloat, closingFloat, ...row }) => ({
          ...row,
          salesTotal: salesById.get(row.id) ?? 0,
          cashDifference:
            closingFloat === null
              ? null
              : (Math.round(closingFloat * 10_000) -
                  Math.round(
                    (cash.get(row.id)?.expectedCash ?? openingFloat) * 10_000,
                  )) /
                10_000,
        })),
      });
    } catch (error) {
      logger.error("Shifts could not be listed", parseError(error));
      return fail({
        message: t("sessionGet.get.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

/**
 * Time Off Allocation Create Repository
 * OWNER/ADMIN grant time off; employee and type must belong to the same
 * company. A negative amount corrects an earlier allocation.
 */

import "server-only";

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

import { hrTimeOffAllocations } from "../../../db";
import { scopedTranslation } from "../../../i18n";
import {
  clean,
  hrServerError,
  loadEmployee,
  loadTimeOffType,
  lockEmployee,
} from "../../../shared/access";
import { formatAmount } from "../../../shared/format";
import {
  computeBalances,
  roundAmount,
  timeOffTypeName,
} from "../../../shared/time-off";
import type {
  AllocationCreateRequestOutput,
  AllocationCreateResponseOutput,
} from "./definition";

export class AllocationCreateRepository {
  static async createAllocation(
    data: AllocationCreateRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AllocationCreateResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const employee = await loadEmployee(
        data.employeeId,
        userId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!employee.success) {
        return employee;
      }
      const type = await loadTimeOffType(
        data.typeId,
        userId,
        null,
        logger,
        locale,
      );
      if (
        !type.success ||
        type.data.row.companyId !== employee.data.row.companyId
      ) {
        return fail({
          message: t("errors.unknownType"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const amount = roundAmount(data.amount);
      if (amount === 0) {
        return fail({
          message: t("errors.zeroAmount"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const typeRow = type.data.row;
      const granted = {
        companyId: employee.data.row.companyId,
        employeeId: employee.data.row.id,
        typeId: typeRow.id,
        carriedFromYear: data.carryFromYear,
        note: clean(data.note),
        createdByUserId: userId,
      };
      const saved = await db.transaction(
        async (
          tx,
        ): Promise<
          ResponseType<typeof hrTimeOffAllocations.$inferSelect | undefined>
        > => {
          const { carryFromYear } = data;
          if (carryFromYear !== undefined) {
            await lockEmployee(tx, granted.employeeId);
            const [left] = (
              await computeBalances(
                tx,
                granted.companyId,
                [granted.employeeId],
                carryFromYear + 1,
                locale,
              )
            ).filter(({ typeId }) => typeId === typeRow.id);
            const available = left?.lastYearLeft ?? 0;
            if (
              data.year !== carryFromYear + 1 ||
              amount < 0 ||
              amount > available
            ) {
              return fail({
                message: t("errors.overBalance", {
                  remaining: formatAmount(available, typeRow.unit, locale),
                  type: timeOffTypeName(typeRow.name, locale),
                  year: String(carryFromYear),
                  amount: formatAmount(amount, typeRow.unit, locale),
                }),
                errorType: ErrorResponseTypes.CONFLICT,
              });
            }
            // Out of the old year, so that no day counts twice.
            await tx.insert(hrTimeOffAllocations).values({
              ...granted,
              year: carryFromYear,
              amount: String(-amount),
            });
          }
          const [row] = await tx
            .insert(hrTimeOffAllocations)
            .values({ ...granted, year: data.year, amount: String(amount) })
            .returning();
          return success(row);
        },
      );
      if (!saved.success) {
        return saved;
      }
      const created = saved.data;
      if (!created) {
        return hrServerError(locale);
      }
      logger.info("Time off allocated", {
        allocationId: created.id,
        employeeId: created.employeeId,
      });
      return success({
        allocation: {
          id: created.id,
          employeeId: created.employeeId,
          employeeName: employee.data.row.name,
          typeId: created.typeId,
          typeName: timeOffTypeName(type.data.row.name, locale),
          unit: type.data.row.unit,
          year: created.year,
          amount,
          note: created.note,
        },
      });
    } catch (error) {
      logger.error("Failed to allocate time off", parseError(error));
      return hrServerError(locale);
    }
  }
}

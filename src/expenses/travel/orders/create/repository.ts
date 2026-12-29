import "server-only";

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { hrEmployees } from "@/hr/db";

import { travelOrders } from "../../db";
import { TravelOrderStatus, TravelTransport } from "../../enum";
import {
  companyAssetExists,
  isTravelFinance,
  loadTravelCompany,
  ownEmployeeId,
  toCents,
  travelFail,
} from "../../shared/company";
import { calculateOrder, nextOrderNumber, toOrderView } from "../shared/order";
import type {
  TravelOrderCreateRequest,
  TravelOrderCreateResponse,
} from "./definition";

export class TravelOrderCreateRepository {
  static async create(
    data: TravelOrderCreateRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TravelOrderCreateResponse>> {
    try {
      const company = await loadTravelCompany(
        userId,
        data.companyId,
        CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!company.success) {
        return company;
      }
      const foreignDailyRateCents =
        data.foreignDailyRate === undefined
          ? null
          : toCents(data.foreignDailyRate);
      const calculation = calculateOrder(company.data, {
        destinationCountry: data.destinationCountry,
        departAt: data.departAt,
        returnAt: data.returnAt,
        transport: data.transport,
        distanceKm: data.distanceKm,
        breakfasts: data.breakfasts,
        lunches: data.lunches,
        dinners: data.dinners,
        foreignDailyRateCents,
      });
      if (!calculation.ok) {
        return travelFail(
          locale,
          calculation.key,
          ErrorResponseTypes.VALIDATION_ERROR,
          calculation.params,
        );
      }

      return await db.transaction(async (tx) => {
        await tx
          .select({ id: companies.id })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .for("update");

        const own = await ownEmployeeId(tx, data.companyId, userId);
        let employeeId: string;
        if (!data.employeeId || data.employeeId === own) {
          if (!own) {
            return travelFail(
              locale,
              "errors.noEmployee",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          employeeId = own;
        } else {
          if (!isTravelFinance(company.data.member.role)) {
            return travelFail(
              locale,
              "errors.notSelfService",
              ErrorResponseTypes.FORBIDDEN,
            );
          }
          const [employee] = await tx
            .select({ id: hrEmployees.id })
            .from(hrEmployees)
            .where(
              and(
                eq(hrEmployees.id, data.employeeId),
                eq(hrEmployees.companyId, data.companyId),
                eq(hrEmployees.isActive, true),
              ),
            )
            .limit(1);
          if (!employee) {
            return travelFail(
              locale,
              "errors.employeeInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          employeeId = employee.id;
        }

        let vehicleAssetId: string | null = null;
        if (data.transport === TravelTransport.COMPANY_VEHICLE) {
          if (!data.vehicleAssetId) {
            return travelFail(
              locale,
              "errors.vehicleRequired",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          const asset = await companyAssetExists(
            tx,
            data.companyId,
            data.vehicleAssetId,
          );
          if (!asset) {
            return travelFail(
              locale,
              "errors.vehicleInvalid",
              ErrorResponseTypes.VALIDATION_ERROR,
            );
          }
          vehicleAssetId = asset.id;
        }

        const orderNumber = await nextOrderNumber(
          tx,
          data.companyId,
          data.departAt.getUTCFullYear(),
        );
        const [created] = await tx
          .insert(travelOrders)
          .values({
            companyId: data.companyId,
            employeeId,
            orderNumber,
            purpose: data.purpose,
            destination: data.destination,
            destinationCountry: data.destinationCountry,
            departAt: data.departAt,
            returnAt: data.returnAt,
            transport: data.transport,
            vehicleAssetId,
            distanceKm: data.distanceKm,
            breakfasts: data.breakfasts,
            lunches: data.lunches,
            dinners: data.dinners,
            foreignDailyRateCents,
            advanceCents: toCents(data.advance),
            perDiemCents: calculation.perDiem.totalCents,
            mileageCents: calculation.mileageCents,
            currency: company.data.currency,
            profileId: company.data.profile.id,
            status: TravelOrderStatus.REQUESTED,
            createdByUserId: userId,
          })
          .returning();
        if (!created) {
          return travelFail(
            locale,
            "errors.server.description",
            ErrorResponseTypes.INTERNAL_ERROR,
          );
        }
        const [employee] = await tx
          .select({ name: hrEmployees.name })
          .from(hrEmployees)
          .where(eq(hrEmployees.id, employeeId));
        logger.info("Travel order requested", {
          orderId: created.id,
          orderNumber,
        });
        return success({
          order: toOrderView(
            created,
            employee?.name ?? "",
            company.data.country,
          ),
          days: calculation.perDiem.days,
          profileId: company.data.profile.id,
          legalBasis: company.data.profile.travel.legalBasis,
        });
      });
    } catch (error) {
      logger.error("Travel order create failed", parseError(error));
      return travelFail(
        locale,
        "errors.server.description",
        ErrorResponseTypes.INTERNAL_ERROR,
      );
    }
  }
}

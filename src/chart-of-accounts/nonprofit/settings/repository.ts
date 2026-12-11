/**
 * Non-profit settings: accountants and above mark the company and map a
 * sphere of its country profile to one of the company's dimensions (an
 * empty dimension clears that sphere).
 */

import "server-only";

import { and, eq, inArray } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";

import { accountingDimensions } from "../../dimensions/db";
import { nonprofitSettings } from "../db";
import type { NonprofitSphereType } from "../enum";
import { scopedTranslation } from "../i18n";
import { getNonprofitProfile } from "../profile";
import type {
  NonprofitSettingsRequest,
  NonprofitSettingsResponse,
} from "./definition";

export class NonprofitSettingsRepository {
  static async save(
    data: NonprofitSettingsRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<NonprofitSettingsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const auth = await CompanyAuthRepository.requireMember(
      userId,
      data.companyId,
      CompanyMemberRole.ACCOUNTANT,
      logger,
      locale,
    );
    if (!auth.success) {
      return auth;
    }

    try {
      const outcome = await db.transaction(async (tx) => {
        const [company] = await tx
          .select({ country: companies.country })
          .from(companies)
          .where(eq(companies.id, data.companyId))
          .limit(1);
        if (!company) {
          return "company" as const;
        }
        const profile = getNonprofitProfile(company.country);
        if (data.sphere && !profile.spheres.includes(data.sphere)) {
          return "sphere" as const;
        }
        if (data.dimensionId) {
          const [dimension] = await tx
            .select({ id: accountingDimensions.id })
            .from(accountingDimensions)
            .where(
              and(
                eq(accountingDimensions.id, data.dimensionId),
                eq(accountingDimensions.companyId, data.companyId),
              ),
            )
            .limit(1);
          if (!dimension) {
            return "dimension" as const;
          }
        }
        const [current] = await tx
          .select({ sphereDimensions: nonprofitSettings.sphereDimensions })
          .from(nonprofitSettings)
          .where(eq(nonprofitSettings.companyId, data.companyId))
          .limit(1)
          .for("update");
        const mapping: Partial<Record<NonprofitSphereType, string>> = {
          ...current?.sphereDimensions,
        };
        if (data.sphere) {
          // One dimension marks one sphere only.
          for (const sphere of profile.spheres) {
            if (data.dimensionId && mapping[sphere] === data.dimensionId) {
              delete mapping[sphere];
            }
          }
          if (data.dimensionId) {
            mapping[data.sphere] = data.dimensionId;
          } else {
            delete mapping[data.sphere];
          }
        }
        await tx
          .insert(nonprofitSettings)
          .values({
            companyId: data.companyId,
            isNonprofit: data.isNonprofit,
            sphereDimensions: mapping,
            updatedByUserId: userId,
          })
          .onConflictDoUpdate({
            target: nonprofitSettings.companyId,
            set: {
              isNonprofit: data.isNonprofit,
              sphereDimensions: mapping,
              updatedByUserId: userId,
              updatedAt: new Date(),
            },
          });
        const ids = profile.spheres
          .map((sphere) => mapping[sphere])
          .filter((id): id is string => Boolean(id));
        const names = ids.length
          ? await tx
              .select({
                id: accountingDimensions.id,
                name: accountingDimensions.name,
              })
              .from(accountingDimensions)
              .where(
                and(
                  eq(accountingDimensions.companyId, data.companyId),
                  inArray(accountingDimensions.id, ids),
                ),
              )
          : [];
        return { profile, mapping, names };
      });

      if (outcome === "company") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      if (outcome === "sphere") {
        return fail({
          message: t("errors.sphereNotInProfile"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (outcome === "dimension") {
        return fail({
          message: t("errors.notFound.description"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const nameById = new Map(outcome.names.map((row) => [row.id, row.name]));
      return success({
        country: outcome.profile.country,
        isNonprofitResponse: data.isNonprofit,
        legalBasis: [...outcome.profile.legalBasis],
        sphereDimensions: outcome.profile.spheres.map((sphere, i) => {
          const dimensionId = outcome.mapping[sphere] ?? null;
          return {
            sphere,
            dimensionId,
            dimensionName: dimensionId
              ? (nameById.get(dimensionId) ?? null)
              : null,
            isDefault: i === 0,
            taxable: outcome.profile.taxableSpheres.includes(sphere),
          };
        }),
      });
    } catch (error) {
      logger.error("Non-profit settings failed", parseError(error), {
        companyId: data.companyId,
      });
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

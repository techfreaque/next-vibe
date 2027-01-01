/**
 * Companies Create Repository
 * Creates a new company and assigns the caller as OWNER
 */

import { eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { users } from "next-vibe/identity/user/db";
import type { EndpointLogger } from "next-vibe/logger/types";

import { hrEmployees } from "@/hr/db";

import { companies, companyMembers } from "../db";
import { CompanyMemberRole } from "../enum";
import type {
  CompanyCreatePostResponseOutput,
  CompanyCreateRequestTypeOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class CompaniesCreateRepository {
  static async createCompany(
    data: CompanyCreateRequestTypeOutput,
    logger: EndpointLogger,
    userId: string,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CompanyCreatePostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const { details } = data;

      return await db.transaction(async (tx) => {
        const [company] = await tx
          .insert(companies)
          .values({
            name: details.name,
            type: details.type,
            vatNumber: details.vatNumber,
            taxId: details.taxId,
            registrationNumber: details.registrationNumber,
            fiscalYearStart: details.fiscalYearStart ?? 1,
            country: details.country,
            currency: details.currency ?? "EUR",
            addressLine1: details.addressLine1,
            addressLine2: details.addressLine2,
            postalCode: details.postalCode,
            city: details.city,
            region: details.region,
            email: details.email,
            phone: details.phone,
            website: details.website,
            ownerUserId: userId,
          })
          .returning({
            id: companies.id,
            name: companies.name,
            country: companies.country,
          });

        if (!company) {
          logger.error("Failed to insert company");
          return fail({
            message: t("post.errors.server.title"),
            errorType: ErrorResponseTypes.INTERNAL_ERROR,
          });
        }

        await tx.insert(companyMembers).values({
          companyId: company.id,
          userId,
          role: CompanyMemberRole.OWNER,
          invitedByUserId: userId,
        });

        // The owner is a person of the company from the start: they can drive,
        // travel and take leave without being entered again.
        const [owner] = await tx
          .select({ name: users.privateName })
          .from(users)
          .where(eq(users.id, userId));
        if (owner) {
          await tx.insert(hrEmployees).values({
            companyId: company.id,
            userId,
            name: owner.name,
            country: company.country,
          });
        }

        return success({ result: company });
      });
    } catch (error) {
      logger.error("Error creating company", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

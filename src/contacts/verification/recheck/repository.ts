import "server-only";

import {
  and,
  asc,
  eq,
  isNotNull,
  isNull,
  lt,
  max,
  or,
  type SQL,
  sql,
} from "drizzle-orm";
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

import { contactPartners } from "../../db";
import { contactPartnerVerifications } from "../db";
import { VerificationStatus } from "../enum";
import { scopedTranslation } from "../i18n";
import type { HttpTransport } from "../providers/types";
import {
  loadVerifyingCompany,
  type VerifiablePartner,
  verifiablePartnerColumns,
  verifyPartner,
} from "../shared/repository";
import type {
  VerificationRecheckRequest,
  VerificationRecheckResponse,
} from "./definition";

/**
 * Contacts due for a recheck: active top-level contacts with a VAT id or
 * company number whose newest check is missing or older than the cutoff,
 * oldest first.
 */
export async function loadPartnersDue(input: {
  companyId: string;
  vendorsOnly: boolean;
  cutoff: Date;
}): Promise<VerifiablePartner[]> {
  const lastChecked = max(contactPartnerVerifications.checkedAt);
  const conditions: SQL[] = [
    eq(contactPartners.companyId, input.companyId),
    eq(contactPartners.isActive, true),
    isNull(contactPartners.parentId),
  ];
  const hasIdentifier = or(
    isNotNull(contactPartners.vatNumber),
    isNotNull(contactPartners.registrationNumber),
  );
  if (hasIdentifier) {
    conditions.push(hasIdentifier);
  }
  if (input.vendorsOnly) {
    conditions.push(eq(contactPartners.isVendor, true));
  }
  return await db
    .select(verifiablePartnerColumns)
    .from(contactPartners)
    .leftJoin(
      contactPartnerVerifications,
      eq(contactPartnerVerifications.partnerId, contactPartners.id),
    )
    .where(and(...conditions))
    .groupBy(contactPartners.id)
    .having(or(sql`${lastChecked} IS NULL`, lt(lastChecked, input.cutoff)))
    .orderBy(sql`${lastChecked} ASC NULLS FIRST`, asc(contactPartners.name));
}

export class VerificationRecheckRepository {
  static async recheck(
    data: VerificationRecheckRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
    transport?: HttpTransport,
  ): Promise<ResponseType<VerificationRecheckResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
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
      const company = await loadVerifyingCompany(db, data.companyId);
      if (!company) {
        return fail({
          message: t("errors.forbidden.description"),
          errorType: ErrorResponseTypes.FORBIDDEN,
        });
      }

      const now = new Date();
      const due = await loadPartnersDue({
        companyId: data.companyId,
        vendorsOnly: data.vendorsOnly,
        cutoff: new Date(now.getTime() - data.olderThanDays * 86_400_000),
      });
      const batch = due.slice(0, data.limit);

      const results: VerificationRecheckResponse["results"] = [];
      for (const partner of batch) {
        const checked = await verifyPartner({
          client: db,
          companyId: data.companyId,
          partner,
          companyVatNumber: company.vatNumber,
          kinds: null,
          userId,
          logger,
          transport,
          now,
        });
        results.push(...checked.filter((item) => item.id !== null));
      }

      logger.info("Contact verification recheck finished", {
        companyId: data.companyId,
        partnersChecked: batch.length,
        partnersRemaining: due.length - batch.length,
        checks: results.length,
        userId,
      });

      return success({
        scopeCompanyId: data.companyId,
        partnersChecked: batch.length,
        partnersRemaining: due.length - batch.length,
        checked: results.length,
        warnings: results.filter(
          (item) =>
            item.status === VerificationStatus.WARNING ||
            item.status === VerificationStatus.NOT_REGISTERED,
        ).length,
        results,
      });
    } catch (error) {
      logger.error("Error rechecking contact verifications", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

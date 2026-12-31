import "server-only";

import { and, asc, desc, eq, type SQL } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import {
  collectionSummaryResult,
  openCollectionSummary,
} from "next-vibe/dataflow/dashboard/collection-summary";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyAuthRepository } from "@/companies/repository";

import { contactPartners } from "../../db";
import { contactPartnerVerifications } from "../db";
import { VerificationStatus, type VerificationStatusValue } from "../enum";
import { scopedTranslation } from "../i18n";
import { verificationRowToDto } from "../shared/repository";
import { VERIFICATION_LIST_MAX } from "../shared/schema";
import type {
  VerificationListRequest,
  VerificationListResponse,
} from "./definition";
import definition, { VERIFICATIONS_ALIAS } from "./definition";

/** Problems first, then the clean results. */
const STATUS_RANK: Record<typeof VerificationStatusValue, number> = {
  [VerificationStatus.WARNING]: 0,
  [VerificationStatus.NOT_REGISTERED]: 1,
  [VerificationStatus.UNAVAILABLE]: 2,
  [VerificationStatus.MISSING_IDENTIFIER]: 3,
  [VerificationStatus.NOT_CONFIGURED]: 4,
  [VerificationStatus.VERIFIED]: 5,
};

export class VerificationListRepository {
  /** The list and the summary people can arrange above it. */
  static async open(
    data: VerificationListRequest,
    user: JwtPrivatePayloadType,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VerificationListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    return await openCollectionSummary({
      read: () => this.list(data, user.id, logger, locale),
      responseSchema: definition.GET.responseSchema,
      request: data,
      alias: VERIFICATIONS_ALIAS,
      title: t("list.title"),
      actor: { user, locale },
      companyId: (list) => list.scopeCompanyId,
      canShare: ({ scopeCompanyId: companyId }) =>
        CompanyAuthRepository.managesCompany(
          user.id,
          companyId,
          logger,
          locale,
        ),
      sourceParams: {
        ...(data.partnerId === undefined ? {} : { partnerId: data.partnerId }),
        ...(data.status === undefined ? {} : { status: data.status }),
        ...(data.checkKind === undefined ? {} : { checkKind: data.checkKind }),
      },
      logger,
      result: (list) =>
        collectionSummaryResult({
          locale,
          counts: (["warnings", "stale"] as const).map((key) => ({
            key,
            label: t(`fields.${key}`),
            value: list[key],
            tone: list[key] > 0 ? "warning" : "quiet",
          })),
        }),
    });
  }

  static async list(
    data: VerificationListRequest,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<VerificationListResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const auth = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        null,
        logger,
        locale,
      );
      if (!auth.success) {
        return auth;
      }

      const conditions: SQL[] = [
        eq(contactPartnerVerifications.companyId, data.companyId),
      ];
      if (data.partnerId) {
        conditions.push(
          eq(contactPartnerVerifications.partnerId, data.partnerId),
        );
      }
      if (data.checkKind) {
        conditions.push(
          eq(contactPartnerVerifications.checkKind, data.checkKind),
        );
      }

      const rows = await db
        .selectDistinctOn(
          [
            contactPartnerVerifications.partnerId,
            contactPartnerVerifications.checkKind,
          ],
          {
            verification: contactPartnerVerifications,
            partnerName: contactPartners.name,
            partnerCountry: contactPartners.country,
            partnerVatNumber: contactPartners.vatNumber,
          },
        )
        .from(contactPartnerVerifications)
        .innerJoin(
          contactPartners,
          eq(contactPartners.id, contactPartnerVerifications.partnerId),
        )
        .where(and(...conditions))
        .orderBy(
          asc(contactPartnerVerifications.partnerId),
          asc(contactPartnerVerifications.checkKind),
          desc(contactPartnerVerifications.checkedAt),
        )
        .limit(VERIFICATION_LIST_MAX);

      const now = new Date();
      const items = rows
        .map((row) => {
          const result = verificationRowToDto(
            row.verification,
            {
              name: row.partnerName,
              country: row.partnerCountry,
              vatNumber: row.partnerVatNumber,
            },
            now,
          );
          const { warnings, notConfiguredReason } = result.details;
          return {
            ...result,
            id: row.verification.id,
            finding: warnings?.length
              ? warnings.map((warning) => t(`warnings.${warning}`)).join(" ")
              : notConfiguredReason
                ? t(notConfiguredReason)
                : null,
          };
        })
        .filter((item) => !data.status || item.status === data.status)
        .toSorted(
          (a, b) =>
            STATUS_RANK[a.status] - STATUS_RANK[b.status] ||
            a.partnerName.localeCompare(b.partnerName) ||
            a.checkKind.localeCompare(b.checkKind),
        );

      return success({
        scopeCompanyId: data.companyId,
        total: items.length,
        warnings: items.filter(
          (item) =>
            item.status === VerificationStatus.WARNING ||
            item.status === VerificationStatus.NOT_REGISTERED,
        ).length,
        stale: items.filter((item) => item.stale).length,
        items,
      });
    } catch (error) {
      logger.error("Error listing contact verifications", parseError(error));
      return fail({
        message: t("errors.server.description"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

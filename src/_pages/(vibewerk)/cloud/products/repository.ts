import "server-only";

import { and, eq, inArray, ne } from "drizzle-orm";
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
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import { prices } from "../../offer";
import { scopedTranslation } from "../i18n";
import {
  CLOUD_MONTHLY_SKU,
  CLOUD_SETUP_SKU,
  cloudProductNames,
  readCloudOffer,
  readCloudPaymentMethods,
} from "../shared/offer";
import type { CloudProductsRequest, CloudProductsResponse } from "./definition";

function productSpecs(
  locale: CountryLanguage,
): (Pick<
  typeof catalogProducts.$inferInsert,
  "name" | "basePrice" | "isSubscription" | "billingInterval"
> & { sku: string })[] {
  const names = cloudProductNames(locale);
  return [
    {
      sku: CLOUD_SETUP_SKU,
      name: names.setup,
      basePrice: prices.setup,
      isSubscription: false,
      billingInterval: null,
    },
    {
      sku: CLOUD_MONTHLY_SKU,
      name: names.monthly,
      basePrice: prices.ourServerMonthly,
      isSubscription: true,
      billingInterval: "MONTHLY",
    },
  ];
}

export class CloudProductsRepository {
  static async write(
    userId: string,
    { companyId }: CloudProductsRequest,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<CloudProductsResponse>> {
    const { t } = scopedTranslation.scopedT(locale);
    const member = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.ADMIN,
      logger,
      locale,
    );
    if (!member.success) {
      return member;
    }
    try {
      await db.transaction(async (tx) => {
        // One company sells the plan: a second one would make the seller a guess.
        await tx
          .update(catalogProducts)
          .set({ isActive: false, updatedAt: new Date() })
          .where(
            and(
              inArray(catalogProducts.sku, [
                CLOUD_SETUP_SKU,
                CLOUD_MONTHLY_SKU,
              ]),
              ne(catalogProducts.companyId, companyId),
            ),
          );
        for (const { sku, ...spec } of productSpecs(locale)) {
          const values = {
            ...spec,
            type: ProductType.SERVICE,
            currency: prices.currency,
            isActive: true,
            updatedAt: new Date(),
          };
          const updated = await tx
            .update(catalogProducts)
            .set(values)
            .where(
              and(
                eq(catalogProducts.companyId, companyId),
                eq(catalogProducts.sku, sku),
              ),
            )
            .returning({ id: catalogProducts.id });
          if (updated.length === 0) {
            await tx
              .insert(catalogProducts)
              .values({ ...values, sku, companyId, ownerUserId: userId });
          }
        }
      });
      const offer = await readCloudOffer(db);
      return success({
        methods: offer ? await readCloudPaymentMethods(db, offer, logger) : [],
      });
    } catch (error) {
      logger.error("Cloud products could not be written", parseError(error));
      return fail({
        message: t("errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

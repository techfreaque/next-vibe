/**
 * Catalog Product Create Repository
 * Inserts a new product or service into the catalog
 */

import { and, eq } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { withTransaction } from "next-vibe/database/utils/repository-helpers";
import type { EndpointLogger } from "next-vibe/logger/types";

import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { warehouses } from "@/inventory/db";
import { recordValuedStockMovement } from "@/inventory/stock/manual-movement";
import { categoryInScope } from "@/products/category/shared/scope";

import { catalogProducts } from "../../db";
import { ProductType } from "../../enum";
import type {
  CatalogCreatePostResponseOutput,
  CatalogCreateRequestTypeOutput,
} from "./definition";
import { scopedTranslation } from "./i18n";

export class CatalogCreateRepository {
  static async createProduct(
    data: CatalogCreateRequestTypeOutput,
    logger: EndpointLogger,
    userId: string,
    locale: CountryLanguage = defaultLocale,
  ): Promise<ResponseType<CatalogCreatePostResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);

    try {
      const { details, variants } = data;
      if (
        variants?.length &&
        (variants.length < 2 ||
          variants.length > 50 ||
          new Set(variants.map(({ name }) => name.toLowerCase())).size !==
            variants.length ||
          variants.some(
            ({ name }) => details.name.length + name.length + 3 > 255,
          ))
      ) {
        return fail({
          message: t("variants.nameError"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      // Verify ADMIN+ company membership when companyId is provided
      if (details.companyId) {
        const authResult = await CompanyAuthRepository.requireMember(
          userId,
          details.companyId,
          CompanyMemberRole.ADMIN,
          logger,
          locale,
        );
        if (!authResult.success) {
          return authResult;
        }
      }

      if (
        !(await categoryInScope(details.categoryId, details.companyId, userId))
      ) {
        return fail({
          message: t("post.errors.validation.title"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }

      const quantity = details.openingQuantity ?? 0;
      if (variants?.length && quantity > 0) {
        return fail({
          message: t("opening.quantityError"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const invalidWarehouse = fail({
        message: t("opening.warehouseError"),
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
      if (
        quantity > 0 &&
        (!details.companyId || details.type !== ProductType.PHYSICAL)
      ) {
        return invalidWarehouse;
      }
      if (
        !Number.isSafeInteger(Math.round(quantity * 10_000)) ||
        Math.round(quantity * 10_000) / 10_000 !== quantity
      ) {
        return fail({
          message: t("opening.quantityError"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      let failedMovement: ErrorResponseType | undefined;
      return await withTransaction<
        ResponseType<CatalogCreatePostResponseOutput>
      >(
        logger,
        async (tx) => {
          const companyId = details.companyId;
          const warehouseId = details.openingWarehouseId;
          const [warehouse] =
            quantity > 0 && companyId
              ? await tx
                  .select({ id: warehouses.id })
                  .from(warehouses)
                  .where(
                    and(
                      eq(warehouses.companyId, companyId),
                      eq(warehouses.isActive, true),
                      warehouseId
                        ? eq(warehouses.id, warehouseId)
                        : eq(warehouses.isDefault, true),
                    ),
                  )
                  .limit(1)
              : [];
          if (quantity > 0 && !warehouse) {
            return invalidWarehouse;
          }
          const catalogEntry = {
            ownerUserId: userId,
            companyId: details.companyId,
            categoryId: details.categoryId,
            name: details.name,
            description: details.productDescription,
            sku: details.sku,
            ean: details.ean,
            type: details.type,
            unit: details.unit,
            basePrice: details.basePrice,
            currency: details.currency ?? "EUR",
            defaultTaxRate: details.defaultTaxRate,
            imageUrl: details.imageUrl,
            isSubscription: details.isSubscription ?? false,
            billingInterval: details.isSubscription
              ? (details.billingInterval ?? null)
              : null,
          };
          const variantGroupId = variants?.length ? crypto.randomUUID() : null;
          const rows = variants?.length
            ? variants.map(({ name, price }, index) => ({
                ...catalogEntry,
                name: `${details.name} · ${name}`,
                sku: details.sku
                  ? `${details.sku.slice(0, 97)}-${index + 1}`
                  : undefined,
                basePrice: price,
                variantGroupId,
              }))
            : [catalogEntry];
          const created = await tx
            .insert(catalogProducts)
            .values(rows)
            .returning({
              id: catalogProducts.id,
              name: catalogProducts.name,
              price: catalogProducts.basePrice,
              defaultTaxRate: catalogProducts.defaultTaxRate,
            });
          const [product] = created;

          if (!product) {
            logger.error("Failed to insert catalog product");
            return fail({
              message: t("post.errors.server.title"),
              errorType: ErrorResponseTypes.INTERNAL_ERROR,
            });
          }

          if (warehouse && companyId) {
            const receipt = await recordValuedStockMovement(
              {
                companyId,
                warehouseId: warehouse.id,
                productId: product.id,
                type: "RECEIPT",
                quantity,
                description: t("opening.quantity"),
                userId,
                logger,
                locale,
                insufficientStockError: t("opening.quantityError"),
                serverError: t("post.errors.server.title"),
              },
              tx,
            );
            if (!receipt.success) {
              failedMovement = receipt;
              return tx.rollback();
            }
            return success({
              result: {
                ...product,
                companyId,
                openingQuantity: receipt.data.quantityOnHand,
                openingWarehouseId: warehouse.id,
              },
            });
          }
          return success({
            result: variantGroupId
              ? { id: product.id, name: details.name, variants: created }
              : product,
          });
        },
        () => failedMovement ?? invalidWarehouse,
      );
    } catch (error) {
      logger.error("Error creating catalog product", parseError(error));
      return fail({
        message: t("post.errors.server.title"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

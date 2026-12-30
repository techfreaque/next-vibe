/**
 * Catalog Product Ownership tests
 *
 * Tests the ownership and authorization logic in:
 * - products/catalog/[productId]/update/route.ts
 *
 * Scenarios:
 * - Personal product (no companyId): any call without ownerUserId match fails NOT_FOUND
 * - Personal product: ownerUserId match succeeds
 * - Company product: ownerUserId match + ADMIN role succeeds
 * - Company product: ownerUserId match but MEMBER role → FORBIDDEN (company auth takes precedence)
 *
 * Uses real DB. Creates and cleans up test fixtures.
 */

import { and, eq } from "drizzle-orm";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";
import {
  createTestUser,
  deleteTestUser,
} from "next-vibe/tooling/testing/testing-suite/test-users";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { stockLevels, stockMovements, warehouses } from "@/inventory/db";
import { InventoryStockIssueRepository } from "@/inventory/stock/issue/repository";
import { createEndpointLogger } from "next-vibe/logger/server";

import { companies, companyMembers } from "../../companies/db";
import { CompanyMemberRole } from "../../companies/enum";
import getEndpoints from "../catalog/[productId]/get/definition";
import updateEndpoints from "../catalog/[productId]/update/definition";
import { ProductBulkUpdateRepository } from "../catalog/bulk-update/repository";
import { CatalogCreateRepository } from "../catalog/create/repository";
import { ProductType } from "../enum";
import listEndpoints from "../catalog/list/definition";
import { catalogProducts, productCategories } from "../db";

const TEST_TIMEOUT = 60_000;

// ── Test suite ────────────────────────────────────────────────────────────────

describe("Catalog Product Ownership Auth", () => {
  let adminUser: JwtPrivatePayloadType;
  let nonOwnerUser: JwtPrivatePayloadType | undefined;
  let testCompanyId: string;
  let personalProductId: string;
  let companyProductId: string;

  beforeAll(async () => {
    adminUser = await resolveTestAdminUser();
    const adminUserId = adminUser.id;

    // Create a test company
    const [company] = await db
      .insert(companies)
      .values({
        name: "Test Catalog Company",
        type: "enums.companyType.b2b",
        ownerUserId: adminUserId,
        currency: "EUR",
      })
      .returning({ id: companies.id });

    if (!company) {
      // oxlint-disable-next-line restricted-syntax
      throw new Error("Failed to create test company");
    }
    testCompanyId = company.id;

    // Add admin as ADMIN of the company (for company product tests)
    await db
      .insert(companyMembers)
      .values({
        companyId: testCompanyId,
        userId: adminUserId,
        role: CompanyMemberRole.ADMIN,
        invitedByUserId: adminUserId,
        isActive: true,
      })
      .onConflictDoNothing();

    // Create a personal product (no companyId)
    const [personalProduct] = await db
      .insert(catalogProducts)
      .values({
        ownerUserId: adminUserId,
        companyId: null,
        name: "Test Personal Product",
        type: "enums.productType.service",
        basePrice: 100,
        currency: "EUR",
      })
      .returning({ id: catalogProducts.id });

    if (!personalProduct) {
      // oxlint-disable-next-line restricted-syntax
      throw new Error("Failed to create personal product");
    }
    personalProductId = personalProduct.id;

    // Create a company product (has companyId)
    const [companyProduct] = await db
      .insert(catalogProducts)
      .values({
        ownerUserId: adminUserId,
        companyId: testCompanyId,
        name: "Test Company Product",
        type: "enums.productType.service",
        basePrice: 200,
        currency: "EUR",
      })
      .returning({ id: catalogProducts.id });

    if (!companyProduct) {
      // oxlint-disable-next-line restricted-syntax
      throw new Error("Failed to create company product");
    }
    companyProductId = companyProduct.id;

    const nonOwner = await createTestUser(
      `catalog-outsider-${crypto.randomUUID()}@example.com`,
    );
    if (!nonOwner.success) {
      // oxlint-disable-next-line restricted-syntax
      throw new Error(`Failed to create catalog test account: ${nonOwner.message}`);
    }
    nonOwnerUser = nonOwner.data.user;
  }, TEST_TIMEOUT);

  afterAll(async () => {
    if (nonOwnerUser) {
      await deleteTestUser(nonOwnerUser.id);
    }
    // Clean up products first, then company (FK constraint)
    if (personalProductId) {
      await db
        .delete(catalogProducts)
        .where(eq(catalogProducts.id, personalProductId));
    }
    if (companyProductId) {
      await db
        .delete(catalogProducts)
        .where(eq(catalogProducts.id, companyProductId));
    }
    if (testCompanyId) {
      await db.delete(companies).where(eq(companies.id, testCompanyId));
    }
  });

  // ── Personal product ──────────────────────────────────────────────────────

  it("creates two separately priced sizes and raises only the selected group's prices", async () => {
    const logger = createEndpointLogger(false, "en-US");
    const [group] = await db
      .insert(productCategories)
      .values({ companyId: testCompanyId, ownerUserId: adminUser.id, name: "Sizes" })
      .returning({ id: productCategories.id });
    if (!group) {
      expect(group).toBeDefined();
      return;
    }
    const details = {
      name: "Catalog size test",
      imageUrl: undefined,
      companyId: testCompanyId,
      categoryId: group.id,
      type: ProductType.PHYSICAL,
      basePrice: 0,
      currency: "EUR",
      isSubscription: false,
    };
    const products = [{ name: "Small", price: 18 }, { name: "Large", price: 25.13 }];
    try {
      const emptyGroup = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listEndpoints.GET,
        data: { filters: { companyId: testCompanyId, categoryId: group.id } },
        user: adminUser,
      });
      expect(emptyGroup.success && emptyGroup.data).toMatchObject({
        selectedCategoryId: group.id,
        selectedCategoryName: "Sizes",
        total: 0,
      });
      const duplicate = await CatalogCreateRepository.createProduct(
        { details, variants: [{ name: "Small", price: 18 }, { name: "SMALL", price: 18 }] },
        logger, adminUser.id,
      );
      expect(duplicate.success).toBe(false);
      const created = await CatalogCreateRepository.createProduct(
        { details, variants: products }, logger, adminUser.id,
      );
      expect(created.success).toBe(true);
      if (!created.success) {
        return;
      }
      expect(created.data.result.variants?.map(({ price }) => price)).toEqual([18, 25.13]);
      const request = {
        ids: [],
        priceGroup: { companyId: testCompanyId, categoryId: group.id, rate: 0.05 },
      };
      if (nonOwnerUser) {
        const denied = await ProductBulkUpdateRepository.bulkUpdate(
          nonOwnerUser.id, request, logger, "en-US",
        );
        expect(denied.success).toBe(false);
      }
      const preview = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: listEndpoints.GET,
        data: {
          filters: { companyId: testCompanyId, categoryId: group.id },
          priceChangeRate: 0.05,
        },
        user: adminUser,
      });
      expect(preview.success).toBe(true);
      if (preview.success) {
        expect(preview.data.selectedCategoryName).toBe("Sizes");
        expect(preview.data.products.map(({ basePrice, previewPrice }) => ({
          basePrice, previewPrice,
        }))).toEqual([
          { basePrice: 25.13, previewPrice: 26.39 },
          { basePrice: 18, previewPrice: 18.9 },
        ]);
      }
      const updated = await ProductBulkUpdateRepository.bulkUpdate(
        adminUser.id, request, logger, "en-US",
      );
      expect(updated.success).toBe(true);
      if (updated.success) {
        expect(updated.data.updated).toBe(2);
      }
      const rows = await db.select({
        name: catalogProducts.name,
        basePrice: catalogProducts.basePrice,
        variantGroupId: catalogProducts.variantGroupId,
      }).from(catalogProducts).where(eq(catalogProducts.categoryId, group.id));
      expect(rows).toHaveLength(2);
      expect(rows[0]?.variantGroupId).toBeTruthy();
      expect(new Set(rows.map(({ variantGroupId }) => variantGroupId)).size).toBe(1);
      expect(rows.map(({ basePrice }) => basePrice).sort((a, b) => a - b)).toEqual([18.9, 26.39]);
      const [outside] = await db.select({ price: catalogProducts.basePrice })
        .from(catalogProducts).where(eq(catalogProducts.id, companyProductId));
      expect(outside?.price).toBe(200);
    } finally {
      await db.delete(catalogProducts).where(eq(catalogProducts.categoryId, group.id));
      await db.delete(productCategories).where(eq(productCategories.id, group.id));
    }
  });

  it("creates opening stock atomically and records breakage as a positive entry", async () => {
    const warehouseId = crypto.randomUUID();
    const logger = createEndpointLogger(false, "en-US");
    const name = `Opening stock ${warehouseId}`;
    const details = {
      name,
      companyId: testCompanyId,
      type: ProductType.PHYSICAL,
      basePrice: 12.5,
      defaultTaxRate: 0.19,
      currency: "EUR",
      isSubscription: false,
      imageUrl: undefined,
      openingQuantity: 20,
      openingWarehouseId: warehouseId,
    };
    await db.insert(warehouses).values({
      id: warehouseId,
      companyId: testCompanyId,
      name: "Stock test warehouse",
      code: warehouseId,
      negativeStockPolicy: "ALLOW",
      isActive: false,
      isDefault: true,
    });
    try {
      const rejected = await CatalogCreateRepository.createProduct(
        { details }, logger, adminUser.id,
      );
      expect(rejected.success).toBe(false);
      expect(await db.$count(catalogProducts, eq(catalogProducts.name, name))).toBe(0);
      await db.update(warehouses).set({ isActive: true }).where(eq(warehouses.id, warehouseId));
      const saved = await CatalogCreateRepository.createProduct(
        { details: { ...details, openingWarehouseId: undefined } }, logger, adminUser.id,
      );
      expect(saved.success).toBe(true);
      if (!saved.success) {
        return;
      }
      const productId = saved.data.result.id;
      expect(saved.data.result.openingQuantity).toBe(20);
      expect(saved.data.result.defaultTaxRate).toBe(0.19);
      expect(saved.data.result.companyId).toBe(testCompanyId);
      const issue = { warehouseId, productId, breakage: true };
      const excessive = await InventoryStockIssueRepository.issueStock(
        { ...issue, quantity: 21 }, adminUser.id, logger,
      );
      expect(excessive.success).toBe(false);
      const broken = await InventoryStockIssueRepository.issueStock(
        { ...issue, quantity: 3 }, adminUser.id, logger,
      );
      expect(broken.success && broken.data.result.quantityOnHand).toBe(17);
      const moves = await db.select({ quantity: stockMovements.quantity })
        .from(stockMovements).where(eq(stockMovements.productId, productId));
      expect(moves.map(({ quantity }) => quantity).toSorted((a, b) => a - b)).toEqual([-3, 20]);
    } finally {
      await db.delete(stockMovements).where(eq(stockMovements.warehouseId, warehouseId));
      await db.delete(stockLevels).where(eq(stockLevels.warehouseId, warehouseId));
      await db.delete(warehouses).where(eq(warehouses.id, warehouseId));
      await db.delete(catalogProducts).where(eq(catalogProducts.name, name));
    }
  });

  it(
    "CP1: personal product owner can update it successfully",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateEndpoints.PATCH,
        data: { fields: { name: "Updated Personal Product" } },
        urlPathParams: { productId: personalProductId },
        user: adminUser,
      });

      expect(
        result.success,
        `Update failed: ${result.success ? "" : JSON.stringify(result)}`,
      ).toBe(true);
      if (result.success) {
        expect(result.data.result.id).toBe(personalProductId);
        expect(result.data.result.name).toBe("Updated Personal Product");
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "CP2: non-owner cannot update personal product (NOT_FOUND)",
    async () => {
      if (!nonOwnerUser) {
        // oxlint-disable-next-line restricted-syntax
        throw new Error("Missing catalog test account");
      }
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateEndpoints.PATCH,
        data: { fields: { name: "Hacked" } },
        urlPathParams: { productId: personalProductId },
        user: nonOwnerUser,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        // Query filters by ownerUserId so non-owner gets NOT_FOUND (not FORBIDDEN)
        expect(result.errorType?.errorCode).toBe(
          ErrorResponseTypes.NOT_FOUND.errorCode,
        );
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "CP3: empty fields object returns VALIDATION_ERROR",
    async () => {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateEndpoints.PATCH,
        data: { fields: {} },
        urlPathParams: { productId: personalProductId },
        user: adminUser,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType?.errorCode).toBe(
          ErrorResponseTypes.VALIDATION_ERROR.errorCode,
        );
      }
    },
    TEST_TIMEOUT,
  );

  // ── Company product ───────────────────────────────────────────────────────

  it(
    "CP4: company product owner with ADMIN role can update it",
    async () => {
      // Admin has ADMIN role in the company (set in beforeAll)
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateEndpoints.PATCH,
        data: { fields: { name: "Updated Company Product" } },
        urlPathParams: { productId: companyProductId },
        user: adminUser,
      });

      expect(
        result.success,
        `Update failed: ${result.success ? "" : JSON.stringify(result)}`,
      ).toBe(true);
      if (result.success) {
        expect(result.data.result.id).toBe(companyProductId);
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "CP5: company product — downgraded to MEMBER role returns FORBIDDEN",
    async () => {
      const adminUserId = adminUser.id;

      // Downgrade to MEMBER
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.MEMBER })
        .where(
          and(
            eq(companyMembers.userId, adminUserId),
            eq(companyMembers.companyId, testCompanyId),
          ),
        );

      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: updateEndpoints.PATCH,
        data: { fields: { name: "Should Fail" } },
        urlPathParams: { productId: companyProductId },
        user: adminUser,
      });

      expect(result.success).toBe(false);
      if (!result.success) {
        expect(result.errorType?.errorCode).toBe(
          ErrorResponseTypes.FORBIDDEN.errorCode,
        );
      }

      // Restore ADMIN role
      await db
        .update(companyMembers)
        .set({ role: CompanyMemberRole.ADMIN })
        .where(
          and(
            eq(companyMembers.userId, adminUserId),
            eq(companyMembers.companyId, testCompanyId),
          ),
        );
    },
    TEST_TIMEOUT,
  );
  it(
    "CP6: creator removed from the company can no longer read its product",
    async () => {
      const adminUserId = adminUser.id;
      const membership = and(
        eq(companyMembers.userId, adminUserId),
        eq(companyMembers.companyId, testCompanyId),
      );
      await db
        .update(companyMembers)
        .set({ isActive: false })
        .where(membership);

      try {
        const read = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: getEndpoints.GET,
          data: undefined,
          urlPathParams: { productId: companyProductId },
          user: adminUser,
        });
        expect(read.success).toBe(false);
        if (!read.success) {
          expect(read.errorType?.errorCode).toBe(
            ErrorResponseTypes.FORBIDDEN.errorCode,
          );
        }

        const list = await sendTestRequest({
          toolExecutionContext: undefined,
          endpoint: listEndpoints.GET,
          data: {},
          user: adminUser,
        });
        expect(list.success).toBe(true);
        if (list.success) {
          const ids = list.data.products.map((product) => product.id);
          expect(ids).not.toContain(companyProductId);
        }
      } finally {
        await db
          .update(companyMembers)
          .set({ isActive: true })
          .where(membership);
      }
    },
    TEST_TIMEOUT,
  );

  it(
    "CP7: a company product only takes a category of the same company",
    async () => {
      const [personal, own] = await db
        .insert(productCategories)
        .values([
          { ownerUserId: adminUser.id, companyId: null, name: "Personal cat" },
          {
            ownerUserId: adminUser.id,
            companyId: testCompanyId,
            name: "Company cat",
          },
        ])
        .returning({ id: productCategories.id });
      try {
        const update = (categoryId: string | undefined) =>
          sendTestRequest({
            toolExecutionContext: undefined,
            endpoint: updateEndpoints.PATCH,
            data: { fields: { categoryId } },
            urlPathParams: { productId: companyProductId },
            user: adminUser,
          });
        const foreign = await update(personal?.id);
        expect(foreign.success).toBe(false);
        if (!foreign.success) {
          expect(foreign.errorType?.errorCode).toBe(
            ErrorResponseTypes.VALIDATION_ERROR.errorCode,
          );
        }
        expect((await update(own?.id)).success).toBe(true);
      } finally {
        await db
          .update(catalogProducts)
          .set({ categoryId: null })
          .where(eq(catalogProducts.id, companyProductId));
        for (const row of [personal, own]) {
          if (row) {
            await db
              .delete(productCategories)
              .where(eq(productCategories.id, row.id));
          }
        }
      }
    },
    TEST_TIMEOUT,
  );
});

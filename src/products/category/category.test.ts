import { eq } from "drizzle-orm";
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

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";

import { catalogProducts, productCategories } from "../db";
import { ProductType } from "../enum";
import record from "./[categoryId]/get/definition";
import update from "./[categoryId]/update/definition";
import list from "./list/definition";

describe("Product categories of a company", () => {
  const companyId = crypto.randomUUID();
  const prints = crypto.randomUUID();
  const posters = crypto.randomUUID();
  const services = crypto.randomUUID();
  let owner: JwtPrivatePayloadType;
  let stranger: JwtPrivatePayloadType | undefined;

  const names = async (isActive?: boolean): Promise<string[]> => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: list.GET,
      data: { filters: { companyId, isActive } },
      user: owner,
    });
    return result.success ? result.data.categories.map((row) => row.name) : [];
  };

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    await db.insert(companies).values({
      id: companyId,
      ownerUserId: owner.id,
      name: "Category fixture",
      type: CompanyType.B2B,
      currency: "EUR",
    });
    await db.insert(companyMembers).values({
      companyId,
      userId: owner.id,
      role: CompanyMemberRole.OWNER,
    });
    const shared = { companyId, ownerUserId: owner.id };
    await db.insert(productCategories).values([
      { ...shared, id: prints, name: "Prints", sortOrder: 2 },
      { ...shared, id: services, name: "Services", sortOrder: 1 },
    ]);
    await db.insert(productCategories).values({
      ...shared,
      id: posters,
      name: "Posters",
      parentId: prints,
      sortOrder: 2,
    });
    await db.insert(catalogProducts).values({
      ...shared,
      name: "Poster A2",
      type: ProductType.PHYSICAL,
      basePrice: 12,
      currency: "EUR",
      categoryId: posters,
    });
    const other = await createTestUser(
      `category-stranger-${crypto.randomUUID()}@example.com`,
    );
    stranger = other.success ? other.data.user : undefined;
  }, 60_000);

  afterAll(async () => {
    await db
      .delete(catalogProducts)
      .where(eq(catalogProducts.companyId, companyId));
    await db
      .delete(productCategories)
      .where(eq(productCategories.companyId, companyId));
    await db.delete(companies).where(eq(companies.id, companyId));
    if (stranger) {
      await deleteTestUser(stranger.id);
    }
  });

  it("lists them in their order, then by name", async () => {
    expect(await names()).toEqual(["Services", "Posters", "Prints"]);
  });

  it("shows the parent and how many products are in it", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: record.GET,
      urlPathParams: { categoryId: posters },
      user: owner,
    });
    expect(result.success && result.data).toMatchObject({
      name: "Posters",
      parentName: "Prints",
      productCount: 1,
      canWrite: true,
    });
  });

  it("renames and hides without touching the rest", async () => {
    const result = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: update.PATCH,
      urlPathParams: { categoryId: posters },
      data: { name: "Wall posters", isActive: false },
      user: owner,
    });
    expect(result.success).toBe(true);
    const [row] = await db
      .select()
      .from(productCategories)
      .where(eq(productCategories.id, posters));
    expect(row).toMatchObject({
      name: "Wall posters",
      isActive: false,
      parentId: prints,
      sortOrder: 2,
    });
    expect(await names(true)).toEqual(["Services", "Prints"]);
    expect(await names(false)).toEqual(["Wall posters"]);
  });

  it("refuses a category below itself", async () => {
    for (const parentId of [prints, posters]) {
      const result = await sendTestRequest({
        toolExecutionContext: undefined,
        endpoint: update.PATCH,
        urlPathParams: { categoryId: prints },
        data: { parentId },
        user: owner,
      });
      expect(result.success).toBe(false);
      expect(!result.success && result.errorType.errorCode).toBe(
        ErrorResponseTypes.VALIDATION_ERROR.errorCode,
      );
    }
  });

  it("keeps people outside the company out", async () => {
    expect(stranger).toBeDefined();
    if (!stranger) {
      return;
    }
    const read = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: record.GET,
      urlPathParams: { categoryId: prints },
      user: stranger,
    });
    const write = await sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: update.PATCH,
      urlPathParams: { categoryId: prints },
      data: { name: "Taken" },
      user: stranger,
    });
    expect(read.success).toBe(false);
    expect(write.success).toBe(false);
    const [row] = await db
      .select({ name: productCategories.name })
      .from(productCategories)
      .where(eq(productCategories.id, prints));
    expect(row?.name).toBe("Prints");
  });
});

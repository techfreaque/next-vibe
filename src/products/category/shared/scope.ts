/**
 * A product or sub-category may only point at a category of the same scope:
 * the same company, or (for personal items) the caller's own personal
 * categories. Foreign ids are refused instead of stored as dangling links.
 */

import "server-only";

import { and, eq, isNull } from "drizzle-orm";
import { db } from "next-vibe/database";

import { productCategories } from "../../db";

export async function categoryInScope(
  categoryId: string | null | undefined,
  companyId: string | null | undefined,
  userId: string,
): Promise<boolean> {
  if (!categoryId) {
    return true;
  }
  return (
    (await categoryNameInScope(categoryId, companyId, userId)) !== undefined
  );
}

export async function categoryNameInScope(
  categoryId: string,
  companyId: string | null | undefined,
  userId: string,
): Promise<string | undefined> {
  const [category] = await db
    .select({ name: productCategories.name })
    .from(productCategories)
    .where(
      and(
        eq(productCategories.id, categoryId),
        companyId
          ? eq(productCategories.companyId, companyId)
          : and(
              isNull(productCategories.companyId),
              eq(productCategories.ownerUserId, userId),
            ),
      ),
    )
    .limit(1);
  return category?.name;
}

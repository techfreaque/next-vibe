import "server-only";

import { and, eq, exists, or } from "drizzle-orm";

import { companies } from "@/companies/db";
import { supplierProviderBindings } from "@/finance/supplier-evidence/db";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import { db } from "../../database";

/** Navigation relevance for an already authorized workspace company. */
export async function readHiddenCompanyMenuRoutes(
  companyId: string,
): Promise<string[]> {
  const digitalProducts = db
    .select({ id: catalogProducts.id })
    .from(catalogProducts)
    .where(
      and(
        eq(catalogProducts.companyId, companyId),
        eq(catalogProducts.type, ProductType.DIGITAL),
      ),
    );
  const providerBindings = db
    .select({ provider: supplierProviderBindings.provider })
    .from(supplierProviderBindings)
    .where(eq(supplierProviderBindings.companyId, companyId));
  const [companyWithDigitalStock] = await db
    .select({ id: companies.id })
    .from(companies)
    .where(
      and(
        eq(companies.id, companyId),
        or(exists(digitalProducts), exists(providerBindings)),
      ),
    )
    .limit(1);
  return companyWithDigitalStock ? [] : ["inventory-digital-stock"];
}

/**
 * DATANORM import on a real database: the preview writes nothing, new
 * articles become products with a supplier price per unit, a later price
 * file keeps the article's price unit and a deletion archives the price.
 */

import { afterAll, beforeAll, describe, expect, it } from "bun:test";
import { eq, sql } from "drizzle-orm";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { resolveTestAdminUser } from "next-vibe/tooling/testing/testing-suite/resolve-test-user";
import { sendTestRequest } from "next-vibe/tooling/testing/testing-suite/send-test-request";

import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRole, CompanyType } from "@/companies/enum";
import { contactPartners } from "@/contacts/db";
import { catalogProducts, productCategories } from "@/products/db";

import { purchasingVendorPrices } from "../../db";
import datanormImport from "./definition";

const TIMEOUT = 60_000;
const HEADER = `V 111119${"Testkatalog".padEnd(115)}04EUR`;

const upload = (
  filename: string,
  ...lines: string[]
): { filename: string; file: string } => ({
  filename,
  file: Buffer.from([HEADER, ...lines].join("\r\n")).toString("base64"),
});

const delivery = [
  upload(
    "DATANORM.001",
    // List price 350.00 for 100 m, 40.5 % discount from the group.
    "A;N;12345678;00;Kupferrohr 15x1mm;Stangen 5 m;1;2;M;35000;RG01;010;;",
    "A;N;777;00;Bogen;90 Grad;2;0;ST;125;;010;;",
  ),
  upload("DATANORM.RAB", "R;;RG01;1;4050;Rohre;"),
  upload("DATANORM.WRG", "S;;010;Rohrsysteme;0101;Kupfer;"),
];

describe("DATANORM import", () => {
  let owner: JwtPrivatePayloadType;
  let companyId = "";
  let vendorId = "";

  beforeAll(async () => {
    owner = await resolveTestAdminUser();
    const [company] = await db
      .insert(companies)
      .values({
        name: `DATANORM test ${crypto.randomUUID().slice(0, 8)}`,
        type: CompanyType.B2B,
        ownerUserId: owner.id,
        currency: "EUR",
        country: "DE",
      })
      .returning({ id: companies.id });
    companyId = company?.id ?? "";
    await db.insert(companyMembers).values({
      companyId,
      userId: owner.id,
      role: CompanyMemberRole.OWNER,
      invitedByUserId: owner.id,
      isActive: true,
    });
    const [vendor] = await db
      .insert(contactPartners)
      .values({ companyId, name: "Muster Grosshandel", isVendor: true })
      .returning({ id: contactPartners.id });
    vendorId = vendor?.id ?? "";
  }, TIMEOUT);

  afterAll(async () => {
    for (const table of [
      sql`purchasing_vendor_prices`,
      sql`catalog_products`,
      sql`product_categories`,
      sql`contact_partners`,
      sql`company_members`,
    ]) {
      await db.execute(
        sql`delete from ${table} where company_id = ${companyId}`,
      );
    }
    await db.delete(companies).where(eq(companies.id, companyId));
  }, TIMEOUT);

  const run = (
    files: { filename: string; file: string }[],
    enter: boolean,
  ): ReturnType<typeof sendTestRequest<typeof datanormImport.POST>> =>
    sendTestRequest({
      toolExecutionContext: undefined,
      endpoint: datanormImport.POST,
      data: { companyId, vendorId, files, enter },
      user: owner,
    });
  const prices = (): Promise<(typeof purchasingVendorPrices.$inferSelect)[]> =>
    db
      .select()
      .from(purchasingVendorPrices)
      .where(eq(purchasingVendorPrices.companyId, companyId));

  it(
    "shows the delivery first and then creates products and prices",
    async () => {
      const preview = await run(delivery, false);
      expect(preview.success && preview.data).toMatchObject({
        entered: false,
        newCount: 2,
        categoryCount: 1,
        unreadableCount: 0,
        withoutListPriceCount: 1,
      });
      expect(await prices()).toEqual([]);

      const entered = await run(delivery, true);
      expect(entered.success && entered.data.entered).toBe(true);
      const rows = await prices();
      expect(
        rows.find((row) => row.vendorProductCode === "12345678"),
      ).toMatchObject({ price: 2.0825, priceUnit: 100, isPreferred: true });
      const products = await db
        .select()
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, companyId));
      expect(products.find((row) => row.sku === "12345678")).toMatchObject({
        name: "Kupferrohr 15x1mm Stangen 5 m",
        basePrice: 3.5,
        purchasePrice: 2.0825,
        defaultTaxRate: 0.19,
        unit: "M",
      });
      expect(products.find((row) => row.sku === "777")?.unit).toBe("piece");
      const categories = await db
        .select()
        .from(productCategories)
        .where(eq(productCategories.companyId, companyId));
      expect(categories.map((row) => row.name)).toEqual(["Rohrsysteme"]);

      const again = await run(delivery, true);
      expect(again.success && again.data).toMatchObject({
        newCount: 0,
        unchangedCount: 2,
      });
    },
    TIMEOUT,
  );

  it(
    "takes gzipped files in code page 850 and names a broken line",
    async () => {
      const text = [
        HEADER,
        "A;N;888;00;\u0099lk\u0081hler;Gr\u0094\u00e1e;2;0;ST;100;;010;;",
        "A;N;889;00;kaputt",
        "A;N;890;00;Muffe;;2;0;ST;100;;010;;",
      ].join("\r\n");
      const result = await run(
        [
          {
            filename: "DATANORM.003",
            file: Buffer.from(
              Bun.gzipSync(new Uint8Array(Buffer.from(text, "latin1"))),
            ).toString("base64"),
          },
        ],
        true,
      );
      expect(result.success && result.data).toMatchObject({
        newCount: 2,
        unreadable: ["DATANORM.003:3"],
      });
      expect(
        (await prices()).find((row) => row.vendorProductCode === "888")
          ?.vendorProductName,
      ).toBe("Ölkühler Größe");
    },
    TIMEOUT,
  );

  it(
    "takes a price file per the article's price unit and archives deletions",
    async () => {
      const changed = await run(
        [
          upload("DATPREIS.001", "P;A;12345678;2;24000;;;;;;;"),
          upload("DATANORM.002", "A;L;777;00;;;1;0;ST;0;;;;"),
        ],
        true,
      );
      expect(changed.success && changed.data).toMatchObject({
        updatedCount: 1,
        archivedCount: 1,
      });
      const rows = await prices();
      expect(
        rows.find((row) => row.vendorProductCode === "12345678")?.price,
      ).toBe(2.4);
      expect(
        rows.find((row) => row.vendorProductCode === "777")?.isActive,
      ).toBe(false);
    },
    TIMEOUT,
  );

  it(
    "gives a renumbered article its new number and keeps its product",
    async () => {
      const files = [
        upload(
          "DATANORM.004",
          "A;X;12345678;CU-15;;",
          "B;N;CU-15;KUPFER;;;;;;4012345678901;;;;;;;",
          "A;N;890;00;Muffe;;2;0;ST;100;;010;;",
          "B;N;890;MUFFE;;;;;;4012345678918;;;;;;;",
        ),
      ];
      const preview = await run(files, false);
      expect(preview.success && preview.data).toMatchObject({
        renumberedCount: 1,
        newCount: 0,
      });
      expect(
        preview.success &&
          preview.data.rows.find((row) => row.number === "CU-15"),
      ).toMatchObject({ oldNumber: "12345678", change: "changeNumber" });

      const before = (await prices()).find(
        (row) => row.vendorProductCode === "12345678",
      );
      const entered = await run(files, true);
      expect(entered.success && entered.data.entered).toBe(true);
      expect(
        (await prices()).find((row) => row.vendorProductCode === "CU-15"),
      ).toMatchObject({ id: before?.id, productId: before?.productId });
      const products = await db
        .select()
        .from(catalogProducts)
        .where(eq(catalogProducts.companyId, companyId));
      expect(products.find((row) => row.id === before?.productId)?.sku).toBe(
        "CU-15",
      );
      // A known article without a barcode gets the one the file names.
      expect(products.find((row) => row.sku === "890")?.ean).toBe(
        "4012345678918",
      );
    },
    TIMEOUT,
  );
});

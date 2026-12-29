import { applyTestMigrations } from "next-vibe/tooling/testing/testing-suite/test-database";
/**
 * Custom fields and list bulk edits on a real (in-memory) Postgres:
 * definitions, typed values, list columns, list filters, roles, and the
 * per-row permission results of a product bulk edit.
 */

import { PGlite } from "@electric-sql/pglite";
import { afterAll, beforeAll, describe, expect, mock, test } from "bun:test";
import { and, eq } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import {
  formatCustomColumnFilter,
  runBulkEdit,
} from "next-vibe/core/definition/custom-columns";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { ErrorResponseTypes } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";
import { looseTable } from "next-vibe/tooling/testing/testing-suite/loose-table";

import { contactPartners } from "@/contacts/db";
import { PartnerBulkUpdateRepository } from "@/contacts/partner/bulk-update/repository";
import { ProductBulkUpdateRepository } from "@/products/catalog/bulk-update/repository";
import { catalogProducts } from "@/products/db";

import { companyMembers } from "../db";
import { CompanyMemberRole } from "../enum";
import { CustomFieldUpdateRepository } from "./[fieldId]/update/repository";
import { CustomFieldCreateRepository } from "./create/repository";
import {
  CustomFieldEntity,
  CustomFieldStatusFilter,
  CustomFieldType,
} from "./enum";
import { CustomFieldListRepository } from "./list/repository";
import { customColumnsForList, customFieldFilterCondition } from "./repository";
import { CustomFieldValuesRepository } from "./values/repository";

const pg = new PGlite();
const db = drizzle(pg);
mock.module("next-vibe/database", () => ({ db }));

// The contact update itself is covered by the contacts tests; here it only
// answers per id so the bulk edit's own handling is visible.
const partnerUpdates: string[] = [];
mock.module("@/contacts/partner/[partnerId]/update/repository", () => ({
  PartnerUpdateRepository: {
    updatePartner: (
      userId: string,
      partnerId: string,
    ): Promise<
      | { success: true; data: { id: string } }
      | {
          success: false;
          message: string;
          errorType: typeof ErrorResponseTypes.FORBIDDEN;
        }
    > => {
      partnerUpdates.push(partnerId);
      return Promise.resolve(
        userId === owner
          ? { success: true, data: { id: partnerId } }
          : {
              success: false,
              message: "forbidden",
              errorType: ErrorResponseTypes.FORBIDDEN,
            },
      );
    },
  },
}));

const logger = createEndpointLogger(false, defaultLocale);
const locale = defaultLocale;

const owner = crypto.randomUUID();
const member = crypto.randomUUID();
const viewer = crypto.randomUUID();
const outsider = crypto.randomUUID();
const company = crypto.randomUUID();
const otherCompany = crypto.randomUUID();
const productA = crypto.randomUUID();
const productB = crypto.randomUUID();
const foreignProduct = crypto.randomUUID();
const partner = crypto.randomUUID();
const platformAccount = crypto.randomUUID();

beforeAll(async () => {
  await pg.exec(`
    CREATE TABLE users (id uuid PRIMARY KEY, email text NOT NULL);
    CREATE TABLE companies (
      id uuid PRIMARY KEY, name text NOT NULL,
      is_active boolean NOT NULL DEFAULT true
    );
    CREATE TABLE company_members (
      id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
      company_id uuid NOT NULL REFERENCES companies(id),
      user_id uuid NOT NULL REFERENCES users(id),
      role text NOT NULL, is_active boolean NOT NULL DEFAULT true,
      invited_by_user_id uuid, joined_at timestamp NOT NULL DEFAULT now(),
      created_at timestamp NOT NULL DEFAULT now(), updated_at timestamp NOT NULL DEFAULT now()
    );
    ${looseTable(catalogProducts)}
    ${looseTable(contactPartners)}
  `);
  await applyTestMigrations(pg, "20261211175504_custom_fields");
  for (const id of [owner, member, viewer, outsider]) {
    await pg.query("INSERT INTO users (id, email) VALUES ($1, $2)", [
      id,
      `${id}@example.test`,
    ]);
  }
  await pg.query("INSERT INTO companies (id, name) VALUES ($1, $2), ($3, $4)", [
    company,
    "Example Ltd",
    otherCompany,
    "Other Ltd",
  ]);
  await db.insert(companyMembers).values([
    { companyId: company, userId: owner, role: CompanyMemberRole.ADMIN },
    { companyId: company, userId: member, role: CompanyMemberRole.MEMBER },
    { companyId: company, userId: viewer, role: CompanyMemberRole.VIEWER },
    {
      companyId: otherCompany,
      userId: outsider,
      role: CompanyMemberRole.ADMIN,
    },
  ]);
  for (const [id, companyId, name] of [
    [productA, company, "Alpha"],
    [productB, company, "Beta"],
    [foreignProduct, otherCompany, "Foreign"],
  ] as const) {
    await pg.query(
      `INSERT INTO catalog_products (id, company_id, name, type, base_price, currency, is_active)
       VALUES ($1, $2, $3, 'service', 10, 'EUR', true)`,
      [id, companyId, name],
    );
  }
});
afterAll(() => pg.close());

beforeAll(async () => {
  await pg.query(
    "INSERT INTO contact_partners (id, company_id, name) VALUES ($1, $2, $3)",
    [partner, company, "Nordlicht GmbH"],
  );
});

async function createField(
  userId: string,
  label: string,
  fieldType: (typeof CustomFieldType)[keyof typeof CustomFieldType],
  extra: { optionsText?: string; required?: boolean } = {},
): ReturnType<typeof CustomFieldCreateRepository.create> {
  return await CustomFieldCreateRepository.create(
    {
      companyId: company,
      entity: CustomFieldEntity.PRODUCT,
      label,
      fieldType,
      optionsText: extra.optionsText,
      required: extra.required ?? false,
      showInList: true,
    },
    userId,
    logger,
    locale,
  );
}

describe("custom field definitions", () => {
  test("admins define typed fields with stable keys", async () => {
    const region = await createField(
      owner,
      "Sales region",
      CustomFieldType.CHOICE,
      {
        optionsText: "North\nSouth\n\nNorth",
      },
    );
    expect(region).toMatchObject({
      success: true,
      data: { key: "sales_region" },
    });
    expect(
      await createField(owner, "Shelf life days", CustomFieldType.NUMBER),
    ).toMatchObject({
      success: true,
      data: { key: "shelf_life_days" },
    });
    expect(
      await createField(owner, "Notes", CustomFieldType.TEXT),
    ).toMatchObject({
      success: true,
    });
  });

  test("labels are unique per entity, choices need options, members cannot define", async () => {
    expect(
      await createField(owner, "sales REGION", CustomFieldType.TEXT),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.CONFLICT,
    });
    expect(
      await createField(owner, "Colour", CustomFieldType.CHOICE),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
    expect(
      await createField(member, "Colour", CustomFieldType.TEXT),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  });

  test("definition actions match the selected company's role", async () => {
    const list = (
      userId: string,
    ): ReturnType<typeof CustomFieldListRepository.list> =>
      CustomFieldListRepository.list(
        { companyId: company, status: CustomFieldStatusFilter.ACTIVE },
        userId,
        logger,
        locale,
      );
    const manager = await list(owner);
    expect(manager).toMatchObject({
      success: true,
      data: { canCreate: true },
    });
    expect(manager.success && manager.data.fields.every((field) => field.canManage)).toBe(true);
    for (const userId of [member, viewer]) {
      const readOnly = await list(userId);
      expect(readOnly).toMatchObject({
        success: true,
        data: { canCreate: false, total: 3 },
      });
      expect(readOnly.success && readOnly.data.fields.some((field) => field.canManage)).toBe(false);
    }
    expect((await list(outsider)).success).toBe(false);
    const field = manager.success ? manager.data.fields[0] : undefined;
    expect(field).toBeDefined();
    if (field) {
      expect(
        await CustomFieldUpdateRepository.update(
          field.id,
          { label: "Unauthorized rename" },
          member,
          logger,
          locale,
        ),
      ).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.FORBIDDEN,
      });
    }
  });
});

describe("custom field values", () => {
  const save = (
    userId: string,
    recordId: string,
    values: Record<string, string | number | boolean | null>,
  ): ReturnType<typeof CustomFieldValuesRepository.save> =>
    CustomFieldValuesRepository.save(
      {
        companyId: company,
        entity: CustomFieldEntity.PRODUCT,
        recordId,
        values,
      },
      userId,
      logger,
      locale,
    );

  test("members save typed values and partial saves keep the rest", async () => {
    expect(
      await save(member, productA, {
        sales_region: "North",
        shelf_life_days: 30,
      }),
    ).toMatchObject({ success: true });
    expect(await save(member, productA, { notes: "Fragile" })).toMatchObject({
      success: true,
      data: {
        saved: { sales_region: "North", shelf_life_days: 30, notes: "Fragile" },
      },
    });
    expect(
      await save(member, productB, { sales_region: "South" }),
    ).toMatchObject({
      success: true,
    });
    // An empty value clears the key.
    expect(await save(member, productA, { notes: "" })).toMatchObject({
      success: true,
      data: { saved: { sales_region: "North", shelf_life_days: 30 } },
    });
  });

  test("wrong types, unknown keys, viewers and foreign records are refused", async () => {
    const wrong: Record<string, string>[] = [
      { sales_region: "West" },
      { shelf_life_days: "thirty" },
      { unknown_key: "x" },
    ];
    for (const values of wrong) {
      expect(await save(member, productA, values)).toMatchObject({
        success: false,
        errorType: ErrorResponseTypes.VALIDATION_ERROR,
      });
    }
    expect(await save(viewer, productA, { notes: "x" })).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
    expect((await save(member, foreignProduct, { notes: "x" })).success).toBe(
      false,
    );
  });

  test("viewers read values; outsiders do not", async () => {
    const read = (
      userId: string,
    ): ReturnType<typeof CustomFieldValuesRepository.read> =>
      CustomFieldValuesRepository.read(
        {
          companyId: company,
          entity: CustomFieldEntity.PRODUCT,
          recordId: productA,
        },
        userId,
        logger,
        locale,
      );
    expect(await read(viewer)).toMatchObject({
      success: true,
      data: { canEdit: false, values: { sales_region: "North" } },
    });
    expect((await read(outsider)).success).toBe(false);
  });
});

describe("list columns and filters", () => {
  test("columns carry the definitions and per-row values", async () => {
    const custom = await customColumnsForList(
      company,
      CustomFieldEntity.PRODUCT,
      [productA, productB],
    );
    expect(custom.columns.map(({ key, kind }) => [key, kind])).toEqual([
      ["sales_region", "choice"],
      ["shelf_life_days", "number"],
      ["notes", "text"],
    ]);
    expect(custom.valuesFor(productB)).toMatchObject({ sales_region: "South" });
    expect(custom.valuesFor(null)).toEqual({});
  });

  test("filters narrow by choice, number and text; unknown keys are ignored", async () => {
    const matching = async (filters: string[]): Promise<string[]> => {
      const condition = await customFieldFilterCondition(
        company,
        CustomFieldEntity.PRODUCT,
        catalogProducts.id,
        filters,
      );
      const rows = await db
        .select({ name: catalogProducts.name })
        .from(catalogProducts)
        .where(and(eq(catalogProducts.companyId, company), condition))
        .orderBy(catalogProducts.name);
      return rows.map(({ name }) => name);
    };
    expect(
      await matching([formatCustomColumnFilter("sales_region", "South")]),
    ).toEqual(["Beta"]);
    expect(await matching(["shelf_life_days=30"])).toEqual(["Alpha"]);
    expect(await matching(["shelf_life_days=31"])).toEqual([]);
    expect(
      await matching(["sales_region=North", "shelf_life_days=30"]),
    ).toEqual(["Alpha"]);
    expect(await matching(["nope=1"])).toEqual(["Alpha", "Beta"]);
  });
});

describe("bulk edit", () => {
  test("runBulkEdit keeps order, dedups ids and reports each row", async () => {
    const results = await runBulkEdit(["a", "b", "a"], async (id) =>
      id === "a" ? { success: true } : { success: false, message: "no" },
    );
    expect(results).toEqual([
      { id: "a", ok: true, message: null },
      { id: "b", ok: false, message: "no" },
    ]);
  });

  test("products: each row runs its own permission check", async () => {
    const result = await ProductBulkUpdateRepository.bulkUpdate(
      owner,
      { ids: [productA, productB, foreignProduct], isActive: false },
      logger,
      locale,
    );
    expect(result).toMatchObject({
      success: true,
      data: { updated: 2, failed: 1 },
    });
    if (!result.success) {
      return;
    }
    expect(result.data.results.map(({ id, ok }) => [id, ok])).toEqual([
      [productA, true],
      [productB, true],
      [foreignProduct, false],
    ]);
    const rows = await db
      .select({ id: catalogProducts.id, isActive: catalogProducts.isActive })
      .from(catalogProducts);
    expect(rows.find(({ id }) => id === foreignProduct)?.isActive).toBe(true);
    expect(rows.filter(({ isActive }) => !isActive)).toHaveLength(2);
  });

  test("products: members lack the admin role, an empty change is refused", async () => {
    const result = await ProductBulkUpdateRepository.bulkUpdate(
      member,
      { ids: [productA], unit: "piece" },
      logger,
      locale,
    );
    expect(result).toMatchObject({
      success: true,
      data: { updated: 0, failed: 1 },
    });
    expect(
      await ProductBulkUpdateRepository.bulkUpdate(
        owner,
        { ids: [productA] },
        logger,
        locale,
      ),
    ).toMatchObject({
      success: false,
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  });

  test("contacts: platform accounts fail per row, contacts go through the update", async () => {
    const result = await PartnerBulkUpdateRepository.bulkUpdate(
      owner,
      { ids: [partner, platformAccount], customerPaymentTermsDays: 30 },
      logger,
      locale,
    );
    expect(result).toMatchObject({
      success: true,
      data: { updated: 1, failed: 1 },
    });
    expect(partnerUpdates).toEqual([partner]);
    const denied = await PartnerBulkUpdateRepository.bulkUpdate(
      member,
      { ids: [partner], isVendor: true },
      logger,
      locale,
    );
    expect(denied).toMatchObject({
      success: true,
      data: {
        updated: 0,
        results: [{ id: partner, ok: false, message: "forbidden" }],
      },
    });
  });
});

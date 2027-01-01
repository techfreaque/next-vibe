import "server-only";

import { and, desc, eq, inArray, type SQL, sql } from "drizzle-orm";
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

import { companies } from "@/companies/db";
import { CompanyMemberRole } from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import { PartnerKind, PartnerSalutation } from "@/contacts/enum";
import { PartnerCreateRepository } from "@/contacts/partner/create/repository";
import { validatePartnerIdentifiers } from "@/contacts/partner/shared/checks";
import { CatalogCreateRepository } from "@/products/catalog/create/repository";
import { catalogProducts } from "@/products/db";
import { ProductType } from "@/products/enum";

import type undoDefinition from "./[batchId]/undo/definition";
import { MAX_FILE_BYTES } from "./constants";
import { moveInBatches } from "./db";
import type definition from "./definition";
import { MoveInKind, type MoveInStatus } from "./enum";
import type { MoveInReport } from "./fields";
import { scopedTranslation } from "./i18n";
import {
  MAX_ROWS,
  readAmount,
  readMoveInTable,
  readTaxRate,
  type Table,
  type TableRow,
} from "./read";

type Request = typeof definition.POST.types.RequestOutput;
type Translate = ReturnType<typeof scopedTranslation.scopedT>["t"];

/** What one row would do, and how to do it. */
interface Plan {
  name: string;
  status: Extract<MoveInStatus, "ready" | "exists" | "error">;
  message: string | null;
  create?: () => Promise<ResponseType<{ id: string }>>;
}

const SERVICE_UNITS =
  /^(std|stunde|stunden|h|hour|hours|pauschal|tag|tage)\.?$/iu;

/** ISO code for a code or a German or English country name. */
function countryCode(value: string): string | null {
  const trimmed = value.trim();
  if (/^[A-Za-z]{2}$/u.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const names = ["de", "en"].map(
    (language) => new Intl.DisplayNames([language], { type: "region" }),
  );
  const wanted = trimmed.toLowerCase();
  for (let first = 65; first <= 90; first++) {
    for (let second = 65; second <= 90; second++) {
      const code = String.fromCharCode(first, second);
      // Codes of states that are gone, such as DD, carry today's name.
      if (
        Intl.getCanonicalLocales(`und-${code}`)[0] === `und-${code}` &&
        names.some((n) => n.of(code)?.toLowerCase() === wanted)
      ) {
        return code;
      }
    }
  }
  return null;
}

/**
 * Which of the records anything else points at. Documents keep many of these
 * ids without a foreign key, so the columns are read from the database itself.
 * Prices, stock figures and checks belong to the record and do not count.
 */
async function usedIds(roles: string, ids: string[]): Promise<Set<string>> {
  const columns = await db.execute<{
    table_name: string;
    column_name: string;
  }>(sql`
    SELECT table_name, column_name FROM information_schema.columns
    WHERE table_schema = 'public' AND data_type = 'uuid'
      AND column_name ~ ${`(^|_)(${roles})_id$`}
      AND table_name NOT IN
        ('product_prices', 'stock_levels', 'contact_partner_verifications')
  `);
  const used = new Set<string>();
  for (const { table_name: table, column_name: column } of columns.rows) {
    const found = await db.execute<{ id: string }>(sql`
      SELECT DISTINCT ${sql.identifier(column)} AS id
      FROM ${sql.identifier(table)}
      WHERE ${inArray(sql.identifier(column), ids)}
    `);
    for (const row of found.rows) {
      used.add(row.id);
    }
  }
  return used;
}

const nameKey = (name: string, place: string | null | undefined): string =>
  `${name.trim().toLowerCase()}|${place?.trim().toLowerCase() ?? ""}`;

async function planContacts(
  table: Table,
  data: Request,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  t: Translate,
): Promise<Plan[]> {
  const existing = await db
    .select({
      name: contactPartners.name,
      code: contactPartners.code,
      postalCode: contactPartners.postalCode,
    })
    .from(contactPartners)
    .where(eq(contactPartners.companyId, data.companyId));
  const codes = new Set(existing.flatMap((p) => (p.code ? [p.code] : [])));
  const names = new Set(existing.map((p) => nameKey(p.name, p.postalCode)));

  return table.rows.map(({ values }: TableRow): Plan => {
    const person = !values.company;
    const name =
      values.company ??
      [values.firstName, values.lastName].filter(Boolean).join(" ");
    const error = (message: string): Plan => ({
      name,
      status: "error",
      message,
    });
    if (!name) {
      return error(t("rows.noName"));
    }
    const country = values.country ? countryCode(values.country) : undefined;
    if (country === null) {
      return error(t("rows.country", { value: values.country ?? "" }));
    }
    const role = values.category?.toLowerCase() ?? "";
    const isVendor = role.startsWith("lieferant")
      ? true
      : role.startsWith("kunde")
        ? false
        : table.suppliers || data.kind === MoveInKind.SUPPLIERS;
    const input = {
      companyId: data.companyId,
      name,
      kind: person ? PartnerKind.PERSON : PartnerKind.COMPANY,
      firstName: person ? values.firstName : undefined,
      lastName: person ? values.lastName : undefined,
      salutation: !person
        ? undefined
        : values.salutation?.toLowerCase() === "frau"
          ? PartnerSalutation.MS
          : values.salutation?.toLowerCase() === "herr"
            ? PartnerSalutation.MR
            : undefined,
      isVendor,
      isCustomer: !isVendor,
      code: values.number,
      email: values.email,
      phone: values.phone ?? values.mobile,
      website: values.website,
      vatNumber: values.vatNumber,
      taxId: values.taxId,
      eInvoiceReference: values.reference,
      addressLine1: values.street,
      addressLine2: values.extra,
      postalCode: values.postalCode,
      city: values.city,
      country,
      iban: values.iban,
      bic: values.bic,
      bankAccountHolder: values.accountHolder,
      notes: values.notes,
    };
    const valid = validatePartnerIdentifiers(input, locale);
    if (!valid.success) {
      return error(valid.message);
    }
    const key = nameKey(name, values.postalCode);
    if ((values.number && codes.has(values.number)) || names.has(key)) {
      return { name, status: "exists", message: null };
    }
    names.add(key);
    if (values.number) {
      codes.add(values.number);
    }
    return {
      name,
      status: "ready",
      message: null,
      create: async () => {
        const made = await PartnerCreateRepository.createPartner(
          userId,
          input,
          logger,
          locale,
        );
        return made.success ? success({ id: made.data.partner.id }) : made;
      },
    };
  });
}

async function planProducts(
  table: Table,
  data: Request,
  userId: string,
  logger: EndpointLogger,
  locale: CountryLanguage,
  t: Translate,
): Promise<Plan[]> {
  const [company] = await db
    .select({ currency: companies.currency })
    .from(companies)
    .where(eq(companies.id, data.companyId))
    .limit(1);
  const existing = await db
    .select({ name: catalogProducts.name, sku: catalogProducts.sku })
    .from(catalogProducts)
    .where(eq(catalogProducts.companyId, data.companyId));
  const skus = new Set(existing.flatMap((p) => (p.sku ? [p.sku] : [])));
  const names = new Set(existing.map((p) => p.name.trim().toLowerCase()));

  return table.rows.map(({ values }): Plan => {
    const name = values.name ?? "";
    const error = (message: string): Plan => ({
      name,
      status: "error",
      message,
    });
    if (!name) {
      return error(t("rows.noName"));
    }
    if (name.length > 255) {
      return error(t("rows.tooLong"));
    }
    const price = readAmount(values.price ?? "");
    if (price === null || price < 0) {
      return error(t("rows.price", { value: values.price ?? "" }));
    }
    const taxRate = values.taxRate ? readTaxRate(values.taxRate) : undefined;
    if (taxRate === null) {
      return error(t("rows.taxRate", { value: values.taxRate ?? "" }));
    }
    if (
      (values.number && skus.has(values.number)) ||
      (!values.number && names.has(name.toLowerCase()))
    ) {
      return { name, status: "exists", message: null };
    }
    names.add(name.toLowerCase());
    if (values.number) {
      skus.add(values.number);
    }
    const input = {
      details: {
        companyId: data.companyId,
        name,
        type: SERVICE_UNITS.test(values.unit ?? "")
          ? ProductType.SERVICE
          : ProductType.PHYSICAL,
        productDescription: values.description?.slice(0, 2000),
        sku: values.number?.slice(0, 100),
        unit: values.unit?.slice(0, 50),
        basePrice: price,
        currency: company?.currency ?? "EUR",
        defaultTaxRate: taxRate,
        isSubscription: false,
        imageUrl: undefined,
      },
    };
    return {
      name,
      status: "ready",
      message: null,
      create: async () => {
        const made = await CatalogCreateRepository.createProduct(
          input,
          logger,
          userId,
          locale,
        );
        return made.success ? success({ id: made.data.result.id }) : made;
      },
    };
  });
}

export class MoveInRepository {
  static async run(
    userId: string,
    data: Request,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<typeof definition.POST.types.ResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    const products = data.kind === MoveInKind.PRODUCTS;
    try {
      const member = await CompanyAuthRepository.requireMember(
        userId,
        data.companyId,
        products ? CompanyMemberRole.ADMIN : CompanyMemberRole.MEMBER,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      const bytes = Buffer.from(data.file, "base64");
      const table =
        bytes.length <= MAX_FILE_BYTES ? readMoveInTable(bytes) : null;
      if (!table) {
        return fail({
          message: t("errors.file"),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      if (table.rows.length === 0 || table.rows.length > MAX_ROWS) {
        return fail({
          message: t("errors.rows", { max: MAX_ROWS }),
          errorType: ErrorResponseTypes.VALIDATION_ERROR,
        });
      }
      const plans = await (products ? planProducts : planContacts)(
        table,
        data,
        userId,
        logger,
        locale,
        t,
      );
      const createdIds: string[] = [];
      const rows: MoveInReport["rows"] = [];
      // One after the other: a row may collide with the one before it.
      for (const [index, plan] of plans.entries()) {
        const line = table.rows[index]?.line ?? 0;
        const row = { line, name: plan.name };
        if (!data.apply || !plan.create) {
          rows.push({ ...row, status: plan.status, message: plan.message });
          continue;
        }
        const made = await plan.create();
        if (made.success) {
          createdIds.push(made.data.id);
          rows.push({ ...row, status: "created", message: null });
        } else {
          rows.push({ ...row, status: "error", message: made.message });
        }
      }
      if (createdIds.length > 0) {
        await db.insert(moveInBatches).values({
          companyId: data.companyId,
          kind: data.kind,
          fileName: data.fileName,
          createdIds,
          createdByUserId: userId,
        });
      }
      const count = (status: MoveInStatus): number =>
        rows.filter((row) => row.status === status).length;
      return success({
        report: {
          source: table.source,
          rows,
          ignored: table.ignored,
          ready: count("ready"),
          created: count("created"),
          exists: count("exists"),
          errors: count("error"),
        },
      });
    } catch (error) {
      logger.error("Move-in import failed", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }

  static async list(
    userId: string,
    companyId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<typeof definition.GET.types.ResponseOutput>> {
    const member = await CompanyAuthRepository.requireMember(
      userId,
      companyId,
      CompanyMemberRole.MEMBER,
      logger,
      locale,
    );
    if (!member.success) {
      return member;
    }
    const batches = await db
      .select()
      .from(moveInBatches)
      .where(eq(moveInBatches.companyId, companyId))
      .orderBy(desc(moveInBatches.createdAt))
      .limit(50);
    return success({
      batches: batches.map((batch) => ({
        id: batch.id,
        kind: batch.kind,
        fileName: batch.fileName,
        count: batch.createdIds.length,
        createdAt: batch.createdAt.toISOString(),
        undone: Boolean(batch.undoneAt),
      })),
    });
  }

  /**
   * Deletes what an import created. A record that something already uses is
   * archived instead, so it leaves the lists and documents keep it.
   */
  static async undo(
    userId: string,
    batchId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<typeof undoDefinition.POST.types.ResponseOutput>> {
    const { t } = scopedTranslation.scopedT(locale);
    try {
      const [batch] = await db
        .select()
        .from(moveInBatches)
        .where(eq(moveInBatches.id, batchId))
        .limit(1);
      if (!batch) {
        return fail({
          message: t("errors.notFound"),
          errorType: ErrorResponseTypes.NOT_FOUND,
        });
      }
      const member = await CompanyAuthRepository.requireMember(
        userId,
        batch.companyId,
        CompanyMemberRole.ADMIN,
        logger,
        locale,
      );
      if (!member.success) {
        return member;
      }
      if (batch.undoneAt) {
        return fail({
          message: t("errors.conflict"),
          errorType: ErrorResponseTypes.CONFLICT,
        });
      }
      const products = batch.kind === MoveInKind.PRODUCTS;
      const table = products ? catalogProducts : contactPartners;
      const used = await usedIds(
        products ? "product" : "partner|vendor|customer",
        batch.createdIds,
      );
      const own = (ids: string[]): SQL | undefined =>
        and(eq(table.companyId, batch.companyId), inArray(table.id, ids));
      const unused = batch.createdIds.filter((id) => !used.has(id));
      let removed = 0;
      let kept = 0;
      if (unused.length > 0) {
        const gone = await db
          .delete(table)
          .where(own(unused))
          .returning({ id: table.id });
        removed = gone.length;
      }
      if (used.size > 0) {
        const archived = await db
          .update(table)
          .set({ isActive: false })
          .where(own([...used]))
          .returning({ id: table.id });
        kept = archived.length;
      }
      await db
        .update(moveInBatches)
        .set({ undoneAt: new Date() })
        .where(eq(moveInBatches.id, batch.id));
      return success({ removed, kept });
    } catch (error) {
      logger.error("Move-in undo failed", parseError(error));
      return fail({
        message: t("errors.server"),
        errorType: ErrorResponseTypes.INTERNAL_ERROR,
      });
    }
  }
}

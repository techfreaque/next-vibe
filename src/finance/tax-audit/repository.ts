import "server-only";

import {
  and,
  asc,
  count,
  desc,
  eq,
  gte,
  inArray,
  isNotNull,
  lte,
} from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import {
  type ErrorResponseType,
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { personNames } from "next-vibe/identity/user/names";
import type { EndpointLogger } from "next-vibe/logger/types";

import { datevCompany } from "@/chart-of-accounts/datev/collect";
import { refuseAccess } from "@/chart-of-accounts/datev/shared";
import {
  accountNodes,
  journalEntries,
  journalEntryLines,
} from "@/chart-of-accounts/db";
import { ledgerEntryStatuses } from "@/chart-of-accounts/enum";
import { journalSelection } from "@/chart-of-accounts/shared/journal-selection";
import { fiscalYear } from "@/chart-of-accounts/year-end/model";
import { companies, companyMembers } from "@/companies/db";
import { CompanyMemberRoleOptions } from "@/companies/enum";
import { scopedTranslation as companyText } from "@/companies/i18n";
import { cashBookDesks } from "@/finance/cash-book/db";
import { accountingOriginals } from "@/finance/document-archive/db";
import { archiveZip } from "@/finance/document-archive/zip";
import { paymentBills, paymentInvoices } from "@/payment/db";
import { getCountryProfile } from "@/tax/compliance/profiles";

import { auditChecks } from "./checks";
import type {
  TaxAuditRequestOutput,
  TaxAuditResponseOutput,
} from "./definition";
import type {
  TaxAuditExportRequestOutput,
  TaxAuditExportResponseOutput,
} from "./export/definition";
import { auditFiles } from "./gdpdu";
import { scopedTranslation, type TaxAuditKey } from "./i18n";
import { MAX_AUDIT_LINES } from "./model";
import { procedureBlocks } from "./procedure";
import { rtfDocument } from "./rtf";
import { auditTables } from "./tables";

const isoDay = (date: Date): string => date.toISOString().slice(0, 10);
const germanDay = (iso: string): string =>
  iso.split("-").toReversed().join(".");

type CompanyRow = typeof companies.$inferSelect;

function refuse(
  message: TaxAuditKey,
  errorType: Parameters<typeof fail>[0]["errorType"],
  locale: CountryLanguage,
): ErrorResponseType {
  const { t } = scopedTranslation.scopedT(locale);
  return fail({ message: t(message), errorType });
}

interface AuditYear {
  company: CompanyRow;
  supported: boolean;
  range: { from: string; to: string };
}

export class TaxAuditRepository {
  private static async load(
    data: { companyId: string; year: number },
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<AuditYear>> {
    const refused = await refuseAccess(userId, data.companyId, logger, locale);
    if (refused) {
      return refused;
    }
    const [company] = await db
      .select()
      .from(companies)
      .where(eq(companies.id, data.companyId));
    if (!company) {
      return refuse("errorNotFound", ErrorResponseTypes.NOT_FOUND, locale);
    }
    const { from, through } = fiscalYear(
      data.year,
      company.fiscalYearStart ?? 1,
    );
    return success({
      company,
      supported: getCountryProfile(company.country).auditData === "GDPDU",
      range: { from: isoDay(from), to: isoDay(through) },
    });
  }

  static async overview(
    data: TaxAuditRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxAuditResponseOutput>> {
    try {
      const loaded = await TaxAuditRepository.load(
        data,
        userId,
        logger,
        locale,
      );
      if (!loaded.success) {
        return loaded;
      }
      const { company, supported, range } = loaded.data;
      return success({
        companyName: company.name,
        supported,
        fromOut: range.from,
        toOut: range.to,
        checks: await auditChecks(db, company.id, range),
      });
    } catch (error) {
      logger.error("Audit checks failed", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }

  static async exportYear(
    data: TaxAuditExportRequestOutput,
    userId: string,
    logger: EndpointLogger,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxAuditExportResponseOutput>> {
    try {
      const loaded = await TaxAuditRepository.load(
        data,
        userId,
        logger,
        locale,
      );
      if (!loaded.success) {
        return loaded;
      }
      if (!loaded.data.supported) {
        return refuse(
          "unsupported",
          ErrorResponseTypes.VALIDATION_ERROR,
          locale,
        );
      }
      return data.part === "documentation"
        ? await TaxAuditRepository.documentation(loaded.data)
        : await TaxAuditRepository.dataFiles(loaded.data, locale);
    } catch (error) {
      logger.error("Audit export failed", parseError(error));
      return refuse("errorServer", ErrorResponseTypes.INTERNAL_ERROR, locale);
    }
  }

  private static async dataFiles(
    { company, range }: AuditYear,
    locale: CountryLanguage,
  ): Promise<ResponseType<TaxAuditExportResponseOutput>> {
    const [lines] = await db
      .select({ count: count() })
      .from(journalEntryLines)
      .innerJoin(
        journalEntries,
        eq(journalEntries.id, journalEntryLines.journalEntryId),
      )
      .where(
        and(
          eq(journalEntries.companyId, company.id),
          inArray(journalEntries.status, ledgerEntryStatuses),
          journalSelection({ dateFrom: range.from, dateTo: range.to }),
        ),
      );
    if ((lines?.count ?? 0) > MAX_AUDIT_LINES) {
      return refuse("tooMany", ErrorResponseTypes.VALIDATION_ERROR, locale);
    }
    // One moment for all tables, so that they fit together.
    const tables = await db.transaction(
      async (tx) =>
        auditTables(tx, company.id, range, await datevCompany(tx, company.id)),
      { isolationLevel: "repeatable read", accessMode: "read only" },
    );
    const zip = archiveZip(
      auditFiles(
        {
          name: company.name,
          location: [company.addressLine1, company.postalCode, company.city]
            .filter(Boolean)
            .join(", "),
          comment: `Steuernummer ${company.taxId ?? "-"}, USt-IdNr. ${company.vatNumber ?? "-"}. Erstellt am ${germanDay(isoDay(new Date()))}.`,
        },
        range,
        tables,
      ),
    );
    return success({
      filename: `Pruefung_${range.from}_${range.to}.zip`,
      mimeType: "application/zip",
      tables: tables.map(({ name, rows }) => ({ name, rows: rows.length })),
      contents: Buffer.from(zip).toString("base64"),
    });
  }

  private static async documentation({
    company,
    range,
  }: AuditYear): Promise<ResponseType<TaxAuditExportResponseOutput>> {
    const { t } = companyText.scopedT("de-DE");
    const members = await db
      .select({ userId: companyMembers.userId, role: companyMembers.role })
      .from(companyMembers)
      .where(
        and(
          eq(companyMembers.companyId, company.id),
          eq(companyMembers.isActive, true),
        ),
      )
      .orderBy(asc(companyMembers.createdAt));
    const people = await personNames(
      db,
      members.map(({ userId }) => userId),
    );
    const [accounts] = await db
      .select({ count: count() })
      .from(accountNodes)
      .where(
        and(
          eq(accountNodes.companyId, company.id),
          eq(accountNodes.isPostable, true),
        ),
      );
    const numbered = and(
      eq(paymentInvoices.companyId, company.id),
      isNotNull(paymentInvoices.invoiceSequenceNumber),
    );
    const [invoices] = await db
      .select({ count: count() })
      .from(paymentInvoices)
      .where(numbered);
    const [lastInvoice] = await db
      .select({ number: paymentInvoices.invoiceNumber })
      .from(paymentInvoices)
      .where(numbered)
      .orderBy(desc(paymentInvoices.invoiceSequenceNumber))
      .limit(1);
    const [originals] = await db
      .select({ count: count() })
      .from(accountingOriginals)
      .where(eq(accountingOriginals.companyId, company.id));
    const desks = await db
      .select({ code: cashBookDesks.code })
      .from(cashBookDesks)
      .where(eq(cashBookDesks.companyId, company.id))
      .orderBy(asc(cashBookDesks.code));
    const datev = await datevCompany(db, company.id);
    const checks = await auditChecks(db, company.id, range);
    const bills = await db.$count(
      paymentBills,
      and(
        eq(paymentBills.companyId, company.id),
        gte(paymentBills.billDate, new Date(`${range.from}T00:00:00.000Z`)),
        lte(paymentBills.billDate, new Date(`${range.to}T23:59:59.999Z`)),
      ),
    );
    const draft = rtfDocument(
      procedureBlocks({
        company: {
          name: company.name,
          address: [
            company.addressLine1,
            company.addressLine2,
            [company.postalCode, company.city].filter(Boolean).join(" "),
          ]
            .filter(Boolean)
            .join(", "),
          taxId: company.taxId,
          vatNumber: company.vatNumber,
          registrationNumber: company.registrationNumber,
        },
        createdOn: germanDay(isoDay(new Date())),
        year: `${germanDay(range.from)} bis ${germanDay(range.to)}`,
        chart:
          datev && !datev.chart.first
            ? datev.chart.key.replace("DE_", "")
            : "eigener Kontenplan",
        accountCount: accounts?.count ?? 0,
        people: members.map(({ userId, role }) => {
          const option = CompanyMemberRoleOptions.find(
            ({ value }) => value === role,
          );
          return {
            name: people.get(userId) ?? userId,
            role: option ? t(option.label) : role,
          };
        }),
        lastInvoiceNumber: lastInvoice?.number ?? null,
        invoiceCount: invoices?.count ?? 0,
        billCount: bills,
        originalCount: originals?.count ?? 0,
        cashDesks: desks.map(({ code }) => code),
        tillSales: checks.find(({ kind }) => kind === "tillSales")?.count ?? 0,
        adviser:
          datev?.consultantNumber && datev.clientNumber
            ? {
                consultantNumber: datev.consultantNumber,
                clientNumber: datev.clientNumber,
              }
            : null,
      }),
    );
    return success({
      filename: "Verfahrensdokumentation_Entwurf.rtf",
      mimeType: "application/rtf",
      tables: [],
      contents: draft.toString("base64"),
    });
  }
}

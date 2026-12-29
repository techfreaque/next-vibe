/**
 * Payment terms server helpers: resolve the company and check the caller's
 * role, create the default terms once per company, load terms with their
 * instalment lines, name them in the viewer's locale and turn a schedule
 * into the text printed on invoices.
 */

import "server-only";

import { and, asc, count, eq, inArray, sql } from "drizzle-orm";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  ErrorResponseTypes,
  fail,
  type ResponseType,
  success,
} from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { formatMoney } from "next-vibe/unified-ui/_shared/format-money";

import {
  activeCompanyOperationsMembership,
  companies,
  companyMembers,
} from "@/companies/db";
import {
  CompanyMemberRole,
  type CompanyMemberRoleValue,
} from "@/companies/enum";
import { CompanyAuthRepository } from "@/companies/repository";
import { contactPartners } from "@/contacts/db";
import type { DocumentMetadata } from "@/tax/compliance/legal-snapshot";

import {
  type PaymentTerm,
  type PaymentTermLine,
  paymentTermLines,
  paymentTerms,
} from "./db";
import { type PaymentTermsT, scopedTranslation } from "./i18n";
import {
  computeSchedule,
  type PaymentInstalment,
  type PaymentTermLineInput,
  readStoredSchedule,
  scheduleDueDate,
  type StoredInstalment,
  storeSchedule,
} from "./schedule";

type Reader = Pick<typeof db, "select">;
type Writer = Pick<typeof db, "select" | "insert" | "update" | "delete">;
type TermsRole = typeof CompanyMemberRoleValue;

const WRITE_ROLES: readonly string[] = [
  CompanyMemberRole.OWNER,
  CompanyMemberRole.ADMIN,
  CompanyMemberRole.ACCOUNTANT,
  CompanyMemberRole.MEMBER,
];

/** OWNER, ADMIN, ACCOUNTANT and MEMBER edit terms; VIEWER reads. */
export function canWriteTerms(role: string): boolean {
  return WRITE_ROLES.includes(role);
}

export interface TermsAccess {
  companyId: string;
  role: TermsRole;
}

export async function authorizeTermsCompany(
  userId: string,
  companyId: string,
  minimumRole: TermsRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<TermsAccess>> {
  const { t } = scopedTranslation.scopedT(locale);
  const access = await CompanyAuthRepository.requireMember(
    userId,
    companyId,
    minimumRole,
    logger,
    locale,
  );
  if (!access.success) {
    return fail({
      message: t("errors.forbidden.description"),
      errorType: ErrorResponseTypes.FORBIDDEN,
    });
  }
  return success({ companyId, role: access.data.role });
}

/** The given company, or the caller's first active company by name. */
export async function resolveTermsCompany(
  userId: string,
  companyId: string | undefined,
  minimumRole: TermsRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<TermsAccess | null>> {
  let selected = companyId;
  if (!selected) {
    const [first] = await db
      .select({ companyId: companyMembers.companyId })
      .from(companyMembers)
      .innerJoin(companies, eq(companies.id, companyMembers.companyId))
      .where(
        and(
          eq(companyMembers.userId, userId),
          activeCompanyOperationsMembership(),
          eq(companies.isActive, true),
        ),
      )
      .orderBy(asc(companies.name))
      .limit(1);
    if (!first) {
      return success(null);
    }
    selected = first.companyId;
  }
  return authorizeTermsCompany(userId, selected, minimumRole, logger, locale);
}

/** Resolve a term's company and check the caller's role there. */
export async function authorizeTerm(
  termId: string,
  userId: string,
  minimumRole: TermsRole,
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<ResponseType<TermsAccess>> {
  const { t } = scopedTranslation.scopedT(locale);
  const [term] = await db
    .select({ companyId: paymentTerms.companyId })
    .from(paymentTerms)
    .where(eq(paymentTerms.id, termId));
  if (!term) {
    return fail({
      message: t("errors.termNotFound"),
      errorType: ErrorResponseTypes.NOT_FOUND,
    });
  }
  return authorizeTermsCompany(
    userId,
    term.companyId,
    minimumRole,
    logger,
    locale,
  );
}

/** Default terms created for every company on first use. */
export const DEFAULT_PAYMENT_TERMS = [
  {
    nameKey: "defaults.immediate",
    lines: [{ percent: 100, days: 0 }],
  },
  {
    nameKey: "defaults.days14",
    lines: [{ percent: 100, days: 14 }],
  },
  {
    nameKey: "defaults.days30",
    lines: [{ percent: 100, days: 30 }],
  },
  {
    nameKey: "defaults.days30Discount2",
    lines: [{ percent: 100, days: 30, discountPercent: 2, discountDays: 10 }],
  },
  {
    nameKey: "defaults.half30",
    lines: [
      { percent: 50, days: 0 },
      { percent: 50, days: 30 },
    ],
  },
] as const;

type DefaultTermKey = (typeof DEFAULT_PAYMENT_TERMS)[number]["nameKey"];

function isDefaultTermKey(key: string): key is DefaultTermKey {
  return DEFAULT_PAYMENT_TERMS.some((term) => term.nameKey === key);
}

/**
 * Create the default terms for a company that has never had any. Locks the
 * company row so two first requests create them once.
 */
export async function ensureDefaultTerms(companyId: string): Promise<void> {
  const [existing] = await db
    .select({ value: count() })
    .from(paymentTerms)
    .where(eq(paymentTerms.companyId, companyId));
  if ((existing?.value ?? 0) > 0) {
    return;
  }
  await db.transaction(async (tx) => {
    await tx.execute(
      sql`select id from companies where id = ${companyId} for update`,
    );
    const [again] = await tx
      .select({ value: count() })
      .from(paymentTerms)
      .where(eq(paymentTerms.companyId, companyId));
    if ((again?.value ?? 0) > 0) {
      return;
    }
    // One millisecond apart, so the list keeps the defaults in this order.
    const base = Date.now();
    for (const [index, term] of DEFAULT_PAYMENT_TERMS.entries()) {
      const createdAt = new Date(base + index);
      const [row] = await tx
        .insert(paymentTerms)
        .values({ companyId, nameKey: term.nameKey, createdAt })
        .returning({ id: paymentTerms.id });
      if (!row) {
        continue;
      }
      await tx.insert(paymentTermLines).values(
        term.lines.map((line, sequence) => ({
          termId: row.id,
          sequence,
          percent: String(line.percent),
          days: line.days,
          discountPercent:
            "discountPercent" in line ? String(line.discountPercent) : null,
          discountDays: "discountDays" in line ? line.discountDays : null,
        })),
      );
    }
  });
}

export interface LoadedTerm {
  term: PaymentTerm;
  lines: PaymentTermLineInput[];
}

export function toLineInput(line: PaymentTermLine): PaymentTermLineInput {
  return {
    percent: Number(line.percent),
    days: line.days,
    endOfMonth: line.endOfMonth,
    discountPercent:
      line.discountPercent === null ? null : Number(line.discountPercent),
    discountDays: line.discountDays,
  };
}

/** Terms of the company with their lines in instalment order. */
export async function loadTerms(
  client: Reader,
  companyId: string,
  termIds?: readonly string[],
  activeOnly = true,
): Promise<LoadedTerm[]> {
  const conditions = [eq(paymentTerms.companyId, companyId)];
  if (activeOnly) {
    conditions.push(eq(paymentTerms.isActive, true));
  }
  if (termIds) {
    if (!termIds.length) {
      return [];
    }
    conditions.push(inArray(paymentTerms.id, [...termIds]));
  }
  const terms = await client
    .select()
    .from(paymentTerms)
    .where(and(...conditions))
    .orderBy(asc(paymentTerms.createdAt), asc(paymentTerms.id));
  if (!terms.length) {
    return [];
  }
  const lines = await client
    .select()
    .from(paymentTermLines)
    .where(
      inArray(
        paymentTermLines.termId,
        terms.map((term) => term.id),
      ),
    )
    .orderBy(asc(paymentTermLines.sequence), asc(paymentTermLines.id));
  return terms.map((term) => ({
    term,
    lines: lines.filter((line) => line.termId === term.id).map(toLineInput),
  }));
}

/** One term of the company (active or not), or null. */
export async function loadTerm(
  client: Reader,
  companyId: string,
  termId: string,
): Promise<LoadedTerm | null> {
  const [loaded] = await loadTerms(client, companyId, [termId], false);
  return loaded ?? null;
}

/** An active term of the company, or null (pickers, documents). */
export async function loadActiveTerm(
  client: Reader,
  companyId: string,
  termId: string,
): Promise<LoadedTerm | null> {
  const [loaded] = await loadTerms(client, companyId, [termId], true);
  return loaded ?? null;
}

/** Term name in the viewer's locale: the translated key, else the name. */
export function termDisplayName(
  term: Pick<PaymentTerm, "name" | "nameKey">,
  t: PaymentTermsT,
): string {
  if (term.name) {
    return term.name;
  }
  if (term.nameKey && isDefaultTermKey(term.nameKey)) {
    return t(term.nameKey);
  }
  return term.nameKey ?? "";
}

function percentText(value: number, locale: CountryLanguage): string {
  return new Intl.NumberFormat(stableIntlLocale(locale), {
    maximumFractionDigits: 4,
  }).format(value);
}

/** "50% now, 50% in 30 days, 2% off within 10 days" in the viewer's locale. */
export function describeLines(
  lines: readonly PaymentTermLineInput[],
  t: PaymentTermsT,
  locale: CountryLanguage,
): string {
  return lines
    .flatMap((line) => {
      const percent = percentText(line.percent, locale);
      const parts = [
        line.endOfMonth
          ? t("describe.endOfMonth", { percent, days: line.days })
          : line.days === 0
            ? t("describe.now", { percent })
            : t("describe.days", { percent, days: line.days }),
      ];
      if (
        line.discountPercent !== null &&
        line.discountPercent > 0 &&
        line.discountDays !== null
      ) {
        parts.push(
          t("describe.discount", {
            discount: percentText(line.discountPercent, locale),
            days: line.discountDays,
          }),
        );
      }
      return parts;
    })
    .join(", ");
}

export interface TermLineRequest {
  percent: number;
  days: number;
  endOfMonth?: boolean;
  discountPercent?: number | null;
  discountDays?: number | null;
}

/** Normalised lines, or the translated reason they are refused. */
export function validateTermLines(
  lines: readonly TermLineRequest[],
  t: PaymentTermsT,
): ResponseType<PaymentTermLineInput[]> {
  const normalised = lines.map((line) => {
    const hasDiscount =
      line.discountPercent !== undefined &&
      line.discountPercent !== null &&
      line.discountPercent > 0;
    return {
      percent: line.percent,
      days: line.days,
      endOfMonth: line.endOfMonth ?? false,
      discountPercent: hasDiscount ? (line.discountPercent ?? null) : null,
      discountDays: hasDiscount ? (line.discountDays ?? 0) : null,
    };
  });
  const sum = normalised.reduce(
    (total, line) => total + Math.round(line.percent * 10_000),
    0,
  );
  if (
    !normalised.length ||
    normalised.some((line) => line.percent <= 0) ||
    sum !== 1_000_000
  ) {
    return fail({
      message: t("errors.sumNot100"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  if (
    normalised.some(
      // End-of-month terms fall due after the month end, so a discount
      // window longer than the extra days ("EOM, 2% within 10 days") is valid.
      (line) =>
        !line.endOfMonth &&
        line.discountDays !== null &&
        line.discountDays > line.days,
    )
  ) {
    return fail({
      message: t("errors.discountDays"),
      errorType: ErrorResponseTypes.VALIDATION_ERROR,
    });
  }
  return success(normalised);
}

/** Replace the term's lines inside the caller's transaction. */
export async function replaceTermLines(
  tx: Writer,
  termId: string,
  lines: readonly PaymentTermLineInput[],
): Promise<void> {
  await tx.delete(paymentTermLines).where(eq(paymentTermLines.termId, termId));
  await tx.insert(paymentTermLines).values(
    lines.map((line, sequence) => ({
      termId,
      sequence,
      percent: String(line.percent),
      days: line.days,
      endOfMonth: line.endOfMonth,
      discountPercent:
        line.discountPercent === null ? null : String(line.discountPercent),
      discountDays: line.discountDays,
    })),
  );
}

export interface TermSummary {
  id: string;
  companyId: string;
  name: string;
  summary: string;
  note: string | null;
  isDefault: boolean;
  isActive: boolean;
  lines: {
    percent: number;
    days: number;
    endOfMonth: boolean;
    discountPercent: number | null;
    discountDays: number | null;
  }[];
}

export function termSummary(
  loaded: LoadedTerm,
  t: PaymentTermsT,
  locale: CountryLanguage,
): TermSummary {
  return {
    id: loaded.term.id,
    companyId: loaded.term.companyId,
    name: termDisplayName(loaded.term, t),
    summary: describeLines(loaded.lines, t, locale),
    note: loaded.term.note,
    isDefault: loaded.term.nameKey !== null && loaded.term.name === null,
    isActive: loaded.term.isActive,
    lines: loaded.lines,
  };
}

/**
 * Schedule of an active company term for a document dated `documentDate`.
 * Null when the term does not exist in that company or is archived.
 */
export async function scheduleForTerm(
  client: Reader,
  companyId: string,
  termId: string,
  documentDate: Date,
  total: number,
  /** A term already on the document still applies after it was archived. */
  includeArchived = false,
): Promise<{
  term: PaymentTerm;
  instalments: PaymentInstalment[];
  stored: StoredInstalment[];
  dueDate: Date;
} | null> {
  const [loaded] = await loadTerms(
    client,
    companyId,
    [termId],
    !includeArchived,
  );
  if (!loaded || !loaded.lines.length) {
    return null;
  }
  const instalments = computeSchedule(loaded, documentDate, total);
  const dueDate = scheduleDueDate(loaded, documentDate);
  if (!dueDate) {
    return null;
  }
  return {
    term: loaded.term,
    instalments,
    stored: storeSchedule(instalments),
    dueDate,
  };
}

/** Due date (last instalment) of an active company term, or null. */
export async function termDueDate(
  client: Reader,
  companyId: string,
  termId: string,
  documentDate: Date,
): Promise<Date | null> {
  const loaded = await loadActiveTerm(client, companyId, termId);
  return loaded ? scheduleDueDate(loaded, documentDate) : null;
}

function formatDay(isoDay: string, locale: CountryLanguage): string {
  return new Intl.DateTimeFormat(stableIntlLocale(locale), {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: "UTC",
  }).format(new Date(`${isoDay}T00:00:00Z`));
}

/**
 * Lines printed on the invoice: the terms name, each instalment with its due
 * date and, where a discount applies, "Pay X by <date>".
 */
export function scheduleText(
  schedule: readonly StoredInstalment[],
  currency: string,
  locale: CountryLanguage,
  termName: string | null,
): string[] {
  const { t } = scopedTranslation.scopedT(locale);
  const lines: string[] = [];
  if (termName) {
    lines.push(t("schedule.heading", { name: termName }));
  }
  for (const instalment of schedule) {
    lines.push(
      t("schedule.instalment", {
        amount: formatMoney(instalment.amount, currency, locale),
        date: formatDay(instalment.dueDate, locale),
      }),
    );
    if (
      instalment.discountAmount !== undefined &&
      instalment.discountUntil &&
      instalment.amount > 0
    ) {
      lines.push(
        t("schedule.discount", {
          amount: formatMoney(
            Math.round((instalment.amount - instalment.discountAmount) * 100) /
              100,
            currency,
            locale,
          ),
          date: formatDay(instalment.discountUntil, locale),
          percent: percentText(instalment.discountPercent ?? 0, locale),
        }),
      );
    }
  }
  return lines;
}

/** Name of a company term in the viewer's locale, or null. */
export async function termNameFor(
  client: Reader,
  termId: string | null,
  locale: CountryLanguage,
): Promise<string | null> {
  if (!termId) {
    return null;
  }
  const [term] = await client
    .select({ name: paymentTerms.name, nameKey: paymentTerms.nameKey })
    .from(paymentTerms)
    .where(eq(paymentTerms.id, termId));
  return term
    ? termDisplayName(term, scopedTranslation.scopedT(locale).t)
    : null;
}

/** The customer (or vendor) payment terms set on a company contact. */
export async function partnerPaymentTermsId(
  client: Reader,
  companyId: string,
  partnerId: string | null,
  side: "customer" | "vendor" = "customer",
): Promise<string | null> {
  if (!partnerId) {
    return null;
  }
  const [partner] = await client
    .select({
      customer: contactPartners.customerPaymentTermsId,
      vendor: contactPartners.vendorPaymentTermsId,
    })
    .from(contactPartners)
    .where(
      and(
        eq(contactPartners.id, partnerId),
        eq(contactPartners.companyId, companyId),
      ),
    )
    .limit(1);
  return (side === "customer" ? partner?.customer : partner?.vendor) ?? null;
}

/**
 * Terms text for an invoice PDF: the terms' own note (or their name) and
 * each stored instalment with "Pay X by <date>" where a discount applies.
 * Empty when the invoice has no stored schedule.
 */
export async function invoiceTermsText(
  client: Reader,
  invoice: {
    paymentTermsId: string | null;
    currency: string;
    metadata: DocumentMetadata;
  },
  locale: CountryLanguage,
): Promise<string[]> {
  const schedule = readStoredSchedule(invoice.metadata);
  if (!schedule) {
    return [];
  }
  const [term] = invoice.paymentTermsId
    ? await client
        .select({
          name: paymentTerms.name,
          nameKey: paymentTerms.nameKey,
          note: paymentTerms.note,
        })
        .from(paymentTerms)
        .where(eq(paymentTerms.id, invoice.paymentTermsId))
    : [];
  const lines = scheduleText(
    schedule,
    invoice.currency,
    locale,
    term && !term.note
      ? termDisplayName(term, scopedTranslation.scopedT(locale).t)
      : null,
  );
  return term?.note ? [term.note, ...lines] : lines;
}

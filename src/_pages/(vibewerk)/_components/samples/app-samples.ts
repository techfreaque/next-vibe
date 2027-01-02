import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { objectEntries } from "next-vibe/core/utils/object";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { CompanyType } from "@/companies/enum";
import {
  PartnerAddressType,
  PartnerKind,
  PartnerRoleFilter,
} from "@/contacts/enum";
import { ContractKind, ContractStatus, ExpiryState } from "@/contracts/enum";
import { OpportunityStatus } from "@/crm/enum";
import { AttachmentRecordType } from "@/documents/enum";
import { ExpenseReportStatus } from "@/expenses/enum";
import { BANK_LIST_ALIAS } from "@/finance/bank/list/layout";
import { EmploymentType, TimeOffRequestStatus, TimeOffUnit } from "@/hr/enum";
import { StockStatus } from "@/inventory/enum";
import { NotificationType } from "@/notifications/enum";
import { BillStatus, EstimateStatus, InvoiceStatus } from "@/payment/enum";
import { ProductType } from "@/products/enum";
import {
  ProjectTaskStatus,
  TaskPriority,
  TimesheetBillingState,
} from "@/projects/enum";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import { SalesInvoiceStatus, SalesOrderStatus } from "@/sales/enum";

import type { Field } from "../fields";
import { type Amount, BOOKS, type Good, LAMP_BILL_NUMBER } from "./books";
import { daysAfter, type SampleCalendar, sampleCalendar } from "./calendar";
import { companyTexts } from "./company-texts";
import type { SamplesT } from "./i18n";
import { type SamplePlace, samplePlace } from "./place";
import { sampleVatReturn } from "./vat-return";

/** Days a customer has to pay. */
const PAYMENT_TERM = 14;
const paging = { currentPage: 1, pageSizeApplied: 20, pageCount: 1 };

export const PEOPLE = {
  lang: id(81),
  weber: id(82),
  aydin: id(83),
  vogt: id(84),
  hofer: id(85),
  weidner: id(86),
  brandt: id(87),
  moser: id(88),
  kern: id(89),
  novak: id(70),
  richter: id(71),
  yilmaz: id(72),
} as const;

/** Customers and suppliers, by the key of their name. */
export const PARTNERS = {
  lindner: id(1110),
  sommer: id(1111),
  kabel: id(1112),
  licht: id(1113),
  berger: id(1114),
  huber: id(1115),
  vogel: id(1116),
  maier: id(1117),
  kraemer: id(1118),
  leasing: id(1119),
  netz: id(1120),
} as const;

/** One project for each customer with open work, or for each area. */
const PROJECTS = {
  berger: id(7100),
  lindner: id(7101),
  sommer: id(7102),
  maier: id(7103),
  huber: id(7105),
  vogel: id(7106),
  buildings: id(7107),
  streets: id(7108),
  greens: id(7109),
} as const;

/** What is bought and sold, by its key in the books. */
export const GOODS: Record<Good, string> = {
  wallbox: id(1410),
  cable: id(1411),
  socket: id(1412),
  lamp: id(1413),
  hour: id(1414),
  visit: id(1415),
  drill: id(1416),
  charger: id(1417),
};

/** Where the goods lie. */
export const WAREHOUSES = { store: id(151), van: id(152) } as const;

/**
 * One invented company, the same on every screen of the site: what it orders
 * is in stock, what it sells is on an invoice. Its names follow the language,
 * its money and its tax the country of the visitor.
 */
interface Business {
  t: SamplesT;
  books: (typeof BOOKS)[Field];
  calendar: SampleCalendar;
  place: SamplePlace;
  currency: SamplePlace["currency"];
  company: { companyId: string; companyName: string };
  selected: { selectedCompanyId: string; selectedCompanyName: string };
}

function business(
  field: Field,
  locale: CountryLanguage,
  today?: Date,
): Business {
  const t = companyTexts(field, locale);
  const place = samplePlace(locale);
  const companyId = id(1);
  const companyName = t("names.company");
  return {
    t,
    books: BOOKS[field],
    calendar: sampleCalendar(today),
    place,
    currency: place.currency,
    company: { companyId, companyName },
    selected: {
      selectedCompanyId: companyId,
      selectedCompanyName: companyName,
    },
  };
}

function id(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

export function noon(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

function sum(amounts: readonly number[]): string {
  return amounts.reduce((total, amount) => total + amount, 0).toFixed(2);
}

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** The VAT of most things in the country of the company. */
export function vatRate({ profile }: SamplePlace): number {
  return profile.vatRates.find(({ isDefault }) => isDefault)?.rate ?? 0;
}

/** With the VAT of each line, as it stands on the bill. */
function amountTotal(
  { place, books }: Pick<Business, "place" | "books">,
  amounts: readonly Amount[] | undefined,
  by: "cost" | "price",
): number {
  const rate = vatRate(place);
  return cents(
    (amounts ?? []).reduce((total, [good, quantity]) => {
      const net = cents(books.goods[good][by] * quantity);
      return total + net + cents(net * rate);
    }, 0),
  );
}

function countBy(values: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function invoices(
  { t, books, calendar, company, selected, currency }: Business,
  count?: number,
): AppSamples["invoices"] {
  const { OPEN, PAID } = InvoiceStatus;
  const rows = (
    [
      [1048, "lindner", 0, OPEN, -2],
      [1047, "huber", books.paidFirst, OPEN, -6],
      [1046, "vogel", 0, OPEN, -24],
      [1045, "sommer", books.invoices[1045], PAID, -27],
      [1044, "berger", books.invoices[1044], PAID, -31],
      [1043, "lindner", books.invoices[1043], PAID, -38],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    selectedCompanyCurrency: currency,
    hasFilters: false,
    canCreateInvoice: false,
    total: rows.length,
    invoices: rows.map(([number, customer, paid, status, offset]) => {
      const amount = books.invoices[number];
      const from = calendar.day(offset);
      const due = daysAfter(from, PAYMENT_TERM);
      return {
        ...company,
        id: id(number),
        invoiceNumber: `RE-${number}`,
        invoiceSequenceNumber: number,
        customerId: null,
        customerName: t(`names.${customer}`),
        currency,
        status,
        amount: amount.toFixed(2),
        invoiceDate: noon(from),
        dueDate: noon(due),
        notes: null,
        lineCount: 2,
        amountPaid: paid,
        amountDue: amount - paid,
        isOverdue: status === OPEN && calendar.daysUntil(due) < 0,
        createdAt: noon(from),
        updatedAt: noon(from),
      };
    }),
  };
}

function bills(
  { t, books, calendar, company, place, selected, currency }: Business,
  count?: number,
): AppSamples["bills"] {
  const { RECEIVED, APPROVED, PAID } = BillStatus;
  const { lampBillWaits } = books;
  const rows = (
    [
      ["KN-5521", "kabel", APPROVED, -4, 10],
      [
        LAMP_BILL_NUMBER,
        "licht",
        lampBillWaits ? RECEIVED : APPROVED,
        -6,
        lampBillWaits ?? 14,
      ],
      ["WK-2290", "kraemer", APPROVED, -7, 21],
      ["KN-5480", "kabel", PAID, -26, 14],
      ["LL-0297", "licht", PAID, -33, 14],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    hasFilters: false,
    totalCount: rows.length,
    bills: rows.map(([billNumber, supplier, status, offset, term], index) => {
      const total = amountTotal(
        { place, books },
        books.billLines[billNumber],
        "cost",
      );
      const from = calendar.day(offset);
      return {
        ...company,
        id: id(2100 + index),
        supplierName: t(`names.${supplier}`),
        billNumber,
        billDate: noon(from),
        dueDate: noon(daysAfter(from, term)),
        currency,
        billTotal: total,
        openAmount: status === PAID ? 0 : total,
        status,
        isOverdue: false,
        createdAt: noon(from),
      };
    }),
  };
}

function bank(
  { t, books, calendar: { day }, company, place, selected, currency }: Business,
  count?: number,
): AppSamples["bank"] {
  const { invoices: sold } = books;
  const accountName = t("account");
  const accountId = id(31);
  const billed = (number: string): number =>
    -amountTotal({ place, books }, books.billLines[number], "cost");
  const rows = (
    [
      [-1, sold[1047] - books.paidFirst, t("names.huber"), "RE-1047", false],
      [-3, -96.4, t("fuel"), t("fuelNote"), true],
      [-5, books.paidFirst, t("names.huber"), "RE-1047", true],
      [-12, billed("KN-5480"), t("names.kabel"), "KN-5480", true],
      [-13, sold[1045], t("names.sommer"), "RE-1045", true],
      [-15, sold[1044], t("names.berger"), "RE-1044", true],
      [-19, billed("LL-0297"), t("names.licht"), "LL-0297", true],
      [-24, sold[1043], t("names.lindner"), "RE-1043", true],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    view: {
      dashboard: BANK_LIST_ALIAS,
      title: accountName,
      companyId: company.companyId,
      origin: "default",
      canShare: false,
      period: null,
      range: null,
      actions: [],
      links: [],
      blocks: [],
    },
    selectedAccountId: accountId,
    selectedAccountName: accountName,
    selectedCurrency: currency,
    total: rows.length,
    lines: rows.map(
      ([offset, amount, counterparty, description, isMatched], index) => ({
        accountId,
        id: id(3100 + index),
        transactionId: `sample-${index}`,
        bookedDate: day(offset),
        accountName,
        currency,
        amount: amount.toFixed(2),
        counterparty,
        description,
        isMatched,
        matchKind: isMatched ? "exact" : undefined,
      }),
    ),
  };
}

/** The month before this one, as a span of days. */
function lastMonth({ monthEnd }: SampleCalendar): { from: string; to: string } {
  return { from: daysAfter(monthEnd(-2), 1), to: monthEnd(-1) };
}

function reports({
  t,
  books: { revenue: sales, costs },
  calendar,
  company,
  place,
  currency,
}: Business): AppSamples["reports"] {
  const { from, to } = lastMonth(calendar);
  const revenue = (["jobs", "service", "parts"] as const).map((key, index) => ({
    accountId: id(4100 + index),
    code: place.accounts.revenue[index] ?? "",
    name: t(`revenue.${key}`),
    amount: sales[index] ?? 0,
  }));
  const expenses = (["material", "wages", "vans", "office"] as const).map(
    (key, index) => ({
      accountId: id(4200 + index),
      code: place.accounts.costs[index] ?? "",
      name: t(`costs.${key}`),
      amount: costs[index] ?? 0,
    }),
  );
  const totalRevenue = Number(sum(sales));
  const totalExpenses = Number(sum(costs));
  const profit = totalRevenue - totalExpenses;
  return {
    reportCompanyId: company.companyId,
    reportCompanyName: company.companyName,
    reportCurrency: currency,
    fromResponse: noon(from),
    toResponse: noon(to),
    revenue,
    expenses,
    totalRevenue,
    totalExpenses,
    grossProfit: totalRevenue - costs[0],
    operatingProfit: profit,
    netProfit: profit,
  };
}

/** What goes to the tax adviser each month, with two earlier months below. */
function taxAdviser({ calendar, company }: Business): AppSamples["taxAdviser"] {
  const { from, to } = lastMonth(calendar);
  const handovers = (
    [
      [-2, 61, 38],
      [-3, 54, 35],
    ] as const
  ).map(([month, bookingCount, documentCount], index) => ({
    id: id(4300 + index),
    dateFrom: daysAfter(calendar.monthEnd(month - 1), 1),
    dateTo: calendar.monthEnd(month),
    filename: "DATEV.zip",
    bookingCount,
    documentCount,
    createdAt: noon(daysAfter(calendar.monthEnd(month), 4)).toISOString(),
  }));
  return {
    companyName: company.companyName,
    fromOut: from,
    toOut: to,
    supported: true,
    settings: { consultantNumber: 1001, clientNumber: 1, accountLength: 4 },
    findings: [{ kind: "billsWithoutFile", blocking: false, count: 1 }],
    accounts: [],
    bookingCount: 58,
    partnerCount: 23,
    documentCount: 41,
    handovers,
  };
}

function crm({
  t,
  books,
  calendar: { day },
  company,
  currency,
}: Business): AppSamples["crm"] {
  const stages = (
    [
      ["new", 20],
      ["visit", 40],
      ["quote", 60],
    ] as const
  ).map(([key, probability], index) => ({
    id: id(5100 + index),
    name: t(`stages.${key}`),
    probability,
    isWonStage: false,
    isFolded: false,
  }));
  const rows = [
    ["first", "maier", 0, 32, 2, null],
    ["third", "sommer", 1, 25, 1, null],
    ["second", "vogel", 2, 18, 3, 331],
    ["fourth", "huber", 2, 15, 4, 330],
  ] as const;
  const opportunities = rows.flatMap(
    ([key, customer, stageIndex, close, next, quoted], index) => {
      const expectedRevenue = books.requests[key];
      const stage = stages[stageIndex];
      return stage
        ? [
            {
              id: id(5200 + index),
              title: t(`requests.${key}`),
              customer: t(`names.${customer}`),
              partnerId: PARTNERS[customer],
              stageId: stage.id,
              stageName: stage.name,
              status: OpportunityStatus.OPEN,
              expectedRevenue,
              weightedRevenue: (expectedRevenue * stage.probability) / 100,
              currency,
              probability: stage.probability,
              expectedCloseDate: day(close),
              ownerUserId: PEOPLE.lang,
              ownerName: t("names.lang"),
              nextActivityDate: day(next),
              nextActivityOverdue: false,
              estimateId: quoted ? id(2000 + quoted) : null,
            },
          ]
        : [];
    },
  );
  const inStage = (stageId: string): number[] =>
    opportunities
      .filter((row) => row.stageId === stageId)
      .map(({ expectedRevenue }) => expectedRevenue);
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: opportunities.length,
    currentPage: 1,
    pageSizeApplied: 20,
    revenueTotals: [
      {
        currency,
        amount: sum(opportunities.map((row) => row.expectedRevenue)),
      },
    ],
    weightedTotals: [
      {
        currency,
        amount: sum(opportunities.map((row) => row.weightedRevenue)),
      },
    ],
    stageCounts: countBy(opportunities.map(({ stageName }) => stageName)),
    stageTotals: Object.fromEntries(
      stages.map((stage) => [
        stage.id,
        [{ currency, amount: sum(inStage(stage.id)) }],
      ]),
    ),
    stages,
    opportunities,
  };
}

/** A company that works for customers has one project for each of them. */
function projectOf(
  { t, books }: Pick<Business, "t" | "books">,
  customer: "berger" | "lindner" | "sommer" | "maier" | "huber" | "vogel",
  area: "buildings" | "streets" | "greens",
): { projectId: string; projectName: string } {
  return books.areas
    ? {
        projectId: PROJECTS[area],
        projectName: t(`companies.townHall.areas.${area}`),
      }
    : { projectId: PROJECTS[customer], projectName: t(`names.${customer}`) };
}

function projects(
  { t, books, calendar: { day }, company }: Business,
  count?: number,
): AppSamples["projects"] {
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  const rows = (
    [
      ["wallbox", "berger", "buildings", "weber", 2, 2, 6, IN_PROGRESS, HIGH],
      ["hall", "lindner", "streets", "aydin", 4, 15, 32, IN_PROGRESS, HIGH],
      ["cabinet", "sommer", "greens", "vogt", 4, 0, 8, TODO, NORMAL],
      ["view", "maier", "greens", "aydin", 5, 0, 1, TODO, NORMAL],
      ["check", "sommer", "buildings", "moser", 8, 0, 4, TODO, NORMAL],
      ["lights", "huber", "greens", "novak", 11, 0, 12, TODO, NORMAL],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    statusCounts: countBy(rows.map((row) => row[7])),
    tasks: rows.map(
      (
        [key, customer, area, person, due, logged, planned, status, priority],
        index,
      ) => ({
        id: id(7200 + index),
        title: t(`tasks.${key}`),
        ...projectOf({ t, books }, customer, area),
        parentId: null,
        tags: [],
        tagLine: "",
        newFromPeople: false,
        completedAt: null,
        status,
        priority,
        assigneeEmployeeId: PEOPLE[person],
        assigneeName: t(`names.${person}`),
        lastActivityAt: `${day(-1)}T15:10:00.000Z`,
        deadline: day(due),
        dueDate: day(due),
        plannedHours: planned,
        loggedHours: logged,
      }),
    ),
  };
}

/** The fitters answer to the foreman, the others to the owner. */
function leadOf(
  t: SamplesT,
  person: keyof typeof PEOPLE,
  department: "office" | "site",
): { managerId: string | null; managerName: string | null } {
  if (person === "weidner") {
    return { managerId: null, managerName: null };
  }
  const lead =
    department === "site" && person !== "aydin" ? "aydin" : "weidner";
  return { managerId: PEOPLE[lead], managerName: t(`names.${lead}`) };
}

function employees(
  { t, calendar: { yearsAgo }, company }: Business,
  count?: number,
): AppSamples["employees"] {
  const { FULL_TIME, PART_TIME } = EmploymentType;
  // The first three are the ones who are away below.
  const rows = (
    [
      ["lang", "office", "office", PART_TIME, 8, "04-01"],
      ["vogt", "electrician", "site", FULL_TIME, 6, "08-01"],
      ["hofer", "apprentice", "site", FULL_TIME, 2, "09-01"],
      ["weber", "electrician", "site", FULL_TIME, 11, "09-01"],
      ["aydin", "foreman", "site", FULL_TIME, 15, "03-01"],
      ["weidner", "owner", "office", FULL_TIME, 21, "04-01"],
      ["brandt", "books", "office", PART_TIME, 5, "10-01"],
      ["moser", "electrician", "site", FULL_TIME, 13, "02-01"],
      ["kern", "electrician", "site", FULL_TIME, 4, "05-02"],
      ["novak", "electrician", "site", FULL_TIME, 7, "06-01"],
      ["richter", "electrician", "site", FULL_TIME, 9, "01-02"],
      ["yilmaz", "apprentice", "site", FULL_TIME, 1, "09-01"],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    employees: rows.map(
      ([person, job, department, employmentType, years, since], index) => ({
        id: PEOPLE[person],
        name: t(`names.${person}`),
        ...leadOf(t, person, department),
        workPhone: null,
        isActive: true,
        employeeNumber: `M-${String(index + 1).padStart(3, "0")}`,
        jobTitle: t(`jobs.${job}`),
        departmentId: id(department === "office" ? 91 : 92),
        departmentName: t(`departments.${department}`),
        employmentType,
        startDate: yearsAgo(years, since),
        workEmail: null,
        hasLogin: job !== "apprentice",
      }),
    ),
  };
}

function payroll(
  { calendar: { day, monthEnd }, selected, currency }: Business,
  count?: number,
): AppSamples["payroll"] {
  const rows = (
    [
      [-1, 34_650, 23_900, true],
      [-2, 34_650, 23_900, false],
      [-3, 34_120, 23_560, false],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    selectedCompanyCurrency: currency,
    totalCount: rows.length,
    canManage: false,
    profileStatus: "DRAFT_NEEDS_REVIEW",
    profileId: null,
    mappingConfigured: true,
    disclaimer: "",
    mappingLegs: [],
    batches: rows.map(([month, gross, net, isOpen], index) => {
      const lastDay = monthEnd(month);
      const payrollPeriod = lastDay.slice(0, 7);
      return {
        id: id(1030 + index),
        batchNumber: `LA-${payrollPeriod}`,
        payrollPeriod,
        payDate: isOpen ? day(3) : lastDay,
        sourceFileName: null,
        currency,
        // The owner has no wage.
        employeeCount: 11,
        totalGross: gross.toFixed(2),
        totalNetPayable: net.toFixed(2),
        totalOpen: (isOpen ? net : 0).toFixed(2),
        isBalanced: true,
        status: isOpen ? "RECONCILED" : "POSTED",
      };
    }),
  };
}

/** What customers have on the table, and what they already said yes to. */
function quotes(
  { t, books, calendar: { day }, company, place, selected, currency }: Business,
  count?: number,
): AppSamples["quotes"] {
  const { SENT, ACCEPTED } = EstimateStatus;
  const own = { place, books };
  const first = amountTotal(own, books.sales[218], "price");
  const second = amountTotal(own, books.sales[217], "price");
  const rows = (
    [
      [331, "vogel", books.requests.second, SENT, -4, 10, 2],
      [330, "huber", books.requests.fourth, SENT, -9, 5, 2],
      [329, "lindner", first, ACCEPTED, -19, 11, books.sales[218]?.length ?? 0],
      [328, "berger", second, ACCEPTED, -15, 15, books.sales[217]?.length ?? 0],
    ] as const
  ).slice(0, count);
  return {
    hasFilters: false,
    ...paging,
    ...selected,
    total: rows.length,
    estimates: rows.map(
      ([number, customer, total, status, from, until, lineCount]) => ({
        ...company,
        id: id(2000 + number),
        estimateNumber: `AN-${number}`,
        status,
        customerId: null,
        customerName: t(`names.${customer}`),
        currency,
        total,
        validUntil: noon(day(until)),
        lineCount,
        createdAt: noon(day(from)),
        updatedAt: noon(day(from)),
      }),
    ),
  };
}

function salesOrders(
  { t, books, calendar: { day }, company, place, currency }: Business,
  count?: number,
): AppSamples["salesOrders"] {
  const { CONFIRMED, DELIVERED } = SalesOrderStatus;
  const { NOTHING, TO_INVOICE, INVOICED } = SalesInvoiceStatus;
  const own = { place, books };
  const first = amountTotal(own, books.sales[218], "price");
  const second = amountTotal(own, books.sales[217], "price");
  const rows = (
    [
      [218, "lindner", first, DELIVERED, TO_INVOICE, -14, -1],
      [217, "berger", second, CONFIRMED, NOTHING, -6, 2],
      [216, "lindner", books.invoices[1048], DELIVERED, INVOICED, -28, -3],
      [215, "huber", books.invoices[1047], DELIVERED, INVOICED, -32, -7],
      [214, "sommer", books.invoices[1045], DELIVERED, INVOICED, -40, -28],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: rows.length,
    currentPage: 1,
    pageSizeApplied: 50,
    orders: rows.map(
      ([number, partner, total, status, invoiceStatus, from, until]) => ({
        id: id(number),
        orderNumber: `AB-${number}`,
        partnerId: PARTNERS[partner],
        partnerName: t(`names.${partner}`),
        customerReference: null,
        orderDate: noon(day(from)),
        commitmentDate: noon(day(until)),
        total,
        currency,
        status,
        invoiceStatus,
      }),
    ),
  };
}

function contacts(
  { t, calendar: { day }, company, place }: Business,
  count?: number,
): AppSamples["contacts"] {
  const rows = (
    [
      ["lindner", "K-1012", true],
      ["sommer", "K-1009", true],
      ["kabel", "L-2001", false],
      ["licht", "L-2004", false],
      ["berger", "K-1015", true],
      ["huber", "K-1003", true],
      ["vogel", "K-1006", true],
      ["maier", "K-1016", true],
      ["kraemer", "L-2002", false],
      ["leasing", "L-2005", false],
      ["netz", "L-2006", false],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    roleCounts: {
      customer: rows.filter((row) => row[2]).length,
      user: 0,
      vendor: rows.filter((row) => !row[2]).length,
      all: rows.length,
    },
    selectedCompanyId: company.companyId,
    canCreate: false,
    customFields: [],
    partners: rows.map(([partner, code, isCustomer]) => ({
      companyId: company.companyId,
      userId: null,
      subscription: null,
      parentId: null,
      parentName: null,
      kind: partner === "berger" ? PartnerKind.PERSON : PartnerKind.COMPANY,
      addressType: PartnerAddressType.CONTACT,
      phone: null,
      vatNumber: null,
      isActive: true,
      tags: [],
      custom: {},
      id: PARTNERS[partner],
      partnerId: PARTNERS[partner],
      name: t(`names.${partner}`),
      role: isCustomer ? PartnerRoleFilter.CUSTOMER : PartnerRoleFilter.VENDOR,
      code,
      email: t(`mails.${partner}`),
      city: t(`cities.${partner}`),
      country: place.country,
      isCustomer,
      isVendor: !isCustomer,
      customerPaymentTermsDays: isCustomer ? PAYMENT_TERM : null,
      createdAt: noon(day(-330)),
    })),
  };
}

function purchasing(
  { t, books, calendar: { day }, company, place, currency }: Business,
  count?: number,
): AppSamples["purchasing"] {
  const { SENT, BILLED } = PurchaseOrderStatus;
  const rows = (
    [
      [64, "kabel", SENT, -1, 3],
      [63, "licht", SENT, -4, 7],
      [62, "kraemer", BILLED, -10, -7],
      [61, "kabel", BILLED, -14, -4],
    ] as const
  )
    .slice(0, count)
    .map(
      ([number, vendor, ...rest]) =>
        [
          number,
          vendor,
          amountTotal({ place, books }, books.purchases[number], "cost"),
          ...rest,
        ] as const,
    );
  return {
    selectedCompanyId: company.companyId,
    totals: [{ currency, amount: sum(rows.map((row) => row[2])) }],
    statusCounts: countBy(rows.map((row) => row[3])),
    result: rows.map(([number, vendor, total, status, from, expected]) => ({
      id: id(1200 + number),
      poNumber: `B-${String(number).padStart(4, "0")}`,
      vendorId: PARTNERS[vendor],
      vendorName: t(`names.${vendor}`),
      status,
      currency,
      total,
      expectedDeliveryDate: noon(day(expected)),
      createdAt: noon(day(from)),
    })),
  };
}

export const CARE_CONTRACT_ID = id(1010);
export const CHECK_CONTRACT_ID = id(1011);
export const VAN_CONTRACT_ID = id(1012);
/** The contract the AI is asked about. */
export const PHONE_CONTRACT_ID = id(1013);

/** Months until the vans and the phone have to be cancelled, and until the check ends. */
const NOTICE_IN_MONTHS = 1;
const CHECK_ENDS_IN_MONTHS = 5;

function contracts(
  {
    t,
    books,
    calendar: { monthEnd, yearsAgo, daysUntil },
    company,
    currency,
  }: Business,
  count?: number,
): AppSamples["contracts"] {
  const { CUSTOMER, VENDOR } = ContractKind;
  const rows = (
    [
      [CARE_CONTRACT_ID, "care", CUSTOMER, "lindner", 11, 8],
      [
        CHECK_CONTRACT_ID,
        "check",
        books.check.kind,
        books.check.partner,
        CHECK_ENDS_IN_MONTHS,
        2,
      ],
      [VAN_CONTRACT_ID, "van", VENDOR, "leasing", 7, NOTICE_IN_MONTHS],
      [PHONE_CONTRACT_ID, "phone", VENDOR, "netz", 4, NOTICE_IN_MONTHS],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    canManage: false,
    active: rows.length,
    actNow: 0,
    kindCounts: {
      customer: rows.filter(([, , kind]) => kind === CUSTOMER).length,
      vendor: rows.filter(([, , kind]) => kind === VENDOR).length,
    },
    contracts: rows.map(
      ([contractId, key, kind, partner, end, notice], index) => ({
        id: contractId,
        contractNumber: `V-${String(31 - index)}`,
        title: t(`contracts.${key}`),
        kind,
        status: ContractStatus.ACTIVE,
        partnerId: PARTNERS[partner],
        partnerName: t(`names.${partner}`),
        projectId: null,
        projectName: null,
        startDate: yearsAgo(1, "01-01"),
        endDate: monthEnd(end),
        noticeDeadline: monthEnd(notice),
        expiry: ExpiryState.RUNNING,
        daysToNotice: daysUntil(monthEnd(notice)),
        autoRenew: true,
        currency,
        monthlyAmount: books.contracts[key].toFixed(2),
        totalValue: (books.contracts[key] * 12).toFixed(2),
        version: 1,
      }),
    ),
  };
}

function expenseReports(
  { t, books, calendar: { day }, company, currency }: Business,
  count?: number,
): AppSamples["expenses"] {
  const { SUBMITTED, PAID } = ExpenseReportStatus;
  const rows = (
    [
      ["diesel", "weber", SUBMITTED, -3],
      ["drill", "aydin", SUBMITTED, -5],
      ["course", "vogt", PAID, -33],
      ["parking", "hofer", PAID, -39],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    canMarkPaid: false,
    canCreate: false,
    canFileForSelf: false,
    canFileForOthers: false,
    canRecordBills: false,
    canManageEmployees: false,
    reports: rows.map(([key, person, status, date], index) => ({
      currency,
      canDecide: false,
      canPost: false,
      canReimburse: false,
      id: id(1300 + index),
      reportNumber: `A-${String(44 - index)}`,
      employeeId: PEOPLE[person],
      employeeName: t(`names.${person}`),
      title: t(`expenses.${key}`),
      firstExpenseDate: day(date),
      total: books.expenses[key],
      reimbursableTotal: books.expenses[key],
      status,
    })),
  };
}

/** VAT on the revenue and the material of the profit and loss sample. */
function tax(
  { books, calendar, company, place }: Business,
  locale: CountryLanguage,
): AppSamples["tax"] {
  return sampleVatReturn(locale, place, company, lastMonth(calendar), {
    sales: Number(
      sum(
        books.firstRevenueWithoutVat ? books.revenue.slice(1) : books.revenue,
      ),
    ),
    purchases: books.costs[0] + books.costs[2] + books.costs[3],
  });
}

function products(
  { t, books, calendar: { day }, currency }: Business,
  count?: number,
): AppSamples["products"] {
  const { PHYSICAL, SERVICE } = ProductType;
  const rows = objectEntries(books.goods).slice(0, count);
  return {
    total: rows.length,
    products: rows.map(([key, { sku, cost, price, unit }]) => ({
      currency,
      isActive: true,
      isSubscription: false,
      billingInterval: null,
      categoryId: null,
      createdAt: noon(day(-330)),
      custom: {},
      id: GOODS[key],
      name: t(`products.${key}`),
      type: cost > 0 ? PHYSICAL : SERVICE,
      sku,
      basePrice: price,
      unit: t(`units.${unit}`),
    })),
  };
}

/** Stock has no unit of its own, and 140 of a cable says nothing. */
function stockName(
  t: SamplesT,
  key: "cable" | "socket" | "lamp" | "wallbox",
): string {
  const name = t(`products.${key}`);
  return key === "cable" ? `${name} (${t("units.metre")})` : name;
}

/** So much of a good, in the amounts this company has of it. */
function amountOf(
  { cableShare }: Business["books"],
  key: Good,
  trade: number,
): number {
  return key === "cable" ? Math.round(trade * cableShare) : trade;
}

/** What is on its way: the two orders below that no bill has come for. */
function onOrder({ purchases }: Business["books"], key: Good): number {
  return [64, 63]
    .flatMap((number) => purchases[number] ?? [])
    .reduce(
      (total, [good, quantity]) => total + (good === key ? quantity : 0),
      0,
    );
}

function inventory(
  { t, books, calendar: { day }, company, currency }: Business,
  count?: number,
): AppSamples["inventory"] {
  const rows = [
    ["cable", "store", 140, 120, 200],
    ["socket", "store", 86, 24, 40],
    ["cable", "van", 60, 12, 50],
    ["lamp", "store", 12, 8, 3],
    ["wallbox", "store", 2, 1, 2],
  ] as const;
  const stockLevels = rows
    .slice(0, count)
    .map(([key, place, ...counts], index) => {
      const { sku, cost } = books.goods[key];
      const [onHand = 0, reserved = 0, reorder = 0] = counts.map((trade) =>
        amountOf(books, key, trade),
      );
      const quantityAvailable = onHand - reserved;
      const isLowStock = quantityAvailable < reorder;
      return {
        warehouseId: WAREHOUSES[place],
        warehouseName: t(`places.${place}`),
        companyId: company.companyId,
        currency,
        updatedAt: noon(day(-1)),
        id: id(1520 + index),
        productId: GOODS[key],
        productName: stockName(t, key),
        sku,
        quantityOnHand: onHand,
        quantityReserved: reserved,
        quantityOnOrder: place === "store" ? onOrder(books, key) : 0,
        quantityAvailable,
        reorderPoint: reorder,
        unitCost: cost,
        stockValue: onHand * cost,
        isLowStock,
        stockStatus: isLowStock ? StockStatus.LOW : StockStatus.IN_STOCK,
      };
    });
  return {
    selectedCompanyId: company.companyId,
    valueTotals: [
      {
        currency,
        amount: sum(stockLevels.map(({ stockValue }) => stockValue)),
      },
    ],
    statusCounts: countBy(stockLevels.map(({ stockStatus }) => stockStatus)),
    stockLevels,
  };
}

function documents(
  { t, calendar: { day }, company }: Business,
  count?: number,
): AppSamples["documents"] {
  const { SALES_ORDER, BILL } = AttachmentRecordType;
  const rows = (
    [
      ["AB-218.pdf", SALES_ORDER, "AB-218", "signed", "lang", 182_400, -1, 218],
      ["KN-5521.pdf", BILL, "KN-5521", "delivery", "aydin", 96_800, -4, 2100],
      ["AB-217.pdf", SALES_ORDER, "AB-217", "signed", "lang", 174_200, -6, 217],
      ["LL-0318.pdf", BILL, "LL-0318", "delivery", "vogt", 88_100, -6, 2101],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    canManage: false,
    total: rows.length,
    currentPage: 1,
    pageSizeApplied: 25,
    countsByType: countBy(rows.map((row) => row[1])),
    attachments: rows.map(
      (
        [filename, recordType, recordLabel, note, person, length, date, record],
        index,
      ) => ({
        mimeType: "application/pdf",
        folder: null,
        tags: [],
        uploadedByUserId: null,
        isEvidence: false,
        deletedAt: null,
        canDelete: false,
        id: id(1610 + index),
        filename,
        length,
        recordType,
        recordId: id(record),
        recordLabel,
        note: t(`documents.${note}`),
        uploadedBy: t(`names.${person}`),
        createdAt: noon(day(date)),
      }),
    ),
  };
}

function notifications(
  { t, calendar: { day, monthEnd } }: Business,
  locale: CountryLanguage,
): AppSamples["notifications"] {
  const inWords = new Intl.DateTimeFormat(toIntlLocale(locale), {
    day: "numeric",
    month: "long",
    timeZone: "UTC",
  });
  const { CONTRACT_ENDING, CONTRACT_NOTICE } = NotificationType;
  const rows = [
    ["van", CONTRACT_NOTICE, false, NOTICE_IN_MONTHS],
    ["phone", CONTRACT_NOTICE, false, NOTICE_IN_MONTHS],
    ["check", CONTRACT_ENDING, true, CHECK_ENDS_IN_MONTHS],
  ] as const;
  return {
    notifications: rows.map(([key, type, read, months], index) => ({
      id: id(1710 + index),
      type,
      title: t(`news.${key}.title`, {
        date: inWords.format(noon(monthEnd(months))),
      }),
      body: t(`news.${key}.text`),
      link: null,
      read,
      createdAt: noon(day(-1 - index * 2)),
    })),
    unreadCount: 2,
    currentPage: 1,
    pageSizeApplied: 20,
    paginationInfo: { totalCount: rows.length, pageCount: 1 },
  };
}

function settings({
  t,
  calendar: { day },
  company,
  place,
  currency,
}: Business): AppSamples["settings"] {
  return {
    id: company.companyId,
    name: company.companyName,
    type: CompanyType.B2B,
    vatNumber: null,
    taxId: null,
    country: place.country,
    currency,
    email: t("mails.company"),
    phone: null,
    website: `https://${t("mails.company").split("@")[1] ?? ""}`,
    logoUrl: null,
    isActive: true,
    createdAt: noon(day(-350)),
    updatedAt: noon(day(-70)),
  };
}

/** What was worked lately, by whom and where. The hall is not billed yet. */
function timesheets(
  { t, books, calendar: { day }, company }: Business,
  count?: number,
): AppSamples["timesheets"] {
  const { TO_INVOICE, INVOICED, NON_BILLABLE } = TimesheetBillingState;
  // Nobody gets a bill for work on the company's own streets.
  const open = books.areas ? NON_BILLABLE : TO_INVOICE;
  const rows = (
    [
      ["hall", "lindner", "streets", "aydin", 7.5, -1, open],
      ["hall", "lindner", "streets", "hofer", 7.5, -1, open],
      ["wallbox", "berger", "buildings", "weber", 2, -1, open],
      ["intercom", "vogel", "streets", "vogt", 5, -24, INVOICED],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    totalHours: rows.reduce((total, row) => total + row[4], 0),
    periodStart: null,
    periodEnd: null,
    billingProjectId: null,
    entries: rows.map(
      ([task, customer, area, person, hours, date, billingState], index) => ({
        id: id(7300 + index),
        entryDate: day(date),
        employeeId: PEOPLE[person],
        employeeName: t(`names.${person}`),
        ...projectOf({ t, books }, customer, area),
        taskId: null,
        taskTitle: null,
        description: t(`tasks.${task}`),
        hours,
        billable: billingState !== NON_BILLABLE,
        hourlyRate: null,
        billingState,
        inDraft: false,
        invoiceId: null,
        invoiceNumber: billingState === INVOICED ? "RE-1046" : null,
        canChange: false,
      }),
    ),
  };
}

/** Who wants to be away, and who already may. */
function timeOff(
  { t, calendar: { day, daysUntil }, company }: Business,
  count?: number,
): AppSamples["timeOff"] {
  const { SUBMITTED, APPROVED } = TimeOffRequestStatus;
  const rows = (
    [
      ["vogt", "holiday", 21, 4, SUBMITTED],
      ["hofer", "school", 5, 4, APPROVED],
      ["lang", "holiday", 35, 2, APPROVED],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    requests: rows.map(([person, type, from, length, status], index) => {
      // From a Monday on, so that no weekend is inside.
      const near = day(from);
      const weekday = new Date(near).getUTCDay();
      const start = day(daysUntil(near) - weekday + 1);
      return {
        id: id(1900 + index),
        employeeId: PEOPLE[person],
        employeeName: t(`names.${person}`),
        typeName: t(`timeOff.${type}`),
        unit: TimeOffUnit.DAYS,
        startDate: start,
        endDate: daysAfter(start, length),
        amount: length + 1,
        status,
        reason: null,
        decisionNote: null,
        canSubmit: false,
        canDecide: false,
        canCancel: false,
      };
    }),
  };
}

/** What the program proposes to order for the stock above. */
function replenishment({
  t,
  books,
  calendar,
  company,
  currency,
}: Business): AppSamples["replenishment"] {
  const rows = [
    ["wallbox", "licht", 5, 2, 1, 2, 5],
    ["cable", "kabel", 2, 60, 12, 50, 100],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    rows: rows.map(([key, vendor, days, ...counts], index) => {
      const [onHand = 0, reserved = 0, point = 0, order = 0] = counts.map(
        (count) => amountOf(books, key, count),
      );
      return {
        id: id(1950 + index),
        warehouseId: WAREHOUSES[key === "cable" ? "van" : "store"],
        warehouseName: t(key === "cable" ? "places.van" : "places.store"),
        productId: GOODS[key],
        productName: stockName(t, key),
        sku: books.goods[key].sku,
        onHand,
        reserved,
        onOrder: 0,
        projected: onHand - reserved,
        reorderPoint: point,
        reorderQuantity: order,
        suggestedQuantity: order,
        vendorId: PARTNERS[vendor],
        vendorName: t(`names.${vendor}`),
        vendorPriceId: id(1960 + index),
        unitPrice: books.goods[key].cost,
        currency,
        leadTimeDays: days,
        expectedDate: calendar.day(days),
        noVendor: false,
      };
    }),
  };
}

/** Everything one invented company has in its books. */
export function companySamples(
  field: Field,
  locale: CountryLanguage,
  /** Shows shorter lists, where the place is short. */
  rows?: number,
  /** For the tests: they look at other days of the year. */
  today?: Date,
): AppSamples {
  const own = business(field, locale, today);
  return {
    invoices: invoices(own, rows),
    bills: bills(own, rows),
    bank: bank(own, rows),
    reports: reports(own),
    crm: crm(own),
    projects: projects(own, rows),
    employees: employees(own, rows),
    payroll: payroll(own, rows),
    salesOrders: salesOrders(own, rows),
    contacts: contacts(own, rows),
    purchasing: purchasing(own, rows),
    contracts: contracts(own, rows),
    expenses: expenseReports(own, rows),
    tax: tax(own, locale),
    products: products(own, rows),
    inventory: inventory(own, rows),
    documents: documents(own, rows),
    notifications: notifications(own, locale),
    timesheets: timesheets(own, rows),
    timeOff: timeOff(own, rows),
    quotes: quotes(own, rows),
    taxAdviser: taxAdviser(own),
    replenishment: replenishment(own),
    settings: settings(own),
  };
}

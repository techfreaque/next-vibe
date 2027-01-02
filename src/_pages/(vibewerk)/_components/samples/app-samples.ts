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
import { publicHolidays } from "@/hr/shared/country-rules";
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
import { TEAM } from "../sample-company/jobs";
import { BOOKS, type Good } from "./books";
import {
  daysAfter,
  isSchoolBreak,
  type SampleCalendar,
  sampleCalendar,
} from "./calendar";
import { companyTexts } from "./company-texts";
import type { SamplesT } from "./i18n";
import {
  type Ledger,
  monthOf,
  newestBill,
  PAYMENT_TERM,
  sampleLedger,
} from "./ledger";
import { numbered } from "./numbers";
import { PAPER_TYPE } from "./paper-picture";
import {
  samplePhone,
  type SamplePlace,
  samplePlace,
  workplaceOf,
} from "./place";
import {
  agreed,
  cents,
  fromCatalogue,
  type Position,
  priced,
  type Shop,
  sumOf,
} from "./pricing";
import { settled } from "./settled";
import { sampleVatReturn } from "./vat-return";

/** What the company pays on top of a wage, as a share of the gross. */
export const EMPLOYER_SHARE = 0.209;

/** The day in the hall, where a town lends it out. */
export const RENTED_ORDER = 218;

/** Which invoice an order became. */
export const ORDER_INVOICES: Readonly<Record<number, number>> = {
  216: 1048,
  215: 1047,
  214: 1044,
};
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
  krone: id(1121),
  stein: id(1122),
  bauer: id(1123),
  school: id(1124),
} as const;

/** One project for each customer with open work, or for each area. */
export const PROJECTS = {
  berger: id(7100),
  lindner: id(7101),
  sommer: id(7102),
  maier: id(7103),
  huber: id(7105),
  vogel: id(7106),
  krone: id(7110),
  buildings: id(7107),
  streets: id(7108),
  greens: id(7109),
} as const;

/** The transfer without a number, for the rest of the invoice of the guest house. */
export const REST_LINE_ID = id(3999);
/** The transfer to the cable supplier, whose bill nobody marked as paid. */
export const CABLE_LINE_ID = id(3996);
/** The hours of the last two days, once the program made an invoice of them. */
export const HOURS_DRAFT_ID = id(3995);
/** How the sale of that customer ends, before the visitor writes the invoice. */
export const SALE_INVOICE_ID = id(3997);
export const SALE_LINE_ID = id(3998);
/** The order that is delivered and not billed yet. */
export const DELIVERED_ORDER_ID = id(218);
/** The holiday somebody has to decide on. */
export const HOLIDAY_REQUEST_ID = id(1900);

/** The oven is connected, and its invoice still open. */
export const OVEN_INVOICE_ID = id(1048);
/** Cable and sockets: this one is on its way, its last bill is open. */
export const CABLE_ORDER_ID = id(1264);
/** The fuel somebody paid out of their own pocket. */
export const DIESEL_REPORT_ID = id(1300);
/** The request somebody called about. */
export const CALLED_REQUEST_ID = id(5200);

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

export function productOf(good: Good | null): string | null {
  return good && GOODS[good];
}

/** Where the goods lie. */
export const WAREHOUSES = { store: id(151), van: id(152) } as const;

/**
 * One invented company, the same on every screen of the site: what it orders
 * is in stock, what it sells is on an invoice. Its names follow the language,
 * its money and its tax the country of the visitor.
 */
export interface Business {
  field: Field;
  t: SamplesT;
  books: (typeof BOOKS)[Field];
  calendar: SampleCalendar;
  place: SamplePlace;
  currency: SamplePlace["currency"];
  company: { companyId: string; companyName: string };
  selected: { selectedCompanyId: string; selectedCompanyName: string };
  locale: CountryLanguage;
  shop: Shop;
  ledger: Ledger;
}

/** What the lists, the records and the sums of a company are all made of. */
export function business(
  field: Field,
  locale: CountryLanguage,
  today?: Date,
): Business {
  const t = companyTexts(field, locale);
  const place = samplePlace(locale);
  const companyId = id(1);
  const companyName = t("names.company");
  const books = BOOKS[field];
  const calendar = sampleCalendar(today);
  const shop = {
    t,
    books,
    rate: place.rate,
    feet: place.country === "US",
  };
  return {
    field,
    t,
    locale,
    books,
    shop,
    ledger: sampleLedger(shop, calendar),
    calendar,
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
  return sumOf(amounts).toFixed(2);
}

const paging = { currentPage: 1, pageSizeApplied: 20, pageCount: 1 };

function pagingOf(total: number): typeof paging {
  return { ...paging, pageCount: Math.ceil(total / paging.pageSizeApplied) };
}

/** A moment of the working day, so that not everything happens at noon. */
function stamp(date: string, seed: number): Date {
  const minutes = 7 * 60 + 40 + ((seed * 137) % 480);
  return new Date(Date.parse(date) + minutes * 60_000);
}

/** "Dezember 2026", in the words of the visitor. */
function inMonth(locale: CountryLanguage, day: string): string {
  return new Intl.DateTimeFormat(toIntlLocale(locale), {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(noon(day));
}

function countBy(values: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function invoices(own: Business): AppSamples["invoices"] {
  const { t, ledger, calendar, company, selected, currency } = own;
  return {
    ...pagingOf(ledger.sold.length),
    ...selected,
    selectedCompanyCurrency: currency,
    hasFilters: false,
    canCreateInvoice: false,
    total: ledger.sold.length,
    invoices: ledger.sold.map((sale) => {
      const { total } = sale.sums;
      const paid = sumOf(sale.payments.map(({ amount }) => amount));
      const open = cents(total - paid);
      const written = stamp(sale.day, sale.number);
      return {
        ...company,
        id: id(sale.number),
        invoiceNumber: numbered(own, "invoice", sale.number),
        invoiceSequenceNumber: sale.number,
        customerId: null,
        customerName: t(`names.${sale.customer}`),
        currency,
        status: open > 0 ? InvoiceStatus.OPEN : InvoiceStatus.PAID,
        amount: total.toFixed(2),
        invoiceDate: noon(sale.day),
        dueDate: noon(sale.due),
        notes: null,
        lineCount: sale.positions.length,
        amountPaid: paid,
        amountDue: open,
        isOverdue: open > 0 && calendar.daysUntil(sale.due) < 0,
        createdAt: written,
        updatedAt: written,
      };
    }),
  };
}

/** The record of a bill, by its number. */
export function billId({ bought }: Ledger, number: string): string {
  return id(2100 + bought.findIndex((bill) => bill.number === number));
}

function bills({
  t,
  books,
  ledger,
  company,
  selected,
  currency,
}: Business): AppSamples["bills"] {
  const { RECEIVED, APPROVED, PAID } = BillStatus;
  return {
    ...pagingOf(ledger.bought.length),
    ...selected,
    hasFilters: false,
    totalCount: ledger.bought.length,
    bills: ledger.bought.map((bill, index) => ({
      ...company,
      id: billId(ledger, bill.number),
      supplierName: t(`names.${bill.supplier}`),
      billNumber: bill.number,
      billDate: noon(bill.day),
      dueDate: noon(bill.due),
      currency,
      billTotal: bill.sums.total,
      openAmount: bill.paidOn ? 0 : bill.sums.total,
      status: bill.paidOn
        ? PAID
        : books.lamps && bill === newestBill(ledger, "licht")
          ? RECEIVED
          : APPROVED,
      isOverdue: false,
      createdAt: stamp(bill.day, index),
    })),
  };
}

/** What the taxes of a town bring, on the fifteenth of each month. */
function taxDays({ monthEnd, daysUntil, day }: SampleCalendar): string[] {
  return [0, -1, -2].flatMap((month) => {
    const offset = daysUntil(daysAfter(monthEnd(month - 1), 15));
    return offset < 0 ? [day(offset)] : [];
  });
}

/** The last working day of a month, when the wages go out. */
function payDay(
  { monthEnd, daysUntil, day }: SampleCalendar,
  month: number,
): string {
  return day(daysUntil(monthEnd(month)));
}

function bank(own: Business): AppSamples["bank"] {
  const { t, books, ledger, calendar, company, selected, currency } = own;
  const accountName = t("account");
  const accountId = id(31);
  const { taxes } = books;
  type Row = readonly [
    day: string,
    amount: number,
    counterparty: string,
    description: string,
    /** The record of a line that nobody linked yet. */
    openId?: string,
  ];
  const cable = newestBill(ledger, "kabel");
  const rows = [
    ...ledger.sold.flatMap(({ number, customer, sums, payments }): Row[] => {
      const name = t(`names.${customer}`);
      const paid = payments.map(({ day, amount }): Row => [
        day,
        amount,
        name,
        numbered(own, "invoice", number),
      ]);
      const rest = cents(
        sums.total - sumOf(payments.map(({ amount }) => amount)),
      );
      // The rest came yesterday, and the customer named no invoice.
      return rest > 0 && paid.length > 0
        ? [[calendar.day(-1), rest, name, t("rest"), REST_LINE_ID], ...paid]
        : paid;
    }),
    ...ledger.bought.flatMap(({ number, supplier, sums, paidOn }): Row[] =>
      paidOn ? [[paidOn, -sums.total, t(`names.${supplier}`), number]] : [],
    ),
    // Paid yesterday, and only the bank knows.
    ...(books.cablePaid && cable
      ? [
          [
            calendar.day(-1),
            -cable.sums.total,
            t("names.kabel"),
            cable.number,
            CABLE_LINE_ID,
          ] as const,
        ]
      : []),
    ...ledger.card.map(({ day, total }): Row => [
      day,
      -total,
      t("fuel"),
      t("fuelNote"),
    ]),
    ...books.payroll.slice(0, 2).map(([, net], index): Row => {
      const month = -1 - index;
      const paidOn = payDay(calendar, month);
      return [
        paidOn,
        -net,
        t("costs.wages"),
        batchNumber(own, calendar.monthEnd(month)),
      ];
    }),
    ...(taxes ? taxDays(calendar) : []).map((day): Row => [
      day,
      taxes ?? 0,
      t("revenue.jobs"),
      inMonth(own.locale, day),
    ]),
  ].toSorted(([a], [b]) => b.localeCompare(a));
  return {
    ...pagingOf(rows.length),
    ...selected,
    view: {
      dashboard: BANK_LIST_ALIAS,
      title: accountName,
      companyId: company.companyId,
      origin: "default",
      canShare: false,
      fixed: true,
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
      ([bookedDate, amount, counterparty, description, openId], index) => ({
        accountId,
        id: openId ?? id(3100 + index),
        transactionId: `sample-${index}`,
        bookedDate,
        accountName,
        currency,
        amount: amount.toFixed(2),
        counterparty,
        description,
        isMatched: !openId,
        matchKind: openId ? undefined : "exact",
      }),
    ),
  };
}

/** The wages of the last month: with what the company pays on top, and paid out. */
export function lastWages({ payroll: [[gross, net]] }: Business["books"]): {
  costs: number;
  net: number;
} {
  return { costs: cents(gross * (1 + EMPLOYER_SHARE)), net };
}

function reports(own: Business): AppSamples["reports"] {
  const { t, books, ledger, shop, company, place, currency } = own;
  const { sales, costs } = monthOf(ledger, shop);
  // A town lives on taxes, and its rents and fees are what others sell.
  const income = books.taxes
    ? [books.taxes, sumOf([sales.jobs, sales.service]), sales.parts]
    : [sales.jobs, sales.service, sales.parts];
  const spent = [
    costs.material,
    lastWages(books).costs,
    costs.vans,
    costs.office,
  ];
  const revenue = (["jobs", "service", "parts"] as const).map((key, index) => ({
    accountId: id(4100 + index),
    code: place.accounts.revenue[index] ?? "",
    name: t(`revenue.${key}`),
    amount: income[index] ?? 0,
  }));
  const expenses = (["material", "wages", "vans", "office"] as const).map(
    (key, index) => ({
      accountId: id(4200 + index),
      code: place.accounts.costs[index] ?? "",
      name: t(`costs.${key}`),
      amount: spent[index] ?? 0,
    }),
  );
  const totalRevenue = sumOf(income);
  const totalExpenses = sumOf(spent);
  const profit = cents(totalRevenue - totalExpenses);
  return {
    reportCompanyId: company.companyId,
    reportCompanyName: company.companyName,
    reportCurrency: currency,
    fromResponse: noon(ledger.month.from),
    toResponse: noon(ledger.month.to),
    revenue,
    expenses,
    totalRevenue,
    totalExpenses,
    grossProfit: cents(totalRevenue - costs.material),
    operatingProfit: profit,
    netProfit: profit,
  };
}

/** What goes to the tax adviser each month, with two earlier months below. */
function taxAdviser(
  { t, calendar, company, ledger: { sold, bought, month } }: Business,
  { lines }: AppSamples["bank"],
): AppSamples["taxAdviser"] {
  const inside = (day: string): boolean => day >= month.from && day <= month.to;
  const papers = [
    ...sold.map(({ day, customer }) => ({ day, name: t(`names.${customer}`) })),
    ...bought.map(({ day, supplier }) => ({
      day,
      name: t(`names.${supplier}`),
    })),
  ].filter(({ day }) => inside(day));
  const booked = lines.filter(
    ({ bookedDate, isMatched }) => isMatched && inside(bookedDate),
  );
  const partners = new Set<string>([
    ...sold.map(({ customer }) => t(`names.${customer}`)),
    ...bought.map(({ supplier }) => t(`names.${supplier}`)),
  ]);
  const handovers = (
    [
      [-2, 49, 18],
      [-3, 46, 17],
    ] as const
  ).map(([back, bookingCount, documentCount], index) => ({
    id: id(4300 + index),
    dateFrom: daysAfter(calendar.monthEnd(back - 1), 1),
    dateTo: calendar.monthEnd(back),
    filename: "DATEV.zip",
    bookingCount,
    documentCount,
    createdAt: stamp(
      daysAfter(calendar.monthEnd(back), 4),
      index,
    ).toISOString(),
  }));
  return {
    companyName: company.companyName,
    fromOut: month.from,
    toOut: month.to,
    supported: true,
    settings: { consultantNumber: 1001, clientNumber: 1, accountLength: 4 },
    findings: [{ kind: "billsWithoutFile", blocking: false, count: 1 }],
    accounts: [],
    // Follows from the bank, see settled().
    bookingCount: 0,
    partnerCount: new Set([
      ...papers.map(({ name }) => name),
      ...booked
        .map(({ counterparty }) => counterparty ?? "")
        .filter((name) => partners.has(name)),
    ]).size,
    documentCount: papers.length - 1,
    handovers,
  };
}

function crm({
  t,
  books,
  shop,
  calendar: { day, today },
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
    // Somebody waits for a call today. Who has a quote decides before it ends.
    ["first", "maier", 0, 32, 0, null, "lang"],
    ["third", "sommer", 1, 25, 1, null, "weidner"],
    ["second", "vogel", 2, 12, 3, 330, "lang"],
    ["fourth", "huber", 2, 9, 4, 329, "aydin"],
  ] as const;
  const opportunities = rows.flatMap(
    ([key, customer, stageIndex, close, next, quoted, owner], index) => {
      const expectedRevenue = agreed(shop, books.requests[key]);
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
              ownerUserId: PEOPLE[owner],
              ownerName: t(`names.${owner}`),
              nextActivityDate: next === 0 ? today : day(next),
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
  customer: Exclude<keyof typeof PROJECTS, "buildings" | "streets" | "greens">,
  area: "buildings" | "streets" | "greens",
): { projectId: string; projectName: string } {
  return books.areas
    ? {
        projectId: PROJECTS[area],
        projectName: t(`companies.townHall.areas.${area}`),
      }
    : { projectId: PROJECTS[customer], projectName: t(`names.${customer}`) };
}

/** The job that only waits for the yes of the customer. */
export const SIGN_OFF_TASK_ID = id(7299);
/** The key of the hall, until the club brings it back. */
export const KEY_TASK_ID = id(7298);
/** From here down everybody has more than one job. */
const SMALL_TEAM = 8;
/** The job somebody has hours to enter for. */
export const WALLBOX_TASK_ID = id(7201);
/** The quote that is written and not sent yet. */
export const EXTRA_QUOTE_ID = id(2332);
/** The order that work came on top of. */
export const EXTRA_FOR_ORDER = 217;

function projects({
  field,
  t,
  books,
  calendar: { day },
  company,
}: Business): AppSamples["projects"] {
  const { IN_PROGRESS, TODO, WAITING_DEPLOY } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  const [planned, ...days] = books.hall;
  const rows = [
    ["signOff", "krone", "greens", "moser", 1, 9, 10, WAITING_DEPLOY, HIGH],
    ["wallbox", "berger", "buildings", "weber", 2, 2, 6, IN_PROGRESS, HIGH],
    [
      "hall",
      "lindner",
      "streets",
      "aydin",
      4,
      sumOf(days),
      planned,
      IN_PROGRESS,
      HIGH,
    ],
    ["cabinet", "sommer", "greens", "vogt", 4, 0, books.cabinet, TODO, NORMAL],
    ["view", "maier", "greens", "aydin", 5, 0, 1, TODO, NORMAL],
    ["check", "sommer", "buildings", "moser", 8, 0, 4, TODO, NORMAL],
    [
      "lights",
      "huber",
      "greens",
      TEAM[field] > SMALL_TEAM ? "novak" : "weber",
      11,
      0,
      12,
      TODO,
      NORMAL,
    ],
    // The one in the office forgot this, and it is hers.
    ["arrange", "vogel", "streets", "lang", -1, 0, null, TODO, NORMAL],
    ...(books.areas
      ? ([
          ["key", "lindner", "buildings", "kern", 2, 0, null, TODO, NORMAL],
        ] as const)
      : []),
  ] as const;
  const ownIds: Partial<Record<(typeof rows)[number][0], string>> = {
    signOff: SIGN_OFF_TASK_ID,
    key: KEY_TASK_ID,
  };
  return {
    ...paging,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    statusCounts: countBy(rows.map((row) => row[7])),
    tasks: rows.map(
      (
        [key, customer, area, person, due, logged, budget, status, priority],
        index,
      ) => ({
        id: ownIds[key] ?? id(7200 + index),
        title: t(`tasks.${key}`),
        ...projectOf({ t, books }, customer, area),
        parentId: null,
        tags: [],
        tagLine: "",
        // The foreman wrote how far they are.
        newFromPeople: key === "hall",
        overdue: due < 0,
        completedAt: null,
        status,
        priority,
        assigneeEmployeeId: PEOPLE[person],
        assigneeName: t(`names.${person}`),
        lastActivityAt: `${day(-1)}T15:10:00.000Z`,
        deadline: day(due),
        dueDate: day(due),
        plannedHours: budget,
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

function employees({
  field,
  t,
  calendar: { yearsAgo },
  company,
}: Business): AppSamples["employees"] {
  const { FULL_TIME, PART_TIME } = EmploymentType;
  // The first three are the ones who are away below. A small company has
  // nobody from the end of the list.
  const everybody = [
    ["lang", "office", "office", PART_TIME, 8, "04-01"],
    ["vogt", "electricianWoman", "site", FULL_TIME, 6, "08-01"],
    ["hofer", "apprentice", "site", FULL_TIME, 2, "09-01"],
    ["weber", "electrician", "site", FULL_TIME, 11, "09-01"],
    ["aydin", "foreman", "site", FULL_TIME, 15, "03-01"],
    ["weidner", "owner", "office", FULL_TIME, 21, "04-01"],
    ["moser", "electrician", "site", FULL_TIME, 13, "02-01"],
    ["brandt", "books", "office", PART_TIME, 5, "10-01"],
    ["novak", "electricianWoman", "site", FULL_TIME, 7, "06-01"],
    ["kern", "electrician", "site", FULL_TIME, 4, "05-02"],
    ["richter", "electrician", "site", FULL_TIME, 9, "01-02"],
    ["yilmaz", "apprentice", "site", FULL_TIME, 1, "09-01"],
  ] as const;
  const rows = everybody.slice(0, TEAM[field]);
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

export function batchNumber(
  own: Pick<Business, "t" | "books">,
  lastDay: string,
): string {
  return numbered(own, "wages", lastDay.slice(0, 7));
}

function payroll(own: Business): AppSamples["payroll"] {
  const { field, books, calendar, selected, currency } = own;
  return {
    ...pagingOf(books.payroll.length),
    ...selected,
    selectedCompanyCurrency: currency,
    totalCount: books.payroll.length,
    canManage: false,
    profileStatus: "DRAFT_NEEDS_REVIEW",
    profileId: null,
    mappingConfigured: true,
    disclaimer: "",
    mappingLegs: [],
    batches: books.payroll.map(([gross, net], index) => {
      const month = -1 - index;
      const lastDay = calendar.monthEnd(month);
      return {
        id: id(1030 + index),
        batchNumber: batchNumber(own, lastDay),
        payrollPeriod: lastDay.slice(0, 7),
        payDate: payDay(calendar, month),
        sourceFileName: null,
        currency,
        // An owner has no wage, a mayor has one.
        employeeCount: books.taxes ? TEAM[field] : TEAM[field] - 1,
        totalGross: gross.toFixed(2),
        totalNetPayable: net.toFixed(2),
        totalOpen: "0.00",
        isBalanced: true,
        status: "POSTED",
      };
    }),
  };
}

/** A piece of work and the way there. */
function asked(total: number): SaleFacts {
  return { total, lineCount: 2 };
}

/** What customers have on the table, and what they already said yes to. */
function quotes(own: Business): AppSamples["quotes"] {
  const { t, books, company, selected, currency } = own;
  const { quoteTerm } = books.days;
  const day = (offset: number): string => decided(own, offset);
  const { DRAFT, SENT, ACCEPTED } = EstimateStatus;
  const ordered = (order: number): SaleFacts => orderFacts(own, order);
  const extra = fromCatalogue(own.shop, books.extra, "price");
  const rows = [
    [
      332,
      "berger",
      { total: priced(own.shop, extra).total, lineCount: extra.length },
      DRAFT,
      -1,
    ],
    [331, "lindner", ordered(218), ACCEPTED, -12],
    [330, "vogel", asked(agreed(own.shop, books.requests.second)), SENT, -14],
    [329, "huber", asked(agreed(own.shop, books.requests.fourth)), SENT, -17],
    [328, "berger", ordered(217), ACCEPTED, -22],
    [327, "sommer", ordered(216), ACCEPTED, -27],
    [326, "huber", ordered(215), ACCEPTED, -36],
    [325, "stein", ordered(214), ACCEPTED, -43],
  ] as const;
  return {
    hasFilters: false,
    ...pagingOf(rows.length),
    ...selected,
    total: rows.length,
    estimates: rows.map(
      ([number, customer, { total, lineCount }, status, from]) => {
        const written = stamp(day(from), number);
        return {
          ...company,
          id: id(2000 + number),
          estimateNumber: numbered(own, "quote", number),
          status,
          customerId: null,
          customerName: t(`names.${customer}`),
          currency,
          total,
          validUntil: noon(daysAfter(day(from), quoteTerm)),
          lineCount,
          createdAt: written,
          updatedAt: written,
        };
      },
    ),
  };
}

/** When a quote went out or an order came in: some customers think longer. */
function decided(
  { calendar, books }: Pick<Business, "calendar" | "books">,
  offset: number,
): string {
  return calendar.day(-Math.round(-offset * books.days.pace));
}

interface SaleFacts {
  total: number;
  lineCount: number;
}

/** What an order comes to: at a fixed price, or what its invoice says. */
function orderFacts(
  { shop, books, ledger }: Pick<Business, "shop" | "books" | "ledger">,
  order: number,
): SaleFacts {
  const positions = orderPositions(shop, books, ledger, order);
  return {
    total: priced(shop, positions).total,
    lineCount: positions.length,
  };
}

/** The lines of an order, by its number. */
export function orderPositions(
  shop: Shop,
  { sales }: Business["books"],
  { sold }: Ledger,
  order: number,
): Position[] {
  const amounts = sales[order];
  return amounts
    ? fromCatalogue(shop, amounts, "price")
    : (sold.find(({ number }) => number === ORDER_INVOICES[order])?.positions ??
        []);
}

function salesOrders(own: Business): AppSamples["salesOrders"] {
  const { t, company, currency } = own;
  const { day } = own.calendar;
  const { delivered, promised, billed } = own.books.days;
  const { CONFIRMED, DELIVERED } = SalesOrderStatus;
  const { NOTHING, TO_INVOICE, INVOICED } = SalesInvoiceStatus;
  const rows = [
    [218, "lindner", DELIVERED, TO_INVOICE, -10, -delivered],
    [217, "berger", CONFIRMED, NOTHING, -16, promised],
    [216, "sommer", DELIVERED, INVOICED, -24, -3 - billed],
    [215, "huber", DELIVERED, INVOICED, -32, -7 - billed],
    [214, "stein", DELIVERED, INVOICED, -40, -16 - billed],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: rows.length,
    currentPage: 1,
    pageSizeApplied: 50,
    orders: rows.map(
      ([number, partner, status, invoiceStatus, from, until]) => ({
        id: id(number),
        orderNumber: numbered(own, "order", number),
        partnerId: PARTNERS[partner],
        partnerName: t(`names.${partner}`),
        customerReference: null,
        orderDate: noon(decided(own, from)),
        // A day in the hall has no delivery.
        commitmentDate:
          own.books.rents && number === RENTED_ORDER ? null : noon(day(until)),
        total: orderFacts(own, number).total,
        currency,
        status,
        invoiceStatus,
      }),
    ),
  };
}

/** The number the cable supplier has from now on. */
export function newSupplierPhone(locale: CountryLanguage): string {
  return samplePhone(locale, "kabel", 50);
}

function contacts(own: Business): AppSamples["contacts"] {
  const { t, books, locale, company, place } = own;
  const { day } = own.calendar;
  const rows = [
    ["lindner", 1012, true, "lindner"],
    ["sommer", 1009, true, "sommer"],
    ["huber", 1003, true, "huber"],
    ["vogel", 1006, true, "vogel"],
    ["maier", 1016, true, "maier"],
    ["krone", 1004, true, "krone"],
    ["stein", 1007, true, "stein"],
    ["bauer", 1011, true, "bauer"],
    ["school", 1014, true, "school"],
    ["berger", 1015, true, null],
    ["kabel", 2001, false, null],
    ["licht", 2004, false, null],
    ["kraemer", 2002, false, null],
    ["leasing", 2005, false, null],
    ["netz", 2006, false, null],
  ] as const;
  const partners = rows.flatMap(
    ([partner, code, isCustomer, person], index) => {
      const shared = {
        companyId: company.companyId,
        userId: null,
        subscription: null,
        addressType: PartnerAddressType.CONTACT,
        vatNumber: null,
        isActive: true,
        tags: [],
        custom: {},
        role: isCustomer
          ? PartnerRoleFilter.CUSTOMER
          : PartnerRoleFilter.VENDOR,
        city: t(`cities.${partner}`),
        country: place.country,
        isCustomer,
        isVendor: !isCustomer,
        createdAt: stamp(day(-330), index),
      };
      // The customers of a town live in it.
      const phone = (nth: number): string =>
        samplePhone(locale, partner, nth, isCustomer && books.areas);
      const itself = {
        ...shared,
        id: PARTNERS[partner],
        partnerId: PARTNERS[partner],
        parentId: null,
        parentName: null,
        kind:
          partner === "berger" && !books.noPrivateCustomers
            ? PartnerKind.PERSON
            : PartnerKind.COMPANY,
        name: t(`names.${partner}`),
        code: numbered(own, isCustomer ? "customer" : "supplier", code),
        email: t(`mails.${partner}`),
        phone: phone(index),
        customerPaymentTermsDays: isCustomer ? PAYMENT_TERM : null,
      };
      // Who answers the phone there, with a number of their own.
      return person
        ? [
            itself,
            {
              ...shared,
              id: id(1150 + index),
              partnerId: id(1150 + index),
              parentId: itself.id,
              parentName: itself.name,
              kind: PartnerKind.PERSON,
              name: t(`persons.${person}`),
              code: null,
              email: itself.email,
              phone: phone(index + 30),
              customerPaymentTermsDays: null,
            },
          ]
        : [itself];
    },
  );
  const customers = partners.filter((row) => row.isCustomer).length;
  return {
    ...pagingOf(partners.length),
    pageSizeApplied: 50,
    total: partners.length,
    roleCounts: {
      customer: customers,
      user: 0,
      vendor: partners.length - customers,
      all: partners.length,
    },
    selectedCompanyId: company.companyId,
    canCreate: false,
    customFields: [],
    partners,
  };
}

function purchasing(own: Business): AppSamples["purchasing"] {
  const { t, books, company, shop, currency } = own;
  const { day } = own.calendar;
  const { SENT, BILLED } = PurchaseOrderStatus;
  const rows = (
    [
      [64, "kabel", SENT, -1, 3],
      [
        63,
        "licht",
        SENT,
        books.lamps?.ordered ?? -4,
        books.lamps?.expected ?? 7,
      ],
      [62, "kraemer", BILLED, -10, -7],
      [61, "kabel", BILLED, -14, -4],
    ] as const
  ).map(
    ([number, vendor, ...rest]) =>
      [
        number,
        vendor,
        priced(shop, fromCatalogue(shop, books.purchases[number] ?? [], "cost"))
          .total,
        ...rest,
      ] as const,
  );
  return {
    selectedCompanyId: company.companyId,
    totals: [{ currency, amount: sum(rows.map((row) => row[2])) }],
    statusCounts: countBy(rows.map((row) => row[3])),
    result: rows.map(([number, vendor, total, status, from, expected]) => ({
      id: id(1200 + number),
      poNumber: numbered(own, "purchase", number),
      vendorId: PARTNERS[vendor],
      vendorName: t(`names.${vendor}`),
      status,
      currency,
      total,
      expectedDeliveryDate: noon(day(expected)),
      createdAt: stamp(day(from), number),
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

function contracts(own: Business): AppSamples["contracts"] {
  const { t, books, company, currency } = own;
  const { monthEnd, yearsAgo, daysUntil } = own.calendar;
  const { CUSTOMER, VENDOR } = ContractKind;
  const rows = [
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
  ] as const;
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
        contractNumber: numbered(own, "contract", 31 - index),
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

function expenseReports(own: Business): AppSamples["expenses"] {
  const { t, books, company, currency } = own;
  const { day } = own.calendar;
  const { SUBMITTED, PAID } = ExpenseReportStatus;
  const rows = [
    ["diesel", "weber", SUBMITTED, -3],
    ["drill", "aydin", SUBMITTED, -5],
    ["course", "vogt", PAID, -33],
    ["parking", "hofer", PAID, -39],
  ] as const;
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
      reportNumber: numbered(own, "expense", 44 - index),
      employeeId: PEOPLE[person],
      employeeName: t(`names.${person}`),
      title: t(`expenses.${key}`),
      firstExpenseDate: day(date),
      total: books.expenses[key],
      reimbursableTotal: books.expenses[key],
      openAmount: status === SUBMITTED ? books.expenses[key] : null,
      status,
    })),
  };
}

/** VAT on what the profit and loss of the same month shows. */
function tax({
  ledger,
  locale,
  company,
  place,
  shop,
}: Business): AppSamples["tax"] {
  const { sales, costs } = monthOf(ledger, shop);
  return sampleVatReturn(locale, place, company, ledger.month, {
    sales: sumOf(Object.values(sales)),
    purchases: sumOf(Object.values(costs)),
  });
}

function products({
  t,
  books,
  calendar: { day },
  currency,
}: Business): AppSamples["products"] {
  const { PHYSICAL, SERVICE } = ProductType;
  const rows = objectEntries(books.goods);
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
      type: cost > 0 && unit !== "day" ? PHYSICAL : SERVICE,
      sku,
      basePrice: price,
      unit: t(`units.${unit}`),
    })),
  };
}

/** Stock has no unit of its own, and 140 of a cable says nothing. */
function stockName(
  { t, books }: Pick<Business, "t" | "books">,
  key: "cable" | "socket" | "lamp" | "wallbox",
): string {
  const name = t(`products.${key}`);
  return key === "cable"
    ? `${name} (${t(`units.${books.goods.cable.unit}`)})`
    : name;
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

function inventory({
  t,
  books,
  calendar: { day },
  company,
  currency,
}: Business): AppSamples["inventory"] {
  const rows = [
    ["cable", "store", books.stock.cable],
    ["socket", "store", books.stock.socket],
    ["cable", "van", books.stock.van],
    ["lamp", "store", books.stock.lamp],
    ["wallbox", "store", books.stock.wallbox],
  ] as const;
  const stockLevels = rows.map(([key, place, counts], index) => {
    const { sku, cost } = books.goods[key];
    const [onHand, reserved, reorder] = counts;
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
      productName: stockName({ t, books }, key),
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

function documents(own: Business): AppSamples["documents"] {
  const { t, company, ledger } = own;
  const { day } = own.calendar;
  const { SALES_ORDER, BILL, EXPENSE_REPORT } = AttachmentRecordType;
  const order = (number: number, offset: number): [string, string] => [
    numbered(own, "order", number),
    decided(own, offset),
  ];
  const expense = (number: number, offset: number): [string, string] => [
    numbered(own, "expense", number),
    day(offset),
  ];
  const bill = (supplier: "kabel" | "licht"): [string, string] => {
    const newest = newestBill(ledger, supplier);
    return [newest?.number ?? "", newest?.day ?? day(-1)];
  };
  // What a customer signed is filed the day it comes.
  const rows = (
    [
      [order(218, -10), SALES_ORDER, "signed", "lang", 82_400, 218],
      [expense(44, -3), EXPENSE_REPORT, "receipt", "weber", 41_300, 1300],
      [bill("kabel"), BILL, "delivery", "aydin", 66_800, null],
      [expense(43, -5), EXPENSE_REPORT, "receipt", "aydin", 38_700, 1301],
      [bill("licht"), BILL, "delivery", "vogt", 58_100, null],
      [order(217, -16), SALES_ORDER, "signed", "lang", 84_200, 217],
    ] as const
  ).toSorted(([[, a]], [[, b]]) => b.localeCompare(a));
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
        [[recordLabel, date], recordType, note, person, length, record],
        index,
      ) => ({
        mimeType: PAPER_TYPE,
        folder: null,
        tags: [],
        uploadedByUserId: null,
        isEvidence: false,
        deletedAt: null,
        canDelete: false,
        id: id(1610 + index),
        filename: `${recordLabel}.jpg`,
        length,
        recordType,
        recordId: record ? id(record) : billId(ledger, recordLabel),
        recordLabel,
        note: t(`documents.${note}`),
        uploadedBy: t(`names.${person}`),
        createdAt: stamp(date, index),
      }),
    ),
  };
}

function notifications({
  t,
  locale,
  calendar: { day, monthEnd },
}: Business): AppSamples["notifications"] {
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
      createdAt: stamp(day(-1 - index * 2), index),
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
function timesheets(own: Business): AppSamples["timesheets"] {
  const { t, books, ledger, company } = own;
  const { day } = own.calendar;
  const { TO_INVOICE, INVOICED, NON_BILLABLE } = TimesheetBillingState;
  const repaired = ledger.sold.find(({ work }) => work === "intercom");
  // Nobody gets a bill for work on the company's own streets.
  const open = books.areas ? NON_BILLABLE : TO_INVOICE;
  const [, foreman, apprentice] = books.hall;
  const rows = [
    ["hall", "lindner", "streets", "aydin", foreman, -1, open],
    ["hall", "lindner", "streets", "hofer", apprentice, -1, open],
    ["wallbox", "berger", "buildings", "weber", 2, -1, NON_BILLABLE],
    ["signOff", "krone", "greens", "moser", 5, -3, NON_BILLABLE],
    ["signOff", "krone", "greens", "moser", 4, -5, NON_BILLABLE],
    ["intercom", "vogel", "streets", "vogt", 5, -25, INVOICED],
  ] as const;
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    totalHours: rows.reduce((total, row) => total + row[4], 0),
    workingTimeNotes: [],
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
        startTime: null,
        endTime: null,
        breakMinutes: 0,
        billable: billingState !== NON_BILLABLE,
        hourlyRate: billingState === TO_INVOICE ? books.goods.hour.price : null,
        billingState,
        inDraft: false,
        invoiceId: null,
        invoiceNumber:
          billingState === INVOICED && repaired
            ? numbered(own, "invoice", repaired.number)
            : null,
        canChange: false,
      }),
    ),
  };
}

/** Who wants to be away, and who already may. */
function timeOff({
  t,
  place,
  calendar: { day, daysUntil },
  company,
}: Business): AppSamples["timeOff"] {
  const { SUBMITTED, APPROVED } = TimeOffRequestStatus;
  const rows = [
    ["vogt", "holiday", 21, 4, SUBMITTED],
    ["hofer", "school", 5, 4, APPROVED],
    ["lang", "holiday", 21, 2, APPROVED],
  ] as const;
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
      const end = daysAfter(start, length);
      const off = publicHolidays(workplaceOf(place), start, end);
      return {
        id: id(1900 + index),
        employeeId: PEOPLE[person],
        employeeName: t(`names.${person}`),
        // An apprentice has to take the holiday while the school is closed.
        typeName: t(
          `timeOff.${type === "school" && isSchoolBreak(start, end) ? "holiday" : type}`,
        ),
        unit: TimeOffUnit.DAYS,
        startDate: start,
        endDate: end,
        amount: length + 1 - off.length,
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
    ["wallbox", "licht", 5, books.stock.wallbox],
    ["cable", "kabel", 2, books.stock.van],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    rows: rows.map(([key, vendor, days, counts], index) => {
      const [onHand, reserved, point] = counts;
      const order = books.refill[key];
      return {
        id: id(1950 + index),
        warehouseId: WAREHOUSES[key === "cable" ? "van" : "store"],
        warehouseName: t(key === "cable" ? "places.van" : "places.store"),
        productId: GOODS[key],
        productName: stockName({ t, books }, key),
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

/** Everything a company has in its books. */
export function samplesOf(own: Business): AppSamples {
  const account = bank(own);
  return settled(
    {
      invoices: invoices(own),
      bills: bills(own),
      bank: account,
      reports: reports(own),
      crm: crm(own),
      projects: projects(own),
      employees: employees(own),
      payroll: payroll(own),
      salesOrders: salesOrders(own),
      contacts: contacts(own),
      purchasing: purchasing(own),
      contracts: contracts(own),
      expenses: expenseReports(own),
      tax: tax(own),
      products: products(own),
      inventory: inventory(own),
      documents: documents(own),
      notifications: notifications(own),
      timesheets: timesheets(own),
      timeOff: timeOff(own),
      quotes: quotes(own),
      taxAdviser: taxAdviser(own, account),
      replenishment: replenishment(own),
      settings: settings(own),
    },
    own.locale,
  );
}

/** One page of a list as long as its window, and how many there are. */
function firstPage<T>(
  rows: readonly T[],
  size: number,
  total = rows.length,
): { rows: T[]; at: typeof paging } {
  return {
    rows: rows.slice(0, size),
    at: {
      currentPage: 1,
      pageSizeApplied: size,
      pageCount: Math.ceil(total / size),
    },
  };
}

/**
 * Lists so short that a window shows them whole. The line below counts the
 * pages of a list that is this short.
 */
export function firstRows(samples: AppSamples, size: number): AppSamples {
  const { timesheets: hours, timeOff: absences, quotes: offers } = samples;
  const invoicePage = firstPage(samples.invoices.invoices, size);
  const billPage = firstPage(
    samples.bills.bills,
    size,
    samples.bills.totalCount,
  );
  const linePage = firstPage(samples.bank.lines, size);
  const taskPage = firstPage(
    samples.projects.tasks,
    size,
    samples.projects.total,
  );
  const employeePage = firstPage(samples.employees.employees, size);
  const batchPage = firstPage(samples.payroll.batches, size);
  const orderPage = firstPage(samples.salesOrders.orders, size);
  const partnerPage = firstPage(samples.contacts.partners, size);
  const reportPage = firstPage(samples.expenses.reports, size);
  const attachmentPage = firstPage(samples.documents.attachments, size);
  const entryPage = firstPage(hours?.entries ?? [], size);
  const requestPage = firstPage(absences?.requests ?? [], size);
  const estimatePage = firstPage(offers?.estimates ?? [], size, offers?.total);
  return {
    ...samples,
    invoices: {
      ...samples.invoices,
      ...invoicePage.at,
      invoices: invoicePage.rows,
    },
    bills: { ...samples.bills, ...billPage.at, bills: billPage.rows },
    bank: { ...samples.bank, ...linePage.at, lines: linePage.rows },
    projects: { ...samples.projects, ...taskPage.at, tasks: taskPage.rows },
    employees: {
      ...samples.employees,
      ...employeePage.at,
      employees: employeePage.rows,
    },
    payroll: { ...samples.payroll, ...batchPage.at, batches: batchPage.rows },
    salesOrders: {
      ...samples.salesOrders,
      pageSizeApplied: size,
      orders: orderPage.rows,
    },
    contacts: {
      ...samples.contacts,
      ...partnerPage.at,
      partners: partnerPage.rows,
    },
    purchasing: {
      ...samples.purchasing,
      result: samples.purchasing.result.slice(0, size),
    },
    contracts: {
      ...samples.contracts,
      contracts: samples.contracts.contracts.slice(0, size),
    },
    expenses: {
      ...samples.expenses,
      ...reportPage.at,
      reports: reportPage.rows,
    },
    products: {
      ...samples.products,
      products: samples.products.products.slice(0, size),
    },
    inventory: {
      ...samples.inventory,
      stockLevels: samples.inventory.stockLevels.slice(0, size),
    },
    documents: {
      ...samples.documents,
      pageSizeApplied: size,
      attachments: attachmentPage.rows,
    },
    timesheets: hours && { ...hours, ...entryPage.at, entries: entryPage.rows },
    timeOff: absences && {
      ...absences,
      ...requestPage.at,
      requests: requestPage.rows,
    },
    quotes: offers && {
      ...offers,
      ...estimatePage.at,
      estimates: estimatePage.rows,
    },
  };
}

export function companySamples(
  field: Field,
  locale: CountryLanguage,
  /** For the tests: they look at other days of the year. */
  today?: Date,
): AppSamples {
  return samplesOf(business(field, locale, today));
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import type { WorkspaceAttentionResponseOutput } from "@/companies/attention/definition";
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
import { buildElsterXml } from "@/tax/vat-return/de-elster";
import { VatXmlValidation } from "@/tax/vat-return/enum";

import { daysAfter, type SampleCalendar, sampleCalendar } from "./calendar";
import type { SamplesT } from "./i18n";

/**
 * One invented electrician's business, the same on every screen of the site:
 * what it orders is in stock, what it sells is on an invoice.
 */
const company = { companyId: id(1), companyName: "Elektro Weidner" };
const selected = {
  selectedCompanyId: company.companyId,
  selectedCompanyName: company.companyName,
};
const currency = "EUR";
/** Days a customer has to pay. */
const PAYMENT_TERM = 14;
const paging = { currentPage: 1, pageSizeApplied: 20, pageCount: 1 };

const HUBER = "Pension Huber";
const LINDNER = "Autohaus Lindner";
const SOMMER = "Bäckerei Sommer";
const VOGEL = "Praxis Dr. Vogel";
const BERGER = "Monika Berger";
const KABEL = "Kabel Nord";
const LICHT = "Licht & Leitung";
const KRAEMER = "Werkzeug Krämer";

/** The article number of the cable the stories are about. */
const CABLE = "NYM-J 3x1,5";

const PEOPLE = {
  lang: [id(81), "Petra Lang"],
  weber: [id(82), "Jonas Weber"],
  aydin: [id(83), "Mehmet Aydin"],
  vogt: [id(84), "Lena Vogt"],
  hofer: [id(85), "Tim Hofer"],
} as const;

function id(n: number): string {
  return `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

function noon(date: string): Date {
  return new Date(`${date}T12:00:00Z`);
}

function sum(amounts: readonly number[]): string {
  return amounts.reduce((total, amount) => total + amount, 0).toFixed(2);
}

function countBy(values: readonly string[]): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const value of values) {
    counts[value] = (counts[value] ?? 0) + 1;
  }
  return counts;
}

function invoices(
  calendar: SampleCalendar,
  count?: number,
): AppSamples["invoices"] {
  const { OPEN, PAID } = InvoiceStatus;
  const rows = (
    [
      [1048, LINDNER, 4860, 0, OPEN, -2],
      [1047, HUBER, 2380, 1000, OPEN, -6],
      [1046, VOGEL, 615, 0, OPEN, -24],
      [1045, SOMMER, 1290, 1290, PAID, -27],
      [1044, BERGER, 1740, 1740, PAID, -31],
      [1043, LINDNER, 380, 380, PAID, -38],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    selectedCompanyCurrency: currency,
    hasFilters: false,
    canCreateInvoice: false,
    total: rows.length,
    invoices: rows.map(
      ([number, customerName, amount, paid, status, offset]) => {
        const from = calendar.day(offset);
        const due = daysAfter(from, PAYMENT_TERM);
        return {
          ...company,
          id: id(number),
          invoiceNumber: `RE-${number}`,
          invoiceSequenceNumber: number,
          customerId: null,
          customerName,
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
      },
    ),
  };
}

function bills(calendar: SampleCalendar, count?: number): AppSamples["bills"] {
  const { APPROVED, PAID } = BillStatus;
  const rows = (
    [
      ["KN-5521", KABEL, 1184, 1184, APPROVED, -4, 7],
      ["LL-0318", LICHT, 742, 742, APPROVED, -6, 14],
      ["WK-2290", KRAEMER, 219, 219, APPROVED, -7, 21],
      ["KN-5480", KABEL, 960, 0, PAID, -26, 14],
      ["LL-0297", LICHT, 388, 0, PAID, -33, 14],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    ...selected,
    hasFilters: false,
    totalCount: rows.length,
    bills: rows.map(
      (
        [billNumber, supplierName, total, open, status, offset, term],
        index,
      ) => {
        const from = calendar.day(offset);
        return {
          ...company,
          id: id(2100 + index),
          supplierName,
          billNumber,
          billDate: noon(from),
          dueDate: noon(daysAfter(from, term)),
          currency,
          billTotal: total,
          openAmount: open,
          status,
          isOverdue: false,
          createdAt: noon(from),
        };
      },
    ),
  };
}

function bank(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["bank"] {
  const accountName = t("account");
  const accountId = id(31);
  const rows = (
    [
      [-1, 1000, HUBER, "RE-1047", true],
      [-3, -96.4, t("fuel"), t("fuelNote"), false],
      [-12, -960, KABEL, "KN-5480", true],
      [-13, 1290, SOMMER, "RE-1045", true],
      [-15, 1740, BERGER, "RE-1044", true],
      [-19, -388, LICHT, "LL-0297", true],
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

const REVENUE = [18_400, 6250, 1980] as const;
/** Material first: it alone comes off the gross profit. */
const COST_ACCOUNTS = ["3400", "4100", "4530", "4930"] as const;
const COSTS = [7120, 9300, 640, 410] as const;

/** The month before this one, as a span of days. */
function lastMonth({ monthEnd }: SampleCalendar): { from: string; to: string } {
  return { from: daysAfter(monthEnd(-2), 1), to: monthEnd(-1) };
}

function reports(t: SamplesT, calendar: SampleCalendar): AppSamples["reports"] {
  const { from, to } = lastMonth(calendar);
  const revenue = (["jobs", "service", "parts"] as const).map((key, index) => ({
    accountId: id(4100 + index),
    code: String(8400 + index),
    name: t(`revenue.${key}`),
    amount: REVENUE[index] ?? 0,
  }));
  const expenses = (["material", "wages", "vans", "office"] as const).map(
    (key, index) => ({
      accountId: id(4200 + index),
      code: COST_ACCOUNTS[index] ?? "",
      name: t(`costs.${key}`),
      amount: COSTS[index] ?? 0,
    }),
  );
  const totalRevenue = Number(sum(REVENUE));
  const totalExpenses = Number(sum(COSTS));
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
    grossProfit: totalRevenue - COSTS[0],
    operatingProfit: profit,
    netProfit: profit,
  };
}

/** What goes to the tax adviser each month, with two earlier months below. */
function taxAdviser(calendar: SampleCalendar): AppSamples["taxAdviser"] {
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

function crm(t: SamplesT, { day }: SampleCalendar): AppSamples["crm"] {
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
    ["first", "Hofladen Maier", 0, 3200, 32, 2],
    ["second", VOGEL, 1, 7400, 25, 1],
    ["third", LINDNER, 2, 12_600, 18, 3],
    ["fourth", HUBER, 2, 4100, 15, 4],
  ] as const;
  const opportunities = rows.flatMap(
    ([key, customer, stageIndex, expectedRevenue, close, next], index) => {
      const stage = stages[stageIndex];
      return stage
        ? [
            {
              id: id(5200 + index),
              title: t(`requests.${key}`),
              customer,
              partnerId: null,
              stageId: stage.id,
              stageName: stage.name,
              status: OpportunityStatus.OPEN,
              expectedRevenue,
              weightedRevenue: (expectedRevenue * stage.probability) / 100,
              currency,
              probability: stage.probability,
              expectedCloseDate: day(close),
              ownerUserId: PEOPLE.lang[0],
              ownerName: PEOPLE.lang[1],
              nextActivityDate: day(next),
              nextActivityOverdue: false,
              estimateId: null,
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

function projects(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["projects"] {
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  const rows = (
    [
      ["wallbox", BERGER, "weber", 2, 2, 6, IN_PROGRESS, HIGH],
      ["hall", LINDNER, "aydin", 4, 14, 32, IN_PROGRESS, HIGH],
      ["cabinet", HUBER, "vogt", 4, 0, 8, TODO, NORMAL],
      ["order", LINDNER, "lang", 5, 0, 1, TODO, NORMAL],
      ["check", SOMMER, "weber", 8, 0, 4, TODO, NORMAL],
      ["lights", VOGEL, "vogt", 11, 0, 12, TODO, NORMAL],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    statusCounts: countBy(rows.map((row) => row[6])),
    tasks: rows.map(
      (
        [key, projectName, person, due, logged, planned, status, priority],
        index,
      ) => ({
        id: id(7200 + index),
        title: t(`tasks.${key}`),
        projectId: id(7100 + index),
        projectName,
        parentId: null,
        tags: [],
        tagLine: "",
        newFromPeople: false,
        completedAt: null,
        status,
        priority,
        assigneeEmployeeId: PEOPLE[person][0],
        assigneeName: PEOPLE[person][1],
        lastActivityAt: `${day(-1)}T15:10:00.000Z`,
        deadline: day(due),
        dueDate: day(due),
        plannedHours: planned,
        loggedHours: logged,
      }),
    ),
  };
}

function employees(
  t: SamplesT,
  { yearsAgo }: SampleCalendar,
  count?: number,
): AppSamples["employees"] {
  const { FULL_TIME, PART_TIME } = EmploymentType;
  const rows = (
    [
      ["lang", "office", "office", PART_TIME, 8, "04-01"],
      ["weber", "electrician", "site", FULL_TIME, 11, "09-01"],
      ["aydin", "foreman", "site", FULL_TIME, 15, "03-01"],
      ["vogt", "electrician", "site", FULL_TIME, 6, "08-01"],
      ["hofer", "apprentice", "site", FULL_TIME, 2, "09-01"],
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
        id: PEOPLE[person][0],
        name: PEOPLE[person][1],
        managerId:
          department === "site" && person !== "aydin" ? PEOPLE.aydin[0] : null,
        managerName:
          department === "site" && person !== "aydin" ? PEOPLE.aydin[1] : null,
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
  { day, monthEnd }: SampleCalendar,
  count?: number,
): AppSamples["payroll"] {
  const rows = (
    [
      [-1, 15_820, 10_940, true],
      [-2, 15_820, 10_940, false],
      [-3, 15_460, 10_710, false],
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
        employeeCount: 5,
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
function quotes({ day }: SampleCalendar, count?: number): AppSamples["quotes"] {
  const { SENT, ACCEPTED } = EstimateStatus;
  const rows = (
    [
      [331, VOGEL, 7400, SENT, -4, 10, 6],
      [330, HUBER, 4100, SENT, -9, 5, 4],
      [329, LINDNER, 12_600, ACCEPTED, -12, 18, 9],
      [328, BERGER, 1890, ACCEPTED, -15, 15, 3],
    ] as const
  ).slice(0, count);
  return {
    hasFilters: false,
    ...paging,
    ...selected,
    total: rows.length,
    estimates: rows.map(
      ([number, customerName, total, status, from, until, lineCount]) => ({
        ...company,
        id: id(2000 + number),
        estimateNumber: `AN-${number}`,
        status,
        customerId: null,
        customerName,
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
  { day }: SampleCalendar,
  count?: number,
): AppSamples["salesOrders"] {
  const { CONFIRMED, DELIVERED } = SalesOrderStatus;
  const { TO_INVOICE, INVOICED } = SalesInvoiceStatus;
  const rows = (
    [
      [218, LINDNER, 12_600, CONFIRMED, TO_INVOICE, -3, 18],
      [217, BERGER, 1890, CONFIRMED, TO_INVOICE, -6, 2],
      [216, LINDNER, 4860, DELIVERED, INVOICED, -28, -3],
      [215, HUBER, 2380, DELIVERED, INVOICED, -32, -7],
      [214, SOMMER, 1290, DELIVERED, INVOICED, -40, -28],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: rows.length,
    currentPage: 1,
    pageSizeApplied: 50,
    orders: rows.map(
      ([number, partnerName, total, status, invoiceStatus, from, until]) => ({
        id: id(number),
        orderNumber: `AB-${number}`,
        partnerId: id(1100 + number),
        partnerName,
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
  { day }: SampleCalendar,
  count?: number,
): AppSamples["contacts"] {
  const rows = (
    [
      [LINDNER, "K-1012", "werkstatt@lindner.example", "Landshut", true],
      [SOMMER, "K-1009", "hallo@sommer.example", "Freising", true],
      [KABEL, "L-2001", "bestellung@kabelnord.example", "Hamburg", false],
      [LICHT, "L-2004", "service@lichtleitung.example", "Nürnberg", false],
      [BERGER, "K-1015", "m.berger@mail.example", "Erding", true],
      [HUBER, "K-1003", "buero@huber.example", "Moosburg", true],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    roleCounts: {
      customer: rows.filter((row) => row[4]).length,
      user: 0,
      vendor: rows.filter((row) => !row[4]).length,
      all: rows.length,
    },
    selectedCompanyId: company.companyId,
    canCreate: false,
    customFields: [],
    partners: rows.map(([name, code, email, city, isCustomer], index) => ({
      companyId: company.companyId,
      userId: null,
      subscription: null,
      parentId: null,
      parentName: null,
      kind: name === BERGER ? PartnerKind.PERSON : PartnerKind.COMPANY,
      addressType: PartnerAddressType.CONTACT,
      phone: null,
      vatNumber: null,
      isActive: true,
      tags: [],
      custom: {},
      id: id(1110 + index),
      partnerId: id(1110 + index),
      name,
      role: isCustomer ? PartnerRoleFilter.CUSTOMER : PartnerRoleFilter.VENDOR,
      code,
      email,
      city,
      country: "DE",
      isCustomer,
      isVendor: !isCustomer,
      customerPaymentTermsDays: isCustomer ? PAYMENT_TERM : null,
      createdAt: noon(day(-330)),
    })),
  };
}

function purchasing(
  { day }: SampleCalendar,
  count?: number,
): AppSamples["purchasing"] {
  const { SENT, BILLED } = PurchaseOrderStatus;
  const rows = (
    [
      [64, KABEL, 1420, SENT, -1, 3],
      [63, LICHT, 2860, SENT, -4, 7],
      [62, KRAEMER, 219, BILLED, -10, -7],
      [61, KABEL, 1184, BILLED, -14, -4],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    totals: [{ currency, amount: sum(rows.map((row) => row[2])) }],
    statusCounts: countBy(rows.map((row) => row[3])),
    result: rows.map(([number, vendorName, total, status, from, expected]) => ({
      id: id(1200 + number),
      poNumber: `B-${String(number).padStart(4, "0")}`,
      vendorId: id(113),
      vendorName,
      status,
      currency,
      total,
      expectedDeliveryDate: noon(day(expected)),
      createdAt: noon(day(from)),
    })),
  };
}

/** The contract the AI is asked about. */
export const PHONE_CONTRACT_ID = id(1013);

/** Months until the vans and the phone have to be cancelled, and until the check ends. */
const NOTICE_IN_MONTHS = 1;
const CHECK_ENDS_IN_MONTHS = 5;

function contracts(
  t: SamplesT,
  { monthEnd, yearsAgo, daysUntil }: SampleCalendar,
  count?: number,
): AppSamples["contracts"] {
  const { CUSTOMER, VENDOR } = ContractKind;
  const rows = (
    [
      ["care", CUSTOMER, LINDNER, 240, 11, 8],
      ["check", CUSTOMER, SOMMER, 85, CHECK_ENDS_IN_MONTHS, 2],
      ["van", VENDOR, t("leasing"), 389, 7, NOTICE_IN_MONTHS],
      ["phone", VENDOR, "Netz Süd", 64, 4, NOTICE_IN_MONTHS],
    ] as const
  ).slice(0, count);
  return {
    selectedCompanyId: company.companyId,
    canManage: false,
    active: rows.length,
    actNow: 0,
    kindCounts: {
      customer: rows.filter(([, kind]) => kind === CUSTOMER).length,
      vendor: rows.filter(([, kind]) => kind === VENDOR).length,
    },
    contracts: rows.map(
      ([key, kind, partnerName, monthly, end, notice], index) => ({
        id: id(1010 + index),
        contractNumber: `V-${String(31 - index)}`,
        title: t(`contracts.${key}`),
        kind,
        status: ContractStatus.ACTIVE,
        partnerId: id(1020 + index),
        partnerName,
        projectId: null,
        projectName: null,
        startDate: yearsAgo(1, "01-01"),
        endDate: monthEnd(end),
        noticeDeadline: monthEnd(notice),
        expiry: ExpiryState.RUNNING,
        daysToNotice: daysUntil(monthEnd(notice)),
        autoRenew: true,
        currency,
        monthlyAmount: monthly.toFixed(2),
        totalValue: (monthly * 12).toFixed(2),
        version: 1,
      }),
    ),
  };
}

function expenseReports(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["expenses"] {
  const { SUBMITTED, PAID } = ExpenseReportStatus;
  const rows = (
    [
      ["diesel", "weber", 96.4, SUBMITTED, -3],
      ["drill", "aydin", 148.9, SUBMITTED, -5],
      ["course", "vogt", 212, PAID, -33],
      ["parking", "hofer", 14.5, PAID, -39],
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
    reports: rows.map(([key, person, total, status, date], index) => ({
      currency,
      canDecide: false,
      canPost: false,
      canReimburse: false,
      id: id(1300 + index),
      reportNumber: `A-${String(44 - index)}`,
      employeeId: PEOPLE[person][0],
      employeeName: PEOPLE[person][1],
      title: t(`expenses.${key}`),
      firstExpenseDate: day(date),
      total,
      reimbursableTotal: total,
      status,
    })),
  };
}

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** VAT on the revenue and the material of the profit and loss sample. */
/** The number the tax offices publish for trials. */
const SAMPLE_TAX_NUMBER = "9198011310010";

function tax(calendar: SampleCalendar): AppSamples["tax"] {
  const { from, to } = lastMonth(calendar);
  const rate = 19;
  const sales = Number(sum(REVENUE));
  const purchases = COSTS[0] + COSTS[2] + COSTS[3];
  const outputVat = cents((sales * rate) / 100);
  const inputVat = cents((purchases * rate) / 100);
  const netDue = cents(outputVat - inputVat);
  return {
    returnCompanyId: company.companyId,
    returnCompanyName: company.companyName,
    country: "DE",
    currency,
    filingFormat: "DE_USTVA",
    smallBusinessExempt: false,
    returnPeriod: to.slice(0, 7),
    periodFrom: from,
    periodTo: to,
    lines: [
      {
        line: "Kz 81",
        key: "deKz81",
        rate,
        base: sales,
        amount: outputVat,
      },
      { line: "Kz 66", key: "deKz66", amount: inputVat },
      { line: "Kz 83", key: "deKz83", amount: netDue, isTotal: true },
    ],
    sections: [],
    warnings: [],
    headline: { outputVat, inputVat, netDue },
    reconciliation: {
      profileAvailable: true,
      checked: 11,
      affected: 0,
      findings: [],
      totals: [],
    },
    kvXml: buildElsterXml({
      sender: {
        name: company.companyName,
        street: null,
        postalCode: null,
        city: null,
        phone: null,
        email: null,
      },
      taxNumber: SAMPLE_TAX_NUMBER,
      year: Number(to.slice(0, 4)),
      period: to.slice(5, 7),
      fields: {
        81: { value: sales, cents: false },
        66: { value: inputVat, cents: true },
        83: { value: netDue, cents: true },
      },
    }),
    kvFileName: `UStVA-${to.slice(0, 7)}.xml`,
    xmlValidation: VatXmlValidation.PORTAL_UPLOAD,
    exportCsv: "",
    exportCsvFileName: "",
  };
}

function products(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["products"] {
  const { PHYSICAL, SERVICE } = ProductType;
  const rows = (
    [
      ["wallbox", PHYSICAL, "WB-11", 890, "piece"],
      ["cable", PHYSICAL, CABLE, 1.2, "metre"],
      ["socket", PHYSICAL, "SD-W1", 6.9, "piece"],
      ["lamp", PHYSICAL, "LED-120", 54, "piece"],
      ["hour", SERVICE, "STD-M", 68, "hour"],
      ["visit", SERVICE, "ANF-20", 35, "piece"],
    ] as const
  ).slice(0, count);
  return {
    total: rows.length,
    products: rows.map(([key, type, sku, basePrice, unit], index) => ({
      currency,
      isActive: true,
      isSubscription: false,
      billingInterval: null,
      categoryId: null,
      createdAt: noon(day(-330)),
      custom: {},
      id: id(1410 + index),
      name: t(`products.${key}`),
      type,
      sku,
      basePrice,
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

function inventory(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["inventory"] {
  const rows = [
    ["cable", CABLE, "store", 140, 120, 500, 200, 0.64],
    ["socket", "SD-W1", "store", 86, 24, 0, 40, 3.1],
    ["cable", CABLE, "van", 60, 12, 0, 50, 0.64],
    ["lamp", "LED-120", "store", 12, 8, 40, 3, 31],
    ["wallbox", "WB-11", "store", 2, 1, 0, 2, 610],
  ] as const;
  const stockLevels = rows
    .slice(0, count)
    .map(
      ([key, sku, place, onHand, reserved, ordered, reorder, cost], index) => {
        const quantityAvailable = onHand - reserved;
        const isLowStock = quantityAvailable < reorder;
        return {
          warehouseId: id(place === "store" ? 151 : 152),
          warehouseName: t(`places.${place}`),
          companyId: company.companyId,
          currency,
          updatedAt: noon(day(-1)),
          id: id(1520 + index),
          productId: id(1410 + index),
          productName: stockName(t, key),
          sku,
          quantityOnHand: onHand,
          quantityReserved: reserved,
          quantityOnOrder: ordered,
          quantityAvailable,
          reorderPoint: reorder,
          unitCost: cost,
          stockValue: onHand * cost,
          isLowStock,
          stockStatus: isLowStock ? StockStatus.LOW : StockStatus.IN_STOCK,
        };
      },
    );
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
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["documents"] {
  const { SALES_ORDER, BILL } = AttachmentRecordType;
  const rows = (
    [
      ["AB-218.pdf", SALES_ORDER, "AB-218", "signed", "lang", 182_400, -3],
      ["KN-5521.pdf", BILL, "KN-5521", "delivery", "aydin", 96_800, -4],
      ["AB-217.pdf", SALES_ORDER, "AB-217", "signed", "lang", 174_200, -6],
      ["LL-0318.pdf", BILL, "LL-0318", "delivery", "vogt", 88_100, -6],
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
        [filename, recordType, recordLabel, note, person, length, date],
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
        recordId: id(1620 + index),
        recordLabel,
        note: t(`documents.${note}`),
        uploadedBy: PEOPLE[person][1],
        createdAt: noon(day(date)),
      }),
    ),
  };
}

function notifications(
  t: SamplesT,
  { day, monthEnd }: SampleCalendar,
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

function settings({ day }: SampleCalendar): AppSamples["settings"] {
  return {
    id: company.companyId,
    name: company.companyName,
    type: CompanyType.B2B,
    vatNumber: null,
    taxId: null,
    country: "DE",
    currency,
    email: "post@weidner.example",
    phone: null,
    website: "https://weidner.example",
    logoUrl: null,
    isActive: true,
    createdAt: noon(day(-350)),
    updatedAt: noon(day(-70)),
  };
}

/** What was worked lately, by whom and where. The hall is not billed yet. */
function timesheets(
  t: SamplesT,
  { day }: SampleCalendar,
  count?: number,
): AppSamples["timesheets"] {
  const { TO_INVOICE, INVOICED } = TimesheetBillingState;
  const rows = (
    [
      ["hall", LINDNER, "aydin", 7.5, -1, TO_INVOICE],
      ["hall", LINDNER, "hofer", 7.5, -1, TO_INVOICE],
      ["wallbox", BERGER, "weber", 2, -1, TO_INVOICE],
      ["lights", VOGEL, "vogt", 5, -24, INVOICED],
    ] as const
  ).slice(0, count);
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    totalHours: rows.reduce((total, row) => total + row[3], 0),
    periodStart: null,
    periodEnd: null,
    billingProjectId: null,
    entries: rows.map(
      ([task, projectName, person, hours, date, billingState], index) => ({
        id: id(7300 + index),
        entryDate: day(date),
        employeeId: PEOPLE[person][0],
        employeeName: PEOPLE[person][1],
        projectId: id(7100 + index),
        projectName,
        taskId: null,
        taskTitle: null,
        description: t(`tasks.${task}`),
        hours,
        billable: true,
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
  t: SamplesT,
  { day, daysUntil }: SampleCalendar,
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
        employeeId: PEOPLE[person][0],
        employeeName: PEOPLE[person][1],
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
function replenishment(
  t: SamplesT,
  calendar: SampleCalendar,
): AppSamples["replenishment"] {
  const rows = [
    ["wallbox", "WB-11", 2, 1, 2, 5, LICHT, 610, 5],
    ["cable", CABLE, 60, 12, 50, 100, KABEL, 0.64, 2],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    rows: rows.map(
      (
        [key, sku, onHand, reserved, point, order, vendorName, price, days],
        index,
      ) => ({
        id: id(1950 + index),
        warehouseId: id(key === "cable" ? 152 : 151),
        warehouseName: t(key === "cable" ? "places.van" : "places.store"),
        productId: id(1410 + index),
        productName: stockName(t, key),
        sku,
        onHand,
        reserved,
        onOrder: 0,
        projected: onHand - reserved,
        reorderPoint: point,
        reorderQuantity: order,
        suggestedQuantity: order,
        vendorId: id(113),
        vendorName,
        vendorPriceId: id(1960 + index),
        unitPrice: price,
        currency,
        leadTimeDays: days,
        expectedDate: calendar.day(days),
        noVendor: false,
      }),
    ),
  };
}

/** How many jobs the first screen of the site shows. */
const JOBS_NEXT = 3;

/** One morning in the same business: money, jobs of the day, what runs out. */
export function morningSamples(
  t: SamplesT,
  today?: Date,
): Pick<AppSamples, "projects"> & {
  attention: WorkspaceAttentionResponseOutput;
} {
  const calendar = sampleCalendar(today);
  const late = invoices(calendar).invoices.filter(({ isOverdue }) => isOverdue);
  const toPay = bills(calendar).bills.filter(
    ({ status }) => status === BillStatus.APPROVED,
  );
  const work = projects(t, calendar);
  const tasks = work.tasks.slice(0, JOBS_NEXT);
  return {
    attention: {
      ...selected,
      items: [
        {
          key: "overdueInvoices",
          count: late.length,
          amount: late.reduce((total, { amountDue }) => total + amountDue, 0),
          currency,
          alias: "payment-invoice-list",
        },
        {
          key: "billsToPay",
          count: toPay.length,
          amount: toPay.reduce(
            (total, { openAmount }) => total + (openAmount ?? 0),
            0,
          ),
          currency,
          alias: "payment-bill-list",
        },
        { key: "bankLinesToBook", count: 1, alias: "bank-statement-lines" },
      ],
    },
    projects: {
      ...work,
      tasks,
      total: tasks.length,
      statusCounts: countBy(tasks.map(({ status }) => status)),
    },
  };
}

/** `today` is for the tests: they look at other days of the year. */
export function appSamples(
  t: SamplesT,
  locale: CountryLanguage,
  today?: Date,
  /** Shows shorter lists, where the place is short. */
  rows?: number,
): AppSamples {
  const calendar = sampleCalendar(today);
  return {
    invoices: invoices(calendar, rows),
    bills: bills(calendar, rows),
    bank: bank(t, calendar, rows),
    reports: reports(t, calendar),
    crm: crm(t, calendar),
    projects: projects(t, calendar, rows),
    employees: employees(t, calendar, rows),
    payroll: payroll(calendar, rows),
    salesOrders: salesOrders(calendar, rows),
    contacts: contacts(calendar, rows),
    purchasing: purchasing(calendar, rows),
    contracts: contracts(t, calendar, rows),
    expenses: expenseReports(t, calendar, rows),
    tax: tax(calendar),
    products: products(t, calendar, rows),
    inventory: inventory(t, calendar, rows),
    documents: documents(t, calendar, rows),
    notifications: notifications(t, calendar, locale),
    timesheets: timesheets(t, calendar, rows),
    timeOff: timeOff(t, calendar, rows),
    quotes: quotes(calendar, rows),
    taxAdviser: taxAdviser(calendar),
    replenishment: replenishment(t, calendar),
    settings: settings(calendar),
  };
}

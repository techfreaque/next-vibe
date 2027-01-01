import { Languages } from "next-vibe/core/i18n/core/config";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { CompanyType } from "@/companies/enum";
import { ContactPriority, ContactStatus } from "@/contact/enum";
import { TicketAuthorType, TicketCategory } from "@/contact/tickets/enum";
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
import { EmploymentType } from "@/hr/enum";
import { StockStatus } from "@/inventory/enum";
import { NotificationType } from "@/notifications/enum";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import { PosOrderStatus } from "@/pos/enum";
import { ProductType } from "@/products/enum";
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import { SalesInvoiceStatus, SalesOrderStatus } from "@/sales/enum";
import { VatXmlValidation } from "@/tax/vat-return/enum";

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
const paging = { currentPage: 1, pageSizeApplied: 20, pageCount: 1 };

const HUBER = "Pension Huber";
const LINDNER = "Autohaus Lindner";
const SOMMER = "Bäckerei Sommer";
const VOGEL = "Praxis Dr. Vogel";
const BERGER = "Monika Berger";
const KABEL = "Kabel Nord";
const LICHT = "Licht & Leitung";
const KRAEMER = "Werkzeug Krämer";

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

function day(date: string): Date {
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

function invoices(): AppSamples["invoices"] {
  const { OPEN, PAID } = InvoiceStatus;
  const rows = [
    [1048, LINDNER, 4860, 0, OPEN, "2027-01-08", "2027-01-22", false],
    [1047, HUBER, 2380, 1000, OPEN, "2027-01-06", "2027-01-20", false],
    [1046, VOGEL, 615, 0, OPEN, "2026-12-18", "2027-01-04", true],
    [1045, SOMMER, 1290, 1290, PAID, "2026-12-15", "2026-12-29", false],
    [1044, BERGER, 1740, 1740, PAID, "2026-12-11", "2026-12-28", false],
    [1043, LINDNER, 380, 380, PAID, "2026-12-04", "2026-12-18", false],
  ] as const;
  return {
    ...paging,
    ...selected,
    selectedCompanyCurrency: currency,
    hasFilters: false,
    canCreateInvoice: false,
    total: rows.length,
    invoices: rows.map(
      ([number, customerName, amount, paid, status, from, due, late]) => ({
        ...company,
        id: id(number),
        invoiceNumber: `RE-${number}`,
        invoiceSequenceNumber: number,
        customerId: null,
        customerName,
        currency,
        status,
        amount: amount.toFixed(2),
        invoiceDate: day(from),
        dueDate: day(due),
        notes: null,
        lineCount: 2,
        amountPaid: paid,
        amountDue: amount - paid,
        isOverdue: late,
        createdAt: day(from),
        updatedAt: day(from),
      }),
    ),
  };
}

function bills(): AppSamples["bills"] {
  const { APPROVED, PAID } = BillStatus;
  const rows = [
    ["KN-5521", KABEL, 1184, 1184, APPROVED, "2027-01-07", "2027-01-14"],
    ["LL-0318", LICHT, 742, 742, APPROVED, "2027-01-05", "2027-01-19"],
    ["WK-2290", KRAEMER, 219, 219, APPROVED, "2027-01-04", "2027-01-25"],
    ["KN-5480", KABEL, 960, 0, PAID, "2026-12-16", "2026-12-30"],
    ["LL-0297", LICHT, 388, 0, PAID, "2026-12-09", "2026-12-23"],
  ] as const;
  return {
    ...paging,
    ...selected,
    hasFilters: false,
    totalCount: rows.length,
    bills: rows.map(
      ([billNumber, supplierName, total, open, status, from, due], index) => ({
        ...company,
        id: id(2100 + index),
        supplierName,
        billNumber,
        billDate: day(from),
        dueDate: day(due),
        currency,
        billTotal: total,
        openAmount: open,
        status,
        isOverdue: false,
        createdAt: day(from),
      }),
    ),
  };
}

function bank(t: SamplesT): AppSamples["bank"] {
  const accountName = t("account");
  const accountId = id(31);
  const rows = [
    ["2027-01-11", 1000, HUBER, "RE-1047", true],
    ["2027-01-08", -96.4, t("fuel"), t("fuelNote"), false],
    ["2026-12-30", -960, KABEL, "KN-5480", true],
    ["2026-12-29", 1290, SOMMER, "RE-1045", true],
    ["2026-12-28", 1740, BERGER, "RE-1044", true],
    ["2026-12-23", -388, LICHT, "LL-0297", true],
  ] as const;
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
      ([bookedDate, amount, counterparty, description, isMatched], index) => ({
        accountId,
        id: id(3100 + index),
        transactionId: `sample-${index}`,
        bookedDate,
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
const COSTS = [7120, 9300, 640, 410] as const;

function reports(t: SamplesT): AppSamples["reports"] {
  const revenue = (["jobs", "service", "shop"] as const).map((key, index) => ({
    accountId: id(4100 + index),
    code: String(8400 + index * 10),
    name: t(`revenue.${key}`),
    amount: REVENUE[index] ?? 0,
  }));
  const expenses = (["material", "wages", "vans", "office"] as const).map(
    (key, index) => ({
      accountId: id(4200 + index),
      code: String(3400 + index * 300),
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
    fromResponse: day("2026-12-01"),
    toResponse: day("2026-12-31"),
    revenue,
    expenses,
    totalRevenue,
    totalExpenses,
    grossProfit: profit,
    operatingProfit: profit,
    netProfit: profit,
  };
}

function crm(t: SamplesT): AppSamples["crm"] {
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
    ["first", "Hofladen Maier", 0, 3200, "2027-02-12", "2027-01-13"],
    ["second", VOGEL, 1, 7400, "2027-02-05", "2027-01-12"],
    ["third", LINDNER, 2, 12_600, "2027-01-29", "2027-01-14"],
    ["fourth", HUBER, 2, 4100, "2027-01-26", "2027-01-15"],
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
              expectedCloseDate: close,
              ownerUserId: PEOPLE.lang[0],
              ownerName: PEOPLE.lang[1],
              nextActivityDate: next,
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

function pos(t: SamplesT): AppSamples["pos"] {
  const totals = [48.9, 129, 16.5, 74.8, 239, 9.9];
  return {
    count: totals.length,
    selectedCompanyId: company.companyId,
    totals: [{ currency, amount: sum(totals) }],
    orders: totals.map((total, index) => ({
      id: id(6100 + index),
      orderNumber: `K-${String(286 - index)}`,
      total,
      terminalName: t("till"),
      sessionId: id(63),
      status: PosOrderStatus.COMPLETED,
      currency,
      completedAt: new Date(Date.UTC(2027, 0, 11, 15 - index, 20 + index * 6)),
      createdAt: new Date(Date.UTC(2027, 0, 11, 15 - index, 18 + index * 6)),
    })),
  };
}

function projects(t: SamplesT): AppSamples["projects"] {
  const { IN_PROGRESS, TODO } = ProjectTaskStatus;
  const { HIGH, NORMAL } = TaskPriority;
  const rows = [
    ["wallbox", BERGER, "weber", "2027-01-13", 2, 6, IN_PROGRESS, HIGH],
    ["hall", LINDNER, "aydin", "2027-01-15", 14, 32, IN_PROGRESS, HIGH],
    ["cabinet", HUBER, "vogt", "2027-01-15", 0, 8, TODO, NORMAL],
    ["order", LINDNER, "lang", "2027-01-16", 0, 1, TODO, NORMAL],
    ["check", SOMMER, "hofer", "2027-01-19", 0, 4, TODO, NORMAL],
    ["lights", VOGEL, "weber", "2027-01-22", 0, 12, TODO, NORMAL],
  ] as const;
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
        lastActivityAt: "2027-01-11T15:10:00.000Z",
        deadline: due,
        dueDate: due,
        plannedHours: planned,
        loggedHours: logged,
      }),
    ),
  };
}

function employees(t: SamplesT): AppSamples["employees"] {
  const { FULL_TIME, PART_TIME } = EmploymentType;
  const rows = [
    ["lang", "office", "office", PART_TIME, "2019-04-01"],
    ["weber", "electrician", "site", FULL_TIME, "2016-09-01"],
    ["aydin", "foreman", "site", FULL_TIME, "2012-03-01"],
    ["vogt", "electrician", "site", FULL_TIME, "2021-08-01"],
    ["hofer", "apprentice", "site", FULL_TIME, "2025-09-01"],
  ] as const;
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    employees: rows.map(
      ([person, job, department, employmentType, startDate], index) => ({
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
        startDate,
        workEmail: null,
        hasLogin: job !== "apprentice",
      }),
    ),
  };
}

function payroll(): AppSamples["payroll"] {
  const rows = [
    ["2026-12", "2026-12-30", 15_820, 10_940, 10_940],
    ["2026-11", "2026-11-30", 15_820, 10_940, 0],
    ["2026-10", "2026-10-30", 15_460, 10_710, 0],
  ] as const;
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
    batches: rows.map(([payrollPeriod, payDate, gross, net, open], index) => ({
      id: id(1030 + index),
      batchNumber: `LA-${payrollPeriod}`,
      payrollPeriod,
      payDate,
      sourceFileName: null,
      currency,
      employeeCount: 5,
      totalGross: gross.toFixed(2),
      totalNetPayable: net.toFixed(2),
      totalOpen: open.toFixed(2),
      isBalanced: true,
      status: "RECONCILED",
    })),
  };
}

function salesOrders(): AppSamples["salesOrders"] {
  const { CONFIRMED, DELIVERED } = SalesOrderStatus;
  const { TO_INVOICE, INVOICED } = SalesInvoiceStatus;
  const rows = [
    [218, LINDNER, 12_600, CONFIRMED, TO_INVOICE, "2027-01-08", "2027-01-29"],
    [217, BERGER, 1890, CONFIRMED, TO_INVOICE, "2027-01-05", "2027-01-13"],
    [216, LINDNER, 4860, DELIVERED, INVOICED, "2026-12-14", "2027-01-08"],
    [215, HUBER, 2380, DELIVERED, INVOICED, "2026-12-10", "2027-01-05"],
    [214, SOMMER, 1290, DELIVERED, INVOICED, "2026-12-02", "2026-12-14"],
  ] as const;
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
        orderDate: day(from),
        commitmentDate: day(until),
        total,
        currency,
        status,
        invoiceStatus,
      }),
    ),
  };
}

function contacts(): AppSamples["contacts"] {
  const rows = [
    [LINDNER, "K-1012", "werkstatt@lindner.example", "Landshut", true],
    [SOMMER, "K-1009", "hallo@sommer.example", "Freising", true],
    [KABEL, "L-2001", "bestellung@kabelnord.example", "Hamburg", false],
    [LICHT, "L-2004", "service@lichtleitung.example", "Nürnberg", false],
    [BERGER, "K-1015", "m.berger@mail.example", "Erding", true],
    [HUBER, "K-1003", "buero@huber.example", "Moosburg", true],
  ] as const;
  return {
    ...paging,
    pageSizeApplied: 50,
    total: rows.length,
    roleCounts: { customer: 4, user: 0, vendor: 2, all: rows.length },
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
      customerPaymentTermsDays: isCustomer ? 14 : null,
      createdAt: day("2026-02-11"),
    })),
  };
}

function purchasing(): AppSamples["purchasing"] {
  const { SENT, BILLED } = PurchaseOrderStatus;
  const rows = [
    [64, KABEL, 1420, SENT, "2027-01-11", "2027-01-14"],
    [63, LICHT, 2860, SENT, "2027-01-08", "2027-01-18"],
    [62, KRAEMER, 219, BILLED, "2027-01-02", "2027-01-05"],
    [61, KABEL, 1184, BILLED, "2026-12-29", "2027-01-05"],
  ] as const;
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
      expectedDeliveryDate: day(expected),
      createdAt: day(from),
    })),
  };
}

function contracts(t: SamplesT): AppSamples["contracts"] {
  const { CUSTOMER, VENDOR } = ContractKind;
  const rows = [
    ["care", CUSTOMER, LINDNER, 240, "2027-12-31", "2027-09-30", 262],
    ["check", CUSTOMER, SOMMER, 85, "2027-06-30", "2027-03-31", 79],
    ["van", VENDOR, t("leasing"), 389, "2027-08-31", "2027-02-28", 48],
    ["phone", VENDOR, "Netz Süd", 64, "2027-05-31", "2027-02-28", 48],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canManage: false,
    active: rows.length,
    actNow: 0,
    kindCounts: { customer: 2, vendor: 2 },
    contracts: rows.map(
      ([key, kind, partnerName, monthly, endDate, notice, days], index) => ({
        id: id(1010 + index),
        contractNumber: `V-${String(31 - index)}`,
        title: t(`contracts.${key}`),
        kind,
        status: ContractStatus.ACTIVE,
        partnerId: id(1020 + index),
        partnerName,
        projectId: null,
        projectName: null,
        startDate: "2026-01-01",
        endDate,
        noticeDeadline: notice,
        expiry: ExpiryState.RUNNING,
        daysToNotice: days,
        autoRenew: true,
        currency,
        monthlyAmount: monthly.toFixed(2),
        totalValue: (monthly * 12).toFixed(2),
        version: 1,
      }),
    ),
  };
}

function expenseReports(t: SamplesT): AppSamples["expenses"] {
  const { SUBMITTED, PAID } = ExpenseReportStatus;
  const rows = [
    ["diesel", "weber", 96.4, SUBMITTED, "2027-01-08"],
    ["drill", "aydin", 148.9, SUBMITTED, "2027-01-06"],
    ["course", "vogt", 212, PAID, "2026-12-09"],
    ["parking", "hofer", 14.5, PAID, "2026-12-03"],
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
      firstExpenseDate: date,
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
function tax(): AppSamples["tax"] {
  const rate = 19;
  const sales = Number(sum(REVENUE));
  const purchases = COSTS[0] + COSTS[2] + COSTS[3];
  const outputVat = cents((sales * rate) / 100);
  const inputVat = cents((purchases * rate) / 100);
  const netDue = cents(outputVat - inputVat);
  return {
    returnCompanyId: company.companyId,
    returnCompanyName: company.companyName,
    country: "XX",
    currency,
    filingFormat: "GENERIC_VAT",
    smallBusinessExempt: false,
    returnPeriod: "2026-12",
    periodFrom: "2026-12-01",
    periodTo: "2026-12-31",
    lines: [
      {
        line: `OUT-${rate}%`,
        key: "outRate",
        rate,
        base: sales,
        amount: outputVat,
      },
      { line: "OUT-TOT", key: "outTotal", amount: outputVat, isTotal: true },
      { line: "IN-VAT", key: "inputVat", base: purchases, amount: inputVat },
      { line: "NET-VAT", key: "netPayable", amount: netDue, isTotal: true },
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
    kvXml: "",
    kvFileName: "",
    xmlValidation: VatXmlValidation.NO_XML,
    exportCsv: "",
    exportCsvFileName: "",
  };
}

function products(t: SamplesT): AppSamples["products"] {
  const { PHYSICAL, SERVICE } = ProductType;
  const rows = [
    ["wallbox", PHYSICAL, "WB-11", 890, "piece"],
    ["cable", PHYSICAL, "NYM-3x15", 1.2, "metre"],
    ["socket", PHYSICAL, "SD-W1", 6.9, "piece"],
    ["lamp", PHYSICAL, "LED-120", 54, "piece"],
    ["hour", SERVICE, "STD-M", 68, "hour"],
    ["visit", SERVICE, "ANF-20", 35, "piece"],
  ] as const;
  return {
    total: rows.length,
    products: rows.map(([key, type, sku, basePrice, unit], index) => ({
      currency,
      isActive: true,
      isSubscription: false,
      billingInterval: null,
      categoryId: null,
      createdAt: day("2026-02-01"),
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

function inventory(t: SamplesT): AppSamples["inventory"] {
  const rows = [
    ["cable", "NYM-3x15", "store", 140, 120, 500, 200, 0.64],
    ["socket", "SD-W1", "store", 86, 24, 0, 40, 3.1],
    ["lamp", "LED-120", "store", 12, 8, 40, 10, 31],
    ["wallbox", "WB-11", "store", 3, 1, 0, 2, 610],
    ["cable", "NYM-3x15", "van", 60, 12, 0, 25, 0.64],
  ] as const;
  const stockLevels = rows.map(
    ([key, sku, place, onHand, reserved, ordered, reorder, cost], index) => {
      const quantityAvailable = onHand - reserved;
      const isLowStock = quantityAvailable < reorder;
      return {
        warehouseId: id(place === "store" ? 151 : 152),
        warehouseName: t(`places.${place}`),
        companyId: company.companyId,
        currency,
        updatedAt: day("2027-01-11"),
        id: id(1520 + index),
        productId: id(1410 + index),
        productName: t(`products.${key}`),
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

function documents(t: SamplesT): AppSamples["documents"] {
  const { SALES_ORDER, BILL } = AttachmentRecordType;
  const rows = [
    ["AB-218.pdf", SALES_ORDER, "AB-218", "signed", "lang", 182_400],
    ["KN-5521.pdf", BILL, "KN-5521", "delivery", "aydin", 96_800],
    ["AB-217.pdf", SALES_ORDER, "AB-217", "signed", "lang", 174_200],
    ["LL-0318.pdf", BILL, "LL-0318", "delivery", "vogt", 88_100],
  ] as const;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    canManage: false,
    total: rows.length,
    currentPage: 1,
    pageSizeApplied: 25,
    countsByType: countBy(rows.map((row) => row[1])),
    attachments: rows.map(
      ([filename, recordType, recordLabel, note, person, length], index) => ({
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
        createdAt: day(`2027-01-0${8 - index}`),
      }),
    ),
  };
}

function notifications(t: SamplesT): AppSamples["notifications"] {
  const { CONTRACT_ENDING, CONTRACT_NOTICE } = NotificationType;
  const rows = [
    ["van", CONTRACT_NOTICE, false],
    ["phone", CONTRACT_NOTICE, false],
    ["check", CONTRACT_ENDING, true],
  ] as const;
  return {
    notifications: rows.map(([key, type, read], index) => ({
      id: id(1710 + index),
      type,
      title: t(`news.${key}.title`),
      body: t(`news.${key}.text`),
      link: null,
      read,
      createdAt: day(`2027-01-${String(11 - index * 2).padStart(2, "0")}`),
    })),
    unreadCount: 2,
    currentPage: 1,
    pageSizeApplied: 20,
    paginationInfo: { totalCount: rows.length, pageCount: 1 },
  };
}

function support(t: SamplesT): AppSamples["support"] {
  const { WAITING_FOR_USER, RESOLVED } = ContactStatus;
  const rows = [
    ["warehouse", WAITING_FOR_USER, 12],
    ["logo", RESOLVED, 9],
    ["login", RESOLVED, 9],
  ] as const;
  return {
    openCount: 1,
    paginationInfo: { totalCount: rows.length, pageCount: 1 },
    tickets: rows.map(([key, status, date], index) => ({
      id: id(1810 + index),
      ticketRef: `T-${String(19 - index * 4)}`,
      title: t(`tickets.${key}.title`),
      category: TicketCategory.QUESTION,
      status,
      priority: ContactPriority.MEDIUM,
      messageCount: 2,
      lastMessagePreview: t(`tickets.${key}.reply`),
      lastMessageAuthor: TicketAuthorType.SUPPORT,
      lastActivityAt: new Date(Date.UTC(2027, 0, date, 10, 5)),
      createdAt: new Date(Date.UTC(2027, 0, date, 9, 30)),
    })),
  };
}

const newsletter: AppSamples["newsletter"] = {
  sender: { name: company.companyName, email: "post@weidner.example" },
  audience: 4,
  byLanguage: [{ language: Languages.DE, count: 4 }],
  recipients: [
    "buero@huber.example",
    "hallo@sommer.example",
    "m.berger@mail.example",
    "werkstatt@lindner.example",
  ].map((email) => ({ email, language: Languages.DE })),
  paginationInfo: { totalCount: 4, pageCount: 1 },
};

const settings: AppSamples["settings"] = {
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
  createdAt: day("2026-01-12"),
  updatedAt: day("2026-11-02"),
};

export function appSamples(t: SamplesT): AppSamples {
  return {
    invoices: invoices(),
    bills: bills(),
    bank: bank(t),
    reports: reports(t),
    crm: crm(t),
    pos: pos(t),
    projects: projects(t),
    employees: employees(t),
    payroll: payroll(),
    salesOrders: salesOrders(),
    contacts: contacts(),
    purchasing: purchasing(),
    contracts: contracts(t),
    expenses: expenseReports(t),
    tax: tax(),
    products: products(t),
    inventory: inventory(t),
    documents: documents(t),
    notifications: notifications(t),
    support: support(t),
    newsletter,
    settings,
  };
}

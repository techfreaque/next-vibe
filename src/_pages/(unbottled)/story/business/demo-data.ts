import { Languages } from "next-vibe/core/i18n/core/config";

import type { ProfitLossResponseOutput } from "@/chart-of-accounts/reports/profit-loss/definition";
import type { CompanyGetResponseOutput } from "@/companies/[companyId]/get/definition";
import { CompanyType } from "@/companies/enum";
import { ContactPriority, ContactStatus } from "@/contact/enum";
import { TicketAuthorType, TicketCategory } from "@/contact/tickets/enum";
import type { SupportTicketsListResponseOutput } from "@/contact/tickets/list/definition";
import {
  PartnerAddressType,
  PartnerKind,
  PartnerRoleFilter,
} from "@/contacts/enum";
import type { PartnerListResponseOutput } from "@/contacts/partner/list/definition";
import { ContractKind, ContractStatus, ExpiryState } from "@/contracts/enum";
import type { ContractsResponse } from "@/contracts/list/definition";
import { OpportunityStatus } from "@/crm/enum";
import type { CrmPipelineResponseOutput } from "@/crm/opportunity/list/definition";
import type { AttachmentListResponseOutput } from "@/documents/attachment/list/definition";
import { AttachmentRecordType } from "@/documents/enum";
import { ExpenseReportStatus } from "@/expenses/enum";
import type { ExpenseReportListResponseOutput } from "@/expenses/report/list/definition";
import type { BankListResponse } from "@/finance/bank/list/definition";
import { BANK_LIST_ALIAS } from "@/finance/bank/list/layout";
import type { PayrollImportListResponseOutput } from "@/finance/payroll-import/list/definition";
import type { EmployeeListResponseOutput } from "@/hr/employee/list/definition";
import { EmploymentType } from "@/hr/enum";
import { StockStatus } from "@/inventory/enum";
import type { InventoryStockListGetResponseOutput } from "@/inventory/stock/list/definition";
import type { NewsletterRecipientsOutput } from "@/newsletter/recipients/definition";
import { NotificationType } from "@/notifications/enum";
import type { NotificationsListGetResponseOutput } from "@/notifications/list/definition";
import type { BillListResponseOutput } from "@/payment/bill/list/definition";
import { BillStatus, InvoiceStatus } from "@/payment/enum";
import type {
  InvoiceListRequestOutput,
  InvoiceListResponseOutput,
} from "@/payment/invoice/list/definition";
import { PosOrderStatus } from "@/pos/enum";
import type { PosOrderListResponseOutput } from "@/pos/order/list/definition";
import type { CatalogListGetResponseOutput } from "@/products/catalog/list/definition";
import { ProductType } from "@/products/enum";
import { ProjectTaskStatus, TaskPriority } from "@/projects/enum";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import type { OrderListResponseOutput } from "@/purchasing/order/list/definition";
import { SalesInvoiceStatus, SalesOrderStatus } from "@/sales/enum";
import type { SalesOrderListResponseOutput } from "@/sales/order/list/definition";
import type { VatReturnResponseOutput } from "@/tax/vat-return/definition";
import { VatXmlValidation } from "@/tax/vat-return/enum";

export const BUSINESS_DEMOS = [
  "invoices",
  "bills",
  "bank",
  "reports",
  "crm",
  "pos",
  "projects",
  "employees",
  "payroll",
  "salesOrders",
  "contacts",
  "purchasing",
  "contracts",
  "expenses",
  "tax",
  "products",
  "inventory",
  "documents",
  "notifications",
  "support",
  "newsletter",
  "settings",
  "chat",
] as const;

export type BusinessDemo = (typeof BUSINESS_DEMOS)[number];

const company = {
  companyId: "00000000-0000-4000-8000-000000000001",
  companyName: "Linden Studio",
};
const currency = "EUR";
const paging = { currentPage: 1, pageSizeApplied: 20, pageCount: 1 };
const day = (date: string): Date => new Date(`${date}T12:00:00Z`);

export function contractsDemo(title: string): ContractsResponse {
  return {
    selectedCompanyId: company.companyId,
    canManage: false,
    active: 1,
    actNow: 0,
    kindCounts: { customer: 1, vendor: 0 },
    contracts: [
      {
        id: "00000000-0000-4000-8000-000000000101",
        contractNumber: "CT-2026-001",
        title,
        kind: ContractKind.CUSTOMER,
        status: ContractStatus.ACTIVE,
        partnerId: "00000000-0000-4000-8000-000000000102",
        partnerName: "Casa Riva",
        projectId: null,
        projectName: null,
        startDate: "2026-11-01",
        endDate: "2027-10-31",
        noticeDeadline: "2027-09-30",
        expiry: ExpiryState.RUNNING,
        daysToNotice: 300,
        autoRenew: false,
        currency,
        monthlyAmount: "240.00",
        totalValue: "2880.00",
        version: 1,
      },
    ],
  };
}

export const payrollDemo: PayrollImportListResponseOutput = {
  ...paging,
  totalCount: 1,
  selectedCompanyId: company.companyId,
  selectedCompanyName: company.companyName,
  selectedCompanyCurrency: currency,
  canManage: false,
  profileStatus: "DRAFT_NEEDS_REVIEW",
  profileId: null,
  mappingConfigured: true,
  disclaimer: "",
  mappingLegs: [],
  batches: [
    {
      id: "00000000-0000-4000-8000-000000000103",
      batchNumber: "PAY-2026-11-001",
      payrollPeriod: "2026-11",
      payDate: "2026-12-01",
      sourceFileName: null,
      currency,
      employeeCount: 2,
      totalGross: "3600.00",
      totalNetPayable: "2670.00",
      totalOpen: "2670.00",
      isBalanced: true,
      status: "RECONCILED",
    },
  ],
};

const invoices: InvoiceListResponseOutput["invoices"] = [
  {
    ...company,
    id: "00000000-0000-4000-8000-000000000011",
    invoiceNumber: "INV-1042",
    invoiceSequenceNumber: 1042,
    customerId: null,
    customerName: "Casa Riva",
    currency,
    status: InvoiceStatus.OPEN,
    amount: "1440.00",
    invoiceDate: day("2026-11-18"),
    dueDate: day("2026-12-18"),
    notes: null,
    lineCount: 2,
    amountPaid: 0,
    amountDue: 1440,
    isOverdue: false,
    createdAt: day("2026-11-18"),
    updatedAt: day("2026-11-18"),
  },
  {
    ...company,
    id: "00000000-0000-4000-8000-000000000012",
    invoiceNumber: "INV-1041",
    invoiceSequenceNumber: 1041,
    customerId: null,
    customerName: "Atelier Nora",
    currency,
    status: InvoiceStatus.PAID,
    amount: "960.00",
    invoiceDate: day("2026-11-09"),
    dueDate: day("2026-12-09"),
    notes: null,
    lineCount: 1,
    amountPaid: 960,
    amountDue: 0,
    isOverdue: false,
    createdAt: day("2026-11-09"),
    updatedAt: day("2026-11-19"),
  },
];

/** The invoice tool call the chat sample shows: the first page of invoices. */
export const businessChatRequest: InvoiceListRequestOutput = {
  companyId: company.companyId,
  page: 1,
  pageSize: 20,
};

export const invoiceDemo: InvoiceListResponseOutput = {
  ...paging,
  selectedCompanyId: company.companyId,
  selectedCompanyName: company.companyName,
  selectedCompanyCurrency: currency,
  hasFilters: false,
  canCreateInvoice: false,
  total: invoices.length,
  invoices,
};

const bills: BillListResponseOutput["bills"] = [
  {
    ...company,
    id: "00000000-0000-4000-8000-000000000021",
    supplierName: "Holzwerk Falk",
    billNumber: "HF-208",
    billDate: day("2026-11-21"),
    dueDate: day("2026-12-21"),
    currency,
    billTotal: 620,
    openAmount: 620,
    status: BillStatus.APPROVED,
    isOverdue: false,
    createdAt: day("2026-11-21"),
  },
  {
    ...company,
    id: "00000000-0000-4000-8000-000000000022",
    supplierName: "Mira Verpackung",
    billNumber: "MV-76",
    billDate: day("2026-11-10"),
    dueDate: day("2026-12-10"),
    currency,
    billTotal: 84,
    openAmount: 0,
    status: BillStatus.PAID,
    isOverdue: false,
    createdAt: day("2026-11-10"),
  },
];

export const billDemo: BillListResponseOutput = {
  ...paging,
  selectedCompanyId: company.companyId,
  selectedCompanyName: company.companyName,
  hasFilters: false,
  totalCount: bills.length,
  bills,
};

export function bankDemo(accountName: string): BankListResponse {
  const accountId = "00000000-0000-4000-8000-000000000031";
  const lines: BankListResponse["lines"] = [
    {
      accountId,
      id: "00000000-0000-4000-8000-000000000032",
      transactionId: "sample-02",
      bookedDate: "2026-11-19",
      accountName,
      currency,
      amount: "960.00",
      counterparty: "Atelier Nora",
      description: invoices[1]?.invoiceNumber,
      isMatched: true,
      matchKind: "exact",
    },
    {
      accountId,
      id: "00000000-0000-4000-8000-000000000033",
      transactionId: "sample-01",
      bookedDate: "2026-11-17",
      accountName,
      currency,
      amount: "-84.00",
      counterparty: "Mira Verpackung",
      description: bills[1]?.billNumber,
      isMatched: true,
      matchKind: "exact",
    },
  ];
  return {
    ...paging,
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
    selectedCompanyId: company.companyId,
    selectedCompanyName: company.companyName,
    selectedAccountId: accountId,
    selectedAccountName: accountName,
    selectedCurrency: currency,
    total: lines.length,
    lines,
  };
}

export function reportsDemo(
  sales: string,
  materials: string,
): ProfitLossResponseOutput {
  const totalRevenue = 4120;
  const totalExpenses = 1660;
  const profit = totalRevenue - totalExpenses;
  return {
    reportCompanyId: company.companyId,
    reportCompanyName: company.companyName,
    reportCurrency: currency,
    fromResponse: day("2026-11-01"),
    toResponse: day("2026-11-30"),
    revenue: [
      {
        accountId: "00000000-0000-4000-8000-000000000041",
        code: "4000",
        name: sales,
        amount: totalRevenue,
      },
    ],
    expenses: [
      {
        accountId: "00000000-0000-4000-8000-000000000042",
        code: "5000",
        name: materials,
        amount: totalExpenses,
      },
    ],
    totalRevenue,
    totalExpenses,
    grossProfit: profit,
    operatingProfit: profit,
    netProfit: profit,
  };
}

export function crmDemo(
  stageName: string,
  title: string,
): CrmPipelineResponseOutput {
  const stageId = "00000000-0000-4000-8000-000000000051";
  const expectedRevenue = 4800;
  const probability = 50;
  const weightedRevenue = (expectedRevenue * probability) / 100;
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: 1,
    currentPage: 1,
    pageSizeApplied: 20,
    revenueTotals: [{ currency, amount: expectedRevenue.toFixed(2) }],
    weightedTotals: [{ currency, amount: weightedRevenue.toFixed(2) }],
    stageCounts: { [stageName]: 1 },
    stageTotals: {
      [stageId]: [{ currency, amount: expectedRevenue.toFixed(2) }],
    },
    stages: [
      {
        id: stageId,
        name: stageName,
        probability,
        isWonStage: false,
        isFolded: false,
      },
    ],
    opportunities: [
      {
        id: "00000000-0000-4000-8000-000000000052",
        title,
        customer: "Casa Riva",
        partnerId: null,
        stageId,
        stageName,
        status: OpportunityStatus.OPEN,
        expectedRevenue,
        weightedRevenue,
        currency,
        probability,
        expectedCloseDate: "2026-12-22",
        ownerUserId: null,
        ownerName: null,
        nextActivityDate: "2026-12-18",
        nextActivityOverdue: false,
        estimateId: null,
      },
    ],
  };
}

export function posDemo(terminalName: string): PosOrderListResponseOutput {
  const orders = [
    {
      id: "00000000-0000-4000-8000-000000000061",
      orderNumber: "POS-086",
      total: 125,
    },
    {
      id: "00000000-0000-4000-8000-000000000062",
      orderNumber: "POS-085",
      total: 48,
    },
  ].map((order) => ({
    ...order,
    terminalName,
    sessionId: "00000000-0000-4000-8000-000000000063",
    status: PosOrderStatus.COMPLETED,
    currency,
    completedAt: day("2026-11-28"),
    createdAt: day("2026-11-28"),
  }));
  return {
    count: orders.length,
    selectedCompanyId: company.companyId,
    totals: [
      {
        currency,
        amount: orders
          .reduce((total, order) => total + order.total, 0)
          .toFixed(2),
      },
    ],
    orders,
  };
}

const people = { carpenter: "Jonas Linde", assistant: "Mara Costa" };

export function projectsDemo({
  project,
  table,
  delivery,
}: {
  project: string;
  table: string;
  delivery: string;
}): TaskListResponseOutput {
  const projectId = "00000000-0000-4000-8000-000000000071";
  const task = {
    projectId,
    projectName: project,
    parentId: null,
    tags: [],
    tagLine: "",
    newFromPeople: false,
    completedAt: null,
  };
  const tasks: TaskListResponseOutput["tasks"] = [
    {
      ...task,
      id: "00000000-0000-4000-8000-000000000072",
      title: table,
      status: ProjectTaskStatus.IN_PROGRESS,
      priority: TaskPriority.HIGH,
      assigneeEmployeeId: "00000000-0000-4000-8000-000000000081",
      assigneeName: people.carpenter,
      lastActivityAt: "2026-11-27T15:10:00.000Z",
      deadline: "2026-12-12",
      plannedHours: 24,
      loggedHours: 15.5,
    },
    {
      ...task,
      id: "00000000-0000-4000-8000-000000000073",
      title: delivery,
      status: ProjectTaskStatus.TODO,
      priority: TaskPriority.NORMAL,
      assigneeEmployeeId: "00000000-0000-4000-8000-000000000082",
      assigneeName: people.assistant,
      lastActivityAt: "2026-11-26T09:00:00.000Z",
      deadline: "2026-12-19",
      plannedHours: 4,
      loggedHours: 0,
    },
  ];
  return {
    ...paging,
    total: tasks.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    statusCounts: {
      [ProjectTaskStatus.IN_PROGRESS]: 1,
      [ProjectTaskStatus.TODO]: 1,
    },
    tasks,
  };
}

export function employeesDemo({
  carpenter,
  shopAssistant,
  workshop,
  shop,
}: {
  carpenter: string;
  shopAssistant: string;
  workshop: string;
  shop: string;
}): EmployeeListResponseOutput {
  const employee = {
    managerId: null,
    managerName: null,
    workPhone: null,
    isActive: true,
  };
  const employees: EmployeeListResponseOutput["employees"] = [
    {
      ...employee,
      id: "00000000-0000-4000-8000-000000000081",
      name: people.carpenter,
      employeeNumber: "E-0001",
      jobTitle: carpenter,
      departmentId: "00000000-0000-4000-8000-000000000091",
      departmentName: workshop,
      employmentType: EmploymentType.FULL_TIME,
      startDate: "2024-03-01",
      workEmail: null,
      hasLogin: true,
    },
    {
      ...employee,
      id: "00000000-0000-4000-8000-000000000082",
      name: people.assistant,
      employeeNumber: "E-0002",
      jobTitle: shopAssistant,
      departmentId: "00000000-0000-4000-8000-000000000092",
      departmentName: shop,
      employmentType: EmploymentType.PART_TIME,
      startDate: "2025-09-15",
      workEmail: null,
      hasLogin: false,
    },
  ];
  return {
    ...paging,
    pageSizeApplied: 50,
    total: employees.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    employees,
  };
}

const id = (n: number): string =>
  `00000000-0000-4000-8000-${String(n).padStart(12, "0")}`;

export function salesOrdersDemo(): SalesOrderListResponseOutput {
  const orders: SalesOrderListResponseOutput["orders"] = [
    {
      id: id(101),
      orderNumber: "SO-1043",
      partnerId: id(111),
      partnerName: "Casa Riva",
      customerReference: null,
      orderDate: new Date("2026-11-24T09:00:00.000Z"),
      commitmentDate: new Date("2026-12-19T00:00:00.000Z"),
      total: 4800,
      currency,
      status: SalesOrderStatus.CONFIRMED,
      invoiceStatus: SalesInvoiceStatus.TO_INVOICE,
    },
    {
      id: id(102),
      orderNumber: "SO-1041",
      partnerId: id(112),
      partnerName: "Atelier Nora",
      customerReference: null,
      orderDate: new Date("2026-11-03T09:00:00.000Z"),
      commitmentDate: new Date("2026-11-09T00:00:00.000Z"),
      total: 960,
      currency,
      status: SalesOrderStatus.DELIVERED,
      invoiceStatus: SalesInvoiceStatus.INVOICED,
    },
  ];
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    total: orders.length,
    currentPage: 1,
    pageSizeApplied: 50,
    orders,
  };
}

export function contactsDemo(): PartnerListResponseOutput {
  const partner = {
    companyId: company.companyId,
    userId: null,
    subscription: null,
    parentId: null,
    parentName: null,
    kind: PartnerKind.COMPANY,
    addressType: PartnerAddressType.CONTACT,
    phone: null,
    vatNumber: null,
    isActive: true,
    tags: [],
    custom: {},
  };
  const partners: PartnerListResponseOutput["partners"] = [
    {
      ...partner,
      id: id(111),
      partnerId: id(111),
      name: "Casa Riva",
      role: PartnerRoleFilter.CUSTOMER,
      code: "C-1002",
      email: "orders@casariva.example",
      city: "Milano",
      country: "IT",
      isCustomer: true,
      isVendor: false,
      customerPaymentTermsDays: 30,
      createdAt: new Date("2026-03-02T10:00:00.000Z"),
    },
    {
      ...partner,
      id: id(112),
      partnerId: id(112),
      name: "Atelier Nora",
      role: PartnerRoleFilter.CUSTOMER,
      code: "C-1001",
      email: "hello@ateliernora.example",
      city: "Wien",
      country: "AT",
      isCustomer: true,
      isVendor: false,
      customerPaymentTermsDays: 30,
      createdAt: new Date("2026-02-11T10:00:00.000Z"),
    },
    {
      ...partner,
      id: id(113),
      partnerId: id(113),
      name: "Holzwerk Falk",
      role: PartnerRoleFilter.VENDOR,
      code: "V-2001",
      email: "invoices@holzwerkfalk.example",
      city: "Rosenheim",
      country: "DE",
      isCustomer: false,
      isVendor: true,
      customerPaymentTermsDays: null,
      createdAt: new Date("2026-01-20T10:00:00.000Z"),
    },
  ];
  return {
    ...paging,
    pageSizeApplied: 50,
    total: partners.length,
    roleCounts: { customer: 2, user: 0, vendor: 1, all: partners.length },
    selectedCompanyId: company.companyId,
    canCreate: false,
    customFields: [],
    partners,
  };
}

export function purchasingDemo(): OrderListResponseOutput {
  const result: OrderListResponseOutput["result"] = [
    {
      id: id(121),
      poNumber: "PO-0032",
      vendorId: id(113),
      vendorName: "Holzwerk Falk",
      status: PurchaseOrderStatus.SENT,
      currency,
      total: 1180,
      expectedDeliveryDate: day("2027-01-15"),
      createdAt: day("2026-11-26"),
    },
    {
      id: id(122),
      poNumber: "PO-0031",
      vendorId: id(113),
      vendorName: "Holzwerk Falk",
      status: PurchaseOrderStatus.BILLED,
      currency,
      total: 620,
      expectedDeliveryDate: day("2026-11-20"),
      createdAt: day("2026-11-12"),
    },
  ];
  return {
    selectedCompanyId: company.companyId,
    totals: [{ currency, amount: "1800.0000" }],
    statusCounts: {
      [PurchaseOrderStatus.SENT]: 1,
      [PurchaseOrderStatus.BILLED]: 1,
    },
    result,
  };
}

export function expensesDemo({
  trip,
  supplies,
}: {
  trip: string;
  supplies: string;
}): ExpenseReportListResponseOutput {
  const report = {
    currency,
    canDecide: false,
    canPost: false,
    canReimburse: false,
  };
  const reports: ExpenseReportListResponseOutput["reports"] = [
    {
      ...report,
      id: id(131),
      reportNumber: "EXP-0012",
      employeeId: id(81),
      employeeName: people.carpenter,
      title: trip,
      firstExpenseDate: "2026-11-19",
      total: 186.4,
      reimbursableTotal: 186.4,
      status: ExpenseReportStatus.SUBMITTED,
    },
    {
      ...report,
      id: id(132),
      reportNumber: "EXP-0011",
      employeeId: id(82),
      employeeName: people.assistant,
      title: supplies,
      firstExpenseDate: "2026-11-06",
      total: 42.9,
      reimbursableTotal: 42.9,
      status: ExpenseReportStatus.PAID,
    },
  ];
  return {
    ...paging,
    pageSizeApplied: 50,
    total: reports.length,
    selectedCompanyId: company.companyId,
    canWrite: false,
    canMarkPaid: false,
    canCreate: false,
    canFileForSelf: false,
    canFileForOthers: false,
    canRecordBills: false,
    canManageEmployees: false,
    reports,
  };
}

/** VAT on the November profit and loss sample, at the generic 19 % rate. */
export function taxDemo(): VatReturnResponseOutput {
  const rate = 19;
  const sales = 4120;
  const purchases = 1660;
  const outputVat = (sales * rate) / 100;
  const inputVat = (purchases * rate) / 100;
  const netDue = Math.round((outputVat - inputVat) * 100) / 100;
  const lines: VatReturnResponseOutput["lines"] = [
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
  ];
  return {
    returnCompanyId: company.companyId,
    returnCompanyName: company.companyName,
    country: "XX",
    currency,
    filingFormat: "GENERIC_VAT",
    smallBusinessExempt: false,
    returnPeriod: "2026-11",
    periodFrom: "2026-11-01",
    periodTo: "2026-11-30",
    lines,
    sections: [],
    warnings: [],
    headline: { outputVat, inputVat, netDue },
    reconciliation: {
      profileAvailable: false,
      checked: 0,
      affected: 0,
      findings: [],
      totals: [],
    },
    kvXml: "",
    kvFileName: "",
    xmlValidation: VatXmlValidation.NO_XML,
    exportCsv: [
      "line;base;amount",
      ...lines.map(({ line, base, amount }) =>
        [line, base?.toFixed(2) ?? "", amount.toFixed(2)].join(";"),
      ),
    ].join("\n"),
    exportCsvFileName: "VAT_2026-11.csv",
  };
}

export function productsDemo({
  table,
  bench,
  assembly,
  piece,
  hour,
}: {
  table: string;
  bench: string;
  assembly: string;
  piece: string;
  hour: string;
}): CatalogListGetResponseOutput {
  const product = {
    currency,
    isActive: true,
    isSubscription: false,
    billingInterval: null,
    categoryId: null,
    createdAt: day("2026-02-01"),
    custom: {},
  };
  const products: CatalogListGetResponseOutput["products"] = [
    {
      ...product,
      id: id(141),
      name: table,
      type: ProductType.PHYSICAL,
      sku: "OAK-TBL-200",
      basePrice: 2400,
      unit: piece,
    },
    {
      ...product,
      id: id(142),
      name: bench,
      type: ProductType.PHYSICAL,
      sku: "OAK-BNC-160",
      basePrice: 690,
      unit: piece,
    },
    {
      ...product,
      id: id(143),
      name: assembly,
      type: ProductType.SERVICE,
      sku: "SRV-ASM",
      basePrice: 65,
      unit: hour,
    },
  ];
  return { total: products.length, products };
}

export function inventoryDemo({
  table,
  boards,
  warehouse,
}: {
  table: string;
  boards: string;
  warehouse: string;
}): InventoryStockListGetResponseOutput {
  const level = {
    warehouseId: id(151),
    warehouseName: warehouse,
    companyId: company.companyId,
    currency,
    updatedAt: day("2026-11-28"),
  };
  const stockLevels: InventoryStockListGetResponseOutput["stockLevels"] = [
    {
      ...level,
      id: id(152),
      productId: id(144),
      productName: boards,
      sku: "OAK-BRD-27",
      quantityOnHand: 42,
      quantityReserved: 12,
      quantityOnOrder: 30,
      quantityAvailable: 30,
      reorderPoint: 20,
      unitCost: 38,
      stockValue: 1596,
      isLowStock: false,
      stockStatus: StockStatus.IN_STOCK,
    },
    {
      ...level,
      id: id(153),
      productId: id(141),
      productName: table,
      sku: "OAK-TBL-200",
      quantityOnHand: 2,
      quantityReserved: 1,
      quantityOnOrder: 0,
      quantityAvailable: 1,
      reorderPoint: 2,
      unitCost: 980,
      stockValue: 1960,
      isLowStock: true,
      stockStatus: StockStatus.LOW,
    },
  ];
  return {
    selectedCompanyId: company.companyId,
    valueTotals: [{ currency, amount: "3556.0000" }],
    statusCounts: { [StockStatus.IN_STOCK]: 1, [StockStatus.LOW]: 1 },
    stockLevels,
  };
}

export function documentsDemo({
  signed,
  delivery,
}: {
  signed: string;
  delivery: string;
}): AttachmentListResponseOutput {
  const attachment = {
    mimeType: "application/pdf",
    folder: null,
    tags: [],
    uploadedByUserId: null,
    isEvidence: false,
    deletedAt: null,
    canDelete: false,
  };
  const attachments: AttachmentListResponseOutput["attachments"] = [
    {
      ...attachment,
      id: id(161),
      filename: "SO-1043-signed.pdf",
      length: 182_400,
      recordType: AttachmentRecordType.SALES_ORDER,
      recordId: id(101),
      recordLabel: "SO-1043",
      note: signed,
      uploadedBy: people.assistant,
      createdAt: new Date("2026-11-24T15:20:00.000Z"),
    },
    {
      ...attachment,
      id: id(162),
      filename: "HF-208.pdf",
      length: 96_800,
      recordType: AttachmentRecordType.BILL,
      recordId: id(21),
      recordLabel: "HF-208",
      note: delivery,
      uploadedBy: people.carpenter,
      createdAt: new Date("2026-11-21T08:40:00.000Z"),
    },
  ];
  return {
    selectedCompanyId: company.companyId,
    canWrite: false,
    canManage: false,
    total: attachments.length,
    currentPage: 1,
    pageSizeApplied: 25,
    countsByType: {
      [AttachmentRecordType.SALES_ORDER]: 1,
      [AttachmentRecordType.BILL]: 1,
    },
    attachments,
  };
}

export function notificationsDemo({
  endingTitle,
  endingBody,
  noticeTitle,
  noticeBody,
}: {
  endingTitle: string;
  endingBody: string;
  noticeTitle: string;
  noticeBody: string;
}): NotificationsListGetResponseOutput {
  const notifications: NotificationsListGetResponseOutput["notifications"] = [
    {
      id: id(171),
      type: NotificationType.CONTRACT_ENDING,
      title: endingTitle,
      body: endingBody,
      link: null,
      read: false,
      createdAt: new Date("2026-11-28T08:00:00.000Z"),
    },
    {
      id: id(172),
      type: NotificationType.CONTRACT_NOTICE,
      title: noticeTitle,
      body: noticeBody,
      link: null,
      read: true,
      createdAt: new Date("2026-11-20T08:00:00.000Z"),
    },
  ];
  return {
    notifications,
    unreadCount: 1,
    currentPage: 1,
    pageSizeApplied: 20,
    paginationInfo: { totalCount: notifications.length, pageCount: 1 },
  };
}

export function supportDemo({
  title,
  reply,
}: {
  title: string;
  reply: string;
}): SupportTicketsListResponseOutput {
  const tickets: SupportTicketsListResponseOutput["tickets"] = [
    {
      id: id(181),
      ticketRef: "T-7",
      title,
      category: TicketCategory.QUESTION,
      status: ContactStatus.WAITING_FOR_USER,
      priority: ContactPriority.MEDIUM,
      messageCount: 2,
      lastMessagePreview: reply,
      lastMessageAuthor: TicketAuthorType.SUPPORT,
      lastActivityAt: new Date("2026-11-27T10:05:00.000Z"),
      createdAt: new Date("2026-11-27T09:30:00.000Z"),
    },
  ];
  return {
    tickets,
    openCount: 1,
    paginationInfo: { totalCount: tickets.length, pageCount: 1 },
  };
}

export function settingsDemo(): CompanyGetResponseOutput {
  return {
    id: company.companyId,
    name: company.companyName,
    type: CompanyType.B2B,
    vatNumber: "DE123456789",
    taxId: null,
    country: "DE",
    currency,
    email: "office@lindenstudio.example",
    phone: null,
    website: "https://lindenstudio.example",
    logoUrl: null,
    isActive: true,
    createdAt: new Date("2026-01-12T09:00:00.000Z"),
    updatedAt: new Date("2026-11-02T09:00:00.000Z"),
  };
}

export const newsletterDemo: NewsletterRecipientsOutput = {
  sender: { name: company.companyName, email: "office@lindenstudio.example" },
  audience: 1,
  byLanguage: [{ language: Languages.EN, count: 1 }],
  recipients: [{ email: "reader@example.com", language: Languages.EN }],
  paginationInfo: { totalCount: 1, pageCount: 1 },
};

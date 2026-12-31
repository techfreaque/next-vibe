import { describe, expect, it } from "vitest";

import reports from "@/chart-of-accounts/reports/profit-loss/definition";
import company from "@/companies/[companyId]/get/definition";
import tickets from "@/contact/tickets/list/definition";
import partners from "@/contacts/partner/list/definition";
import contracts from "@/contracts/list/definition";
import attachments from "@/documents/attachment/list/definition";
import expenses from "@/expenses/report/list/definition";
import stock from "@/inventory/stock/list/definition";
import newsletterRecipients from "@/newsletter/recipients/definition";
import notifications from "@/notifications/list/definition";
import catalog from "@/products/catalog/list/definition";
import purchaseOrders from "@/purchasing/order/list/definition";
import salesOrders from "@/sales/order/list/definition";
import vatReturn from "@/tax/vat-return/definition";
import crm from "@/crm/opportunity/list/definition";
import bank from "@/finance/bank/list/definition";
import payroll from "@/finance/payroll-import/list/definition";
import bills from "@/payment/bill/list/definition";
import invoices from "@/payment/invoice/list/definition";
import employees from "@/hr/employee/list/definition";
import pos from "@/pos/order/list/definition";
import tasks from "@/projects/task/list/definition";

import {
  bankDemo,
  billDemo,
  businessChatRequest,
  contactsDemo,
  contractsDemo,
  crmDemo,
  documentsDemo,
  employeesDemo,
  expensesDemo,
  inventoryDemo,
  invoiceDemo,
  newsletterDemo,
  notificationsDemo,
  payrollDemo,
  posDemo,
  productsDemo,
  projectsDemo,
  purchasingDemo,
  reportsDemo,
  salesOrdersDemo,
  settingsDemo,
  supportDemo,
  taxDemo,
} from "./demo-data";

describe("business story demo data", () => {
  it("fits each production widget's endpoint response schema", () => {
    expect(invoices.GET.responseSchema.safeParse(invoiceDemo).error).toBeUndefined();
    expect(bills.GET.responseSchema.safeParse(billDemo).error).toBeUndefined();
    expect(bank.GET.responseSchema.safeParse(bankDemo("Operating account")).error).toBeUndefined();
    expect(reports.GET.responseSchema.safeParse(reportsDemo("Furniture sales", "Materials")).error).toBeUndefined();
    expect(crm.GET.responseSchema.safeParse(crmDemo("Quote sent", "Dining room furniture")).error).toBeUndefined();
    expect(pos.GET.responseSchema.safeParse(posDemo("Shop counter")).error).toBeUndefined();
    expect(
      tasks.GET.responseSchema.safeParse(projectsDemo({ project: "Showroom", table: "Oak table", delivery: "Delivery" })).error,
    ).toBeUndefined();
    expect(
      employees.GET.responseSchema.safeParse(
        employeesDemo({ carpenter: "Carpenter", shopAssistant: "Shop assistant", workshop: "Workshop", shop: "Shop" }),
      ).error,
    ).toBeUndefined();
  });

  it("fits the schemas of the operations, settings and chat samples", () => {
    const checks = [
      salesOrders.GET.responseSchema.safeParse(salesOrdersDemo()),
      partners.GET.responseSchema.safeParse(contactsDemo()),
      purchaseOrders.GET.responseSchema.safeParse(purchasingDemo()),
      contracts.GET.responseSchema.safeParse(contractsDemo("Showroom")),
      payroll.GET.responseSchema.safeParse(payrollDemo),
      expenses.GET.responseSchema.safeParse(expensesDemo({ trip: "Trip", supplies: "Supplies" })),
      vatReturn.GET.responseSchema.safeParse(taxDemo()),
      catalog.GET.responseSchema.safeParse(
        productsDemo({ table: "Table", bench: "Bench", assembly: "Assembly", piece: "piece", hour: "hour" }),
      ),
      stock.GET.responseSchema.safeParse(inventoryDemo({ table: "Table", boards: "Boards", warehouse: "Store" })),
      attachments.GET.responseSchema.safeParse(documentsDemo({ signed: "Signed", delivery: "Delivery" })),
      notifications.GET.responseSchema.safeParse(
        notificationsDemo({ endingTitle: "Ends", endingBody: "Body", noticeTitle: "Notice", noticeBody: "Body" }),
      ),
      tickets.GET.responseSchema.safeParse(supportDemo({ title: "Question", reply: "Answer" })),
      newsletterRecipients.GET.responseSchema.safeParse(newsletterDemo),
      company.GET.responseSchema.safeParse(settingsDemo()),
      invoices.GET.requestSchema.safeParse(businessChatRequest),
    ];
    for (const check of checks) {
      expect(check.error?.issues.map((issue) => issue.path.join("."))).toBeUndefined();
    }
  });

  it("keeps the VAT sample on the profit and loss figures", () => {
    const report = reportsDemo("Sales", "Materials");
    const vat = taxDemo();
    expect(vat.lines.find((line) => line.key === "outRate")?.base).toBe(report.totalRevenue);
    expect(vat.lines.find((line) => line.key === "inputVat")?.base).toBe(report.totalExpenses);
    const headline = vat.headline;
    expect(headline?.netDue).toBe(Math.round(((headline?.outputVat ?? 0) - (headline?.inputVat ?? 0)) * 100) / 100);
  });

  it("reconciles the bank example with the settled documents", () => {
    const { lines } = bankDemo("Operating account");
    const paidInvoice = invoiceDemo.invoices.find((invoice) => invoice.amountPaid > 0);
    const paidBill = billDemo.bills.find((bill) => bill.openAmount === 0);
    expect(lines).toEqual([
      expect.objectContaining({ description: paidInvoice?.invoiceNumber, amount: paidInvoice?.amountPaid.toFixed(2), isMatched: true }),
      expect.objectContaining({ description: paidBill?.billNumber, amount: `-${paidBill?.billTotal.toFixed(2)}`, isMatched: true }),
    ]);
  });
});

"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { WidgetHeader } from "next-vibe/ui/components/widget-header";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import type { JSX } from "react";

import taxAdviser from "@/chart-of-accounts/datev/definition";
import { DatevHandoverWidget } from "@/chart-of-accounts/datev/widget";
import reports from "@/chart-of-accounts/reports/profit-loss/definition";
import { ProfitLossWidget } from "@/chart-of-accounts/reports/profit-loss/widget";
import company from "@/companies/[companyId]/get/definition";
import { CompanyGetWidget } from "@/companies/[companyId]/get/widget";
import tickets from "@/contact/tickets/list/definition";
import { SupportTicketsListWidget } from "@/contact/tickets/list/widget";
import partners from "@/contacts/partner/list/definition";
import { PartnerListWidget } from "@/contacts/partner/list/widget";
import contracts from "@/contracts/list/definition";
import { ContractsWidget } from "@/contracts/list/widget";
import crm from "@/crm/opportunity/list/definition";
import { CrmPipelineWidget } from "@/crm/opportunity/list/widget";
import attachments from "@/documents/attachment/list/definition";
import { AttachmentListWidget } from "@/documents/attachment/list/widget";
import expenses from "@/expenses/report/list/definition";
import { ExpenseReportListWidget } from "@/expenses/report/list/widget";
import bank from "@/finance/bank/list/definition";
import { BankListWidget } from "@/finance/bank/list/widget";
import payroll from "@/finance/payroll-import/list/definition";
import { PayrollImportListWidget } from "@/finance/payroll-import/list/widget";
import employees from "@/hr/employee/list/definition";
import { EmployeeListWidget } from "@/hr/employee/list/widget";
import timeOff from "@/hr/time-off/request/list/definition";
import { TimeOffRequestListWidget } from "@/hr/time-off/request/list/widget";
import replenishment from "@/inventory/replenishment/definition";
import { ReplenishmentWidget } from "@/inventory/replenishment/widget";
import stock from "@/inventory/stock/list/definition";
import { InventoryStockListWidget } from "@/inventory/stock/list/widget";
import newsletterRecipients from "@/newsletter/recipients/definition";
import { NewsletterRecipientRows } from "@/newsletter/recipients/widget";
import notifications from "@/notifications/list/definition";
import { NotificationsListContainer } from "@/notifications/list/widget";
import bills from "@/payment/bill/list/definition";
import { BillListWidget } from "@/payment/bill/list/widget";
import quotes from "@/payment/estimate/list/definition";
import { EstimateListWidget } from "@/payment/estimate/list/widget";
import invoices from "@/payment/invoice/list/definition";
import { InvoiceListWidget } from "@/payment/invoice/list/widget";
import pos from "@/pos/order/list/definition";
import { PosOrderListWidget } from "@/pos/order/list/widget";
import catalog from "@/products/catalog/list/definition";
import { CatalogListWidget } from "@/products/catalog/list/widget";
import tasks from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";
import timesheets from "@/projects/timesheet/list/definition";
import { TimesheetListWidget } from "@/projects/timesheet/list/widget";
import purchaseOrders from "@/purchasing/order/list/definition";
import { OrderListWidget } from "@/purchasing/order/list/widget";
import salesOrders from "@/sales/order/list/definition";
import { SalesOrderListWidget } from "@/sales/order/list/widget";
import vatReturn from "@/tax/vat-return/definition";
import { VatReturnWidget } from "@/tax/vat-return/widget";

import type { AppSamples } from "./app-samples";
import { DemoContext } from "./demo-context";

/** The real screen of an app, filled with sample data. */
export function AppSample({
  sample,
  samples,
  locale,
}: {
  sample: keyof AppSamples;
  samples: AppSamples;
  locale: CountryLanguage;
}): JSX.Element {
  switch (sample) {
    case "invoices":
      return (
        <DemoContext
          endpoint={invoices.GET}
          data={samples.invoices}
          locale={locale}
        >
          <InvoiceListWidget />
        </DemoContext>
      );
    case "bills":
      return (
        <DemoContext endpoint={bills.GET} data={samples.bills} locale={locale}>
          <BillListWidget />
        </DemoContext>
      );
    case "bank":
      return (
        <DemoContext endpoint={bank.GET} data={samples.bank} locale={locale}>
          <BankListWidget />
        </DemoContext>
      );
    case "reports":
      return (
        <DemoContext
          endpoint={reports.GET}
          data={samples.reports}
          locale={locale}
        >
          <ProfitLossWidget field={reports.GET.fields} />
        </DemoContext>
      );
    case "crm":
      return (
        <DemoContext endpoint={crm.GET} data={samples.crm} locale={locale}>
          <CrmPipelineWidget />
        </DemoContext>
      );
    case "pos":
      return (
        <>
          {samples.pos && (
            <DemoContext endpoint={pos.GET} data={samples.pos} locale={locale}>
              <PosOrderListWidget field={pos.GET.fields} />
            </DemoContext>
          )}
        </>
      );
    case "projects":
      return (
        <DemoContext
          endpoint={tasks.GET}
          data={samples.projects}
          locale={locale}
        >
          <TaskListWidget />
        </DemoContext>
      );
    case "employees":
      return (
        <DemoContext
          endpoint={employees.GET}
          data={samples.employees}
          locale={locale}
        >
          <EmployeeListWidget />
        </DemoContext>
      );
    case "payroll":
      return (
        <DemoContext
          endpoint={payroll.GET}
          data={samples.payroll}
          locale={locale}
        >
          <PayrollImportListWidget />
        </DemoContext>
      );
    case "quotes":
      return (
        <>
          {samples.quotes && (
            <DemoContext
              endpoint={quotes.GET}
              data={samples.quotes}
              locale={locale}
            >
              <EstimateListWidget />
            </DemoContext>
          )}
        </>
      );
    case "salesOrders":
      return (
        <DemoContext
          endpoint={salesOrders.GET}
          data={samples.salesOrders}
          locale={locale}
        >
          <SalesOrderListWidget />
        </DemoContext>
      );
    case "contacts":
      return (
        <DemoContext
          endpoint={partners.GET}
          data={samples.contacts}
          locale={locale}
        >
          <PartnerListWidget field={partners.GET.fields} />
        </DemoContext>
      );
    case "purchasing":
      return (
        <DemoContext
          endpoint={purchaseOrders.GET}
          data={samples.purchasing}
          locale={locale}
        >
          <OrderListWidget />
        </DemoContext>
      );
    case "contracts":
      return (
        <DemoContext
          endpoint={contracts.GET}
          data={samples.contracts}
          locale={locale}
        >
          <ContractsWidget />
        </DemoContext>
      );
    case "expenses":
      return (
        <DemoContext
          endpoint={expenses.GET}
          data={samples.expenses}
          locale={locale}
        >
          <ExpenseReportListWidget />
        </DemoContext>
      );
    case "tax":
      return (
        <DemoContext
          endpoint={vatReturn.GET}
          data={samples.tax}
          locale={locale}
        >
          <VatReturnWidget />
        </DemoContext>
      );
    case "products":
      return (
        <DemoContext
          endpoint={catalog.GET}
          data={samples.products}
          locale={locale}
        >
          <CatalogListWidget field={catalog.GET.fields} />
        </DemoContext>
      );
    case "inventory":
      return (
        <DemoContext
          endpoint={stock.GET}
          data={samples.inventory}
          locale={locale}
        >
          <InventoryStockListWidget />
        </DemoContext>
      );
    case "documents":
      return (
        <DemoContext
          endpoint={attachments.GET}
          responseOnly={false}
          data={samples.documents}
          locale={locale}
        >
          <AttachmentListWidget />
        </DemoContext>
      );
    case "notifications":
      return (
        <DemoContext
          endpoint={notifications.GET}
          data={samples.notifications}
          locale={locale}
        >
          <NotificationsListContainer field={notifications.GET.fields} />
        </DemoContext>
      );
    case "support":
      return (
        <>
          {samples.support && (
            <DemoContext
              endpoint={tickets.GET}
              data={samples.support}
              locale={locale}
            >
              <SupportTicketsListWidget field={tickets.GET.fields} />
            </DemoContext>
          )}
        </>
      );
    case "newsletter":
      return (
        <>
          {samples.newsletter && (
            <DemoContext
              endpoint={newsletterRecipients.GET}
              data={samples.newsletter}
              locale={locale}
            >
              <WidgetShell layout="page">
                <WidgetHeader
                  size="page"
                  title={newsletterRecipients.GET.scopedTranslation
                    .scopedT(locale)
                    .t("title")}
                />
                <NewsletterRecipientRows
                  data={samples.newsletter}
                  locale={locale}
                />
              </WidgetShell>
            </DemoContext>
          )}
        </>
      );
    case "timesheets":
      return (
        <>
          {samples.timesheets && (
            <DemoContext
              endpoint={timesheets.GET}
              data={samples.timesheets}
              locale={locale}
            >
              <TimesheetListWidget />
            </DemoContext>
          )}
        </>
      );
    case "timeOff":
      return (
        <>
          {samples.timeOff && (
            <DemoContext
              endpoint={timeOff.GET}
              data={samples.timeOff}
              locale={locale}
            >
              <TimeOffRequestListWidget />
            </DemoContext>
          )}
        </>
      );
    case "replenishment":
      return (
        <>
          {samples.replenishment && (
            <DemoContext
              endpoint={replenishment.GET}
              data={samples.replenishment}
              locale={locale}
            >
              <ReplenishmentWidget />
            </DemoContext>
          )}
        </>
      );
    case "taxAdviser":
      return (
        <>
          {samples.taxAdviser && (
            <DemoContext
              endpoint={taxAdviser.GET}
              data={samples.taxAdviser}
              locale={locale}
            >
              <DatevHandoverWidget />
            </DemoContext>
          )}
        </>
      );
    case "settings":
      return (
        <DemoContext
          endpoint={company.GET}
          data={samples.settings}
          locale={locale}
        >
          <CompanyGetWidget field={company.GET.fields} />
        </DemoContext>
      );
  }
}

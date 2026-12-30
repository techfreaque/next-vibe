"use client";

import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { Platform } from "next-vibe/platforms/platforms";
import { WidgetShell } from "next-vibe/ui/components/widget-shell";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import type { ReactWidgetContext } from "next-vibe/unified-ui/_shared/react-types";
import { WidgetContextStoreContext } from "next-vibe/unified-ui/_shared/use-widget-context";
import { createWidgetContextStore } from "next-vibe/unified-ui/_shared/widget-context-store";
import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import type { JSX, ReactNode } from "react";
import { useMemo } from "react";
import { useForm } from "react-hook-form";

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
import stock from "@/inventory/stock/list/definition";
import { InventoryStockListWidget } from "@/inventory/stock/list/widget";
import newsletterRecipients from "@/newsletter/recipients/definition";
import { NewsletterRecipientRows } from "@/newsletter/recipients/widget";
import notifications from "@/notifications/list/definition";
import { NotificationsListContainer } from "@/notifications/list/widget";
import bills from "@/payment/bill/list/definition";
import { BillListWidget } from "@/payment/bill/list/widget";
import invoices from "@/payment/invoice/list/definition";
import { InvoiceListWidget } from "@/payment/invoice/list/widget";
import pos from "@/pos/order/list/definition";
import { PosOrderListWidget } from "@/pos/order/list/widget";
import catalog from "@/products/catalog/list/definition";
import { CatalogListWidget } from "@/products/catalog/list/widget";
import tasks from "@/projects/task/list/definition";
import { TaskListWidget } from "@/projects/task/list/widget";
import purchaseOrders from "@/purchasing/order/list/definition";
import { OrderListWidget } from "@/purchasing/order/list/widget";
import salesOrders from "@/sales/order/list/definition";
import { SalesOrderListWidget } from "@/sales/order/list/widget";
import vatReturn from "@/tax/vat-return/definition";
import { VatReturnWidget } from "@/tax/vat-return/widget";

import { STORY_DEMO_VISITOR } from "../_components/demo-visitor";
import { BusinessDemoChat } from "./demo-chat";
import {
  bankDemo,
  billDemo,
  type BusinessDemo,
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
import { scopedTranslation } from "./i18n";

const sampleNavigation: UseNavigationStackReturn = {
  push: () => undefined,
  pop: () => undefined,
  replace: () => undefined,
  stack: [],
  canGoBack: false,
  current: null,
  isPushPending: false,
};

function DemoContext<TEndpoint extends CreateApiEndpointAny>({
  endpoint,
  data,
  locale,
  responseOnly = true,
  children,
}: {
  endpoint: TEndpoint;
  data: NoInfer<TEndpoint["types"]["ResponseOutput"]>;
  locale: CountryLanguage;
  /** Off for widgets whose response-only view is the plain text for agents. */
  responseOnly?: boolean;
  children: ReactNode;
}): JSX.Element {
  const logger = useLogger();
  const form = useForm();
  const store = useMemo(() => {
    const translation = endpoint.scopedTranslation.scopedT(locale);
    return createWidgetContextStore<
      CreateApiEndpointAny,
      ReactWidgetContext<CreateApiEndpointAny>
    >({
      locale,
      platform: Platform.NEXT_PAGE,
      user: STORY_DEMO_VISITOR,
      logger,
      endpoint,
      endpointFields: endpoint.fields,
      t: (key, params) => translation.t(key, params),
      form,
      response: success(data),
      isInteractive: false,
      disabled: true,
      responseOnly,
      navigation: sampleNavigation,
    });
  }, [data, endpoint, form, locale, logger, responseOnly]);

  return (
    <WidgetContextStoreContext.Provider value={store}>
      {children}
    </WidgetContextStoreContext.Provider>
  );
}

export function BusinessDemoWidget({
  demo,
  locale,
}: {
  demo: BusinessDemo;
  locale: CountryLanguage;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);

  switch (demo) {
    case "invoices":
      return (
        <DemoContext endpoint={invoices.GET} data={invoiceDemo} locale={locale}>
          <InvoiceListWidget />
        </DemoContext>
      );
    case "bills":
      return (
        <DemoContext endpoint={bills.GET} data={billDemo} locale={locale}>
          <BillListWidget />
        </DemoContext>
      );
    case "bank":
      return (
        <DemoContext
          endpoint={bank.GET}
          data={bankDemo(t("sample.account"))}
          locale={locale}
        >
          <BankListWidget />
        </DemoContext>
      );
    case "reports":
      return (
        <DemoContext
          endpoint={reports.GET}
          data={reportsDemo(t("sample.sales"), t("sample.materials"))}
          locale={locale}
        >
          <ProfitLossWidget field={reports.GET.fields} />
        </DemoContext>
      );
    case "crm":
      return (
        <DemoContext
          endpoint={crm.GET}
          data={crmDemo(t("sample.stage"), t("sample.opportunity"))}
          locale={locale}
        >
          <CrmPipelineWidget />
        </DemoContext>
      );
    case "pos":
      return (
        <DemoContext
          endpoint={pos.GET}
          data={posDemo(t("sample.terminal"))}
          locale={locale}
        >
          <PosOrderListWidget field={pos.GET.fields} />
        </DemoContext>
      );
    case "projects":
      return (
        <DemoContext
          endpoint={tasks.GET}
          data={projectsDemo({
            project: t("sample.project"),
            table: t("sample.taskTable"),
            delivery: t("sample.taskDelivery"),
          })}
          locale={locale}
        >
          <TaskListWidget />
        </DemoContext>
      );
    case "employees":
      return (
        <DemoContext
          endpoint={employees.GET}
          data={employeesDemo({
            carpenter: t("sample.carpenter"),
            shopAssistant: t("sample.shopAssistant"),
            workshop: t("sample.workshop"),
            shop: t("sample.shop"),
          })}
          locale={locale}
        >
          <EmployeeListWidget />
        </DemoContext>
      );
    case "payroll":
      return (
        <DemoContext endpoint={payroll.GET} data={payrollDemo} locale={locale}>
          <PayrollImportListWidget />
        </DemoContext>
      );
    case "salesOrders":
      return (
        <DemoContext
          endpoint={salesOrders.GET}
          data={salesOrdersDemo()}
          locale={locale}
        >
          <SalesOrderListWidget />
        </DemoContext>
      );
    case "contacts":
      return (
        <DemoContext
          endpoint={partners.GET}
          data={contactsDemo()}
          locale={locale}
        >
          <PartnerListWidget field={partners.GET.fields} />
        </DemoContext>
      );
    case "purchasing":
      return (
        <DemoContext
          endpoint={purchaseOrders.GET}
          data={purchasingDemo()}
          locale={locale}
        >
          <OrderListWidget />
        </DemoContext>
      );
    case "contracts":
      return (
        <DemoContext
          endpoint={contracts.GET}
          data={contractsDemo(t("sample.project"))}
          locale={locale}
        >
          <ContractsWidget />
        </DemoContext>
      );
    case "expenses":
      return (
        <DemoContext
          endpoint={expenses.GET}
          data={expensesDemo({
            trip: t("sample.expenseTrip"),
            supplies: t("sample.expenseSupplies"),
          })}
          locale={locale}
        >
          <ExpenseReportListWidget />
        </DemoContext>
      );
    case "tax":
      return (
        <DemoContext endpoint={vatReturn.GET} data={taxDemo()} locale={locale}>
          <VatReturnWidget />
        </DemoContext>
      );
    case "products":
      return (
        <DemoContext
          endpoint={catalog.GET}
          data={productsDemo({
            table: t("sample.productTable"),
            bench: t("sample.productBench"),
            assembly: t("sample.taskDelivery"),
            piece: t("sample.unitPiece"),
            hour: t("sample.unitHour"),
          })}
          locale={locale}
        >
          <CatalogListWidget field={catalog.GET.fields} />
        </DemoContext>
      );
    case "inventory":
      return (
        <DemoContext
          endpoint={stock.GET}
          data={inventoryDemo({
            table: t("sample.productTable"),
            boards: t("sample.stockBoards"),
            warehouse: t("sample.warehouse"),
          })}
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
          data={documentsDemo({
            signed: t("sample.documentSigned"),
            delivery: t("sample.documentDelivery"),
          })}
          locale={locale}
        >
          <AttachmentListWidget />
        </DemoContext>
      );
    case "notifications":
      return (
        <DemoContext
          endpoint={notifications.GET}
          data={notificationsDemo({
            endingTitle: t("sample.notifyEndingTitle"),
            endingBody: t("sample.notifyEndingBody"),
            noticeTitle: t("sample.notifyNoticeTitle"),
            noticeBody: t("sample.notifyNoticeBody"),
          })}
          locale={locale}
        >
          <NotificationsListContainer field={notifications.GET.fields} />
        </DemoContext>
      );
    case "support":
      return (
        <DemoContext
          endpoint={tickets.GET}
          data={supportDemo({
            title: t("sample.ticketTitle"),
            reply: t("sample.ticketReply"),
          })}
          locale={locale}
        >
          <SupportTicketsListWidget field={tickets.GET.fields} />
        </DemoContext>
      );
    case "newsletter":
      return (
        <DemoContext
          endpoint={newsletterRecipients.GET}
          data={newsletterDemo}
          locale={locale}
        >
          <WidgetShell>
            <NewsletterRecipientRows data={newsletterDemo} locale={locale} />
          </WidgetShell>
        </DemoContext>
      );
    case "settings":
      return (
        <DemoContext
          endpoint={company.GET}
          data={settingsDemo()}
          locale={locale}
        >
          <CompanyGetWidget field={company.GET.fields} />
        </DemoContext>
      );
    case "chat":
      return <BusinessDemoChat locale={locale} />;
  }
}

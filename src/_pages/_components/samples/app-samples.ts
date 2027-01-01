import type { DatevResponseOutput } from "@/chart-of-accounts/datev/definition";
import type { ProfitLossResponseOutput } from "@/chart-of-accounts/reports/profit-loss/definition";
import type { CompanyGetResponseOutput } from "@/companies/[companyId]/get/definition";
import type { SupportTicketsListResponseOutput } from "@/contact/tickets/list/definition";
import type { PartnerListResponseOutput } from "@/contacts/partner/list/definition";
import type { ContractsResponse } from "@/contracts/list/definition";
import type { CrmPipelineResponseOutput } from "@/crm/opportunity/list/definition";
import type { AttachmentListResponseOutput } from "@/documents/attachment/list/definition";
import type { ExpenseReportListResponseOutput } from "@/expenses/report/list/definition";
import type { BankListResponse } from "@/finance/bank/list/definition";
import type { PayrollImportListResponseOutput } from "@/finance/payroll-import/list/definition";
import type { EmployeeListResponseOutput } from "@/hr/employee/list/definition";
import type { TimeOffRequestListResponseOutput } from "@/hr/time-off/request/list/definition";
import type { ReplenishmentResponseOutput } from "@/inventory/replenishment/definition";
import type { InventoryStockListGetResponseOutput } from "@/inventory/stock/list/definition";
import type { NewsletterRecipientsOutput } from "@/newsletter/recipients/definition";
import type { NotificationsListGetResponseOutput } from "@/notifications/list/definition";
import type { BillListResponseOutput } from "@/payment/bill/list/definition";
import type { EstimateListResponseOutput } from "@/payment/estimate/list/definition";
import type { InvoiceListResponseOutput } from "@/payment/invoice/list/definition";
import type { PosOrderListResponseOutput } from "@/pos/order/list/definition";
import type { CatalogListGetResponseOutput } from "@/products/catalog/list/definition";
import type { TaskListResponseOutput } from "@/projects/task/list/definition";
import type { TimesheetListResponseOutput } from "@/projects/timesheet/list/definition";
import type { OrderListResponseOutput } from "@/purchasing/order/list/definition";
import type { SalesOrderListResponseOutput } from "@/sales/order/list/definition";
import type { VatReturnResponseOutput } from "@/tax/vat-return/definition";

/** What the server would answer, for each app that has a sample screen. */
export interface AppSamples {
  invoices: InvoiceListResponseOutput;
  bills: BillListResponseOutput;
  bank: BankListResponse;
  reports: ProfitLossResponseOutput;
  crm: CrmPipelineResponseOutput;
  /** Missing where a site does not show the till. */
  pos?: PosOrderListResponseOutput;
  projects: TaskListResponseOutput;
  employees: EmployeeListResponseOutput;
  payroll: PayrollImportListResponseOutput;
  salesOrders: SalesOrderListResponseOutput;
  contacts: PartnerListResponseOutput;
  purchasing: OrderListResponseOutput;
  contracts: ContractsResponse;
  expenses: ExpenseReportListResponseOutput;
  tax: VatReturnResponseOutput;
  products: CatalogListGetResponseOutput;
  inventory: InventoryStockListGetResponseOutput;
  documents: AttachmentListResponseOutput;
  notifications: NotificationsListGetResponseOutput;
  settings: CompanyGetResponseOutput;
  /** Missing where a site has no page that shows them. */
  support?: SupportTicketsListResponseOutput;
  newsletter?: NewsletterRecipientsOutput;
  timesheets?: TimesheetListResponseOutput;
  timeOff?: TimeOffRequestListResponseOutput;
  quotes?: EstimateListResponseOutput;
  taxAdviser?: DatevResponseOutput;
  replenishment?: ReplenishmentResponseOutput;
}

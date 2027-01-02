import { PartnerRoleFilter, PartnerStatusFilter } from "@/contacts/enum";
import get from "@/contacts/partner/[partnerId]/get/definition";
import list, {
  type PartnerListResponseOutput,
} from "@/contacts/partner/list/definition";

import { samplePlace } from "../../samples/place";
import { sumOf } from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";
import { statusOf } from "./bills";

type Partner = PartnerListResponseOutput["partners"][number];
type Workspace = NonNullable<typeof get.GET.types.ResponseOutput.workspace>;

/** All that was sold to or bought from one partner. */
function workspaceOf(
  { records, locale }: SampleCompany,
  { id, name }: Partner,
): Workspace {
  const orders = records.salesOrders.orders.filter(
    ({ partnerName }) => partnerName === name,
  );
  const invoices = records.invoices.invoices.filter(
    ({ customerName }) => customerName === name,
  );
  const bills = records.bills.bills.filter(
    ({ supplierName }) => supplierName === name,
  );
  const { currency } = samplePlace(locale);
  return {
    orderCount: orders.length,
    openByCurrency: [
      { currency, amount: sumOf(invoices.map(({ amountDue }) => amountDue)) },
    ],
    owedByCurrency: [
      {
        currency,
        amount: sumOf(bills.map(({ openAmount }) => openAmount ?? 0)),
      },
    ],
    orders: orders.map((order) => ({
      id: order.id,
      number: order.orderNumber,
      currency: order.currency,
      amount: order.total,
      status: order.status,
      createdAt: order.orderDate,
    })),
    invoices: invoices.map((invoice) => ({
      id: invoice.id,
      number: invoice.invoiceNumber ?? "",
      currency: invoice.currency,
      amount: Number(invoice.amount),
      openAmount: invoice.amountDue,
      overdue: invoice.isOverdue,
      status: invoice.status,
      dueDate: invoice.dueDate,
      createdAt: invoice.createdAt,
    })),
    bills: bills.map((bill) => ({
      id: bill.id,
      number: bill.billNumber,
      currency: bill.currency,
      amount: bill.billTotal,
      openAmount: bill.openAmount ?? 0,
      overdue: bill.isOverdue,
      status: statusOf(bill),
      dueDate: bill.dueDate,
      billDate: bill.billDate,
    })),
    requests: records.crm.opportunities
      .filter(({ partnerId }) => partnerId === id)
      .map((request) => ({
        id: request.id,
        title: request.title,
        stage: request.stageName,
      })),
    mail: [],
  };
}

export const contactAnswers = [
  sampleAnswer(list.GET, ({ records: { contacts } }, { data }) => {
    const { CUSTOMER, VENDOR, USER } = PartnerRoleFilter;
    const partners = contacts.partners.filter(
      (row) =>
        found(data.search, row.name, row.email, row.code, row.city) &&
        (!data.kind || row.kind === data.kind) &&
        (data.role !== CUSTOMER || row.isCustomer) &&
        (data.role !== VENDOR || row.isVendor) &&
        // Nobody of them has a login, a subscription or is archived.
        data.role !== USER &&
        !data.subscription &&
        data.status !== PartnerStatusFilter.ARCHIVED,
    );
    return { ...contacts, total: partners.length, partners };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const { records } = company;
      const partner = records.contacts.partners.find(
        ({ id }) => id === urlPathParams.partnerId,
      );
      if (!partner) {
        return undefined;
      }
      const workspace = workspaceOf(company, partner);
      const record: typeof get.GET.types.ResponseOutput = {
        id: urlPathParams.partnerId,
        companyId: company.companyId,
        kind: partner.kind,
        addressType: partner.addressType,
        companyName: records.settings.name,
        name: partner.name ?? "",
        salutation: null,
        firstName: null,
        lastName: null,
        parentId: partner.parentId,
        parentName: partner.parentName,
        code: partner.code,
        jobTitle: null,
        email: partner.email,
        phone: partner.phone,
        website: null,
        vatNumber: partner.vatNumber,
        taxId: null,
        registrationNumber: null,
        eInvoiceReference: null,
        addressLine1: null,
        addressLine2: null,
        city: partner.city,
        region: null,
        postalCode: null,
        country: partner.country,
        language: null,
        isCustomer: partner.isCustomer,
        isVendor: partner.isVendor,
        defaultCurrency: samplePlace(company.locale).currency,
        customerPaymentTermsDays: partner.customerPaymentTermsDays,
        vendorPaymentTermsDays: null,
        pricelistId: null,
        pricelistName: null,
        customerPaymentTermsId: null,
        customerPaymentTermsName: null,
        vendorPaymentTermsId: null,
        vendorPaymentTermsName: null,
        iban: null,
        bic: null,
        tags: partner.tags,
        notes: null,
        isActive: partner.isActive,
        createdAt: partner.createdAt,
        updatedAt: partner.createdAt,
        supportTickets: [],
        workspace,
        dealCount: workspace.requests.length,
        quoteCount: (records.quotes?.estimates ?? []).filter(
          ({ customerName }) => customerName === partner.name,
        ).length,
        invoiceCount: workspace.invoices.length,
        billCount: workspace.bills.length,
        vendorId: null,
        canEdit: false,
        children: records.contacts.partners
          .filter(({ parentId }) => parentId === partner.id)
          .map((child) => ({
            id: child.id,
            name: child.name ?? "",
            jobTitle: null,
            addressLine1: null,
            addressLine2: null,
            postalCode: null,
            country: child.country,
            kind: child.kind,
            addressType: child.addressType,
            email: child.email,
            phone: child.phone,
            city: child.city,
            isActive: child.isActive,
          })),
      };
      return record;
    }),
  ),
];

import { EstimateStatus, InvoiceStatus } from "@/payment/enum";
import quote from "@/payment/estimate/[estimateId]/get/definition";
import sendQuote from "@/payment/estimate/[estimateId]/send/definition";
import quotes, {
  type EstimateListResponseOutput,
} from "@/payment/estimate/list/definition";
import { ProductType } from "@/products/enum";
import {
  SalesDeliveryKind,
  SalesInvoiceMode,
  SalesInvoiceStatus,
  SalesOrderInvoiceKind,
  SalesOrderStatus,
  SaleStepKind,
  SaleStepStatus,
} from "@/sales/enum";
import get from "@/sales/order/[orderId]/get/definition";
import invoice from "@/sales/order/[orderId]/invoice/definition";
import list, {
  type SalesOrderListResponseOutput,
} from "@/sales/order/list/definition";
import trail from "@/sales/trail/definition";

import {
  EXTRA_FOR_ORDER,
  EXTRA_QUOTE_ID,
  ORDER_INVOICES,
  orderPositions,
  productOf,
} from "../../samples/app-samples";
import type { Good } from "../../samples/books";
import { numbered, numberIn } from "../../samples/numbers";
import {
  fromCatalogue,
  measured,
  onPaper,
  type Position,
  priced,
  sumOf,
  work,
} from "../../samples/pricing";
import type { SampleCompany } from "../company";
import { found, ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";
import { draftInvoice } from "./invoices";

type Order = SalesOrderListResponseOutput["orders"][number];
type Quote = EstimateListResponseOutput["estimates"][number];
type Invoice = SampleCompany["records"]["invoices"]["invoices"][number];
type Step = (typeof trail.GET.types.ResponseOutput)["steps"][number];

/** Which order came from which quote. */
const ORDER_QUOTES: Readonly<Record<number, number>> = {
  218: 331,
  217: 328,
  216: 327,
  215: 326,
  214: 325,
};

function numberOf(company: SampleCompany, { orderNumber }: Order): number {
  return numberIn(company, "order", orderNumber);
}

/** The invoices the visitor made, by order. */
const made = new WeakMap<SampleCompany, Map<string, string>>();

function invoiceOf(company: SampleCompany, order: Order): Invoice | undefined {
  const own = made.get(company)?.get(order.id);
  return company.records.invoices.invoices.find((row) =>
    own
      ? row.id === own
      : row.invoiceSequenceNumber === ORDER_INVOICES[numberOf(company, order)],
  );
}

function quoteOf(company: SampleCompany, order: Order): Quote | undefined {
  const number = ORDER_QUOTES[numberOf(company, order)];
  return company.records.quotes?.estimates.find(
    ({ estimateNumber }) =>
      numberIn(company, "quote", estimateNumber) === number,
  );
}

function orderOf(
  company: SampleCompany,
  { estimateNumber }: Quote,
): Order | undefined {
  return company.records.salesOrders.orders.find(
    (order) =>
      ORDER_QUOTES[numberOf(company, order)] ===
      numberIn(company, "quote", estimateNumber),
  );
}

export function positionsOf(company: SampleCompany, order: Order): Position[] {
  const { shop, books, ledger } = company;
  return orderPositions(shop, books, ledger, numberOf(company, order));
}

/** An order has its quote's lines. A quote nobody took yet has its own work. */
function quotedPositions(company: SampleCompany, row: Quote): Position[] {
  if (row.id === EXTRA_QUOTE_ID) {
    return fromCatalogue(company.shop, company.books.extra, "price");
  }
  const order = orderOf(company, row);
  return order
    ? positionsOf(company, order)
    : work(
        company.shop,
        company.t(
          row.customerName === company.t("names.vogel")
            ? "requests.second"
            : "requests.fourth",
        ),
        row.total,
      );
}

/** From the quote to the invoice, as far as the sale has come. */
function stepsOf(
  company: SampleCompany,
  order: Order,
): Omit<Step, "current">[] {
  const { currency } = order;
  const from = quoteOf(company, order);
  const to = invoiceOf(company, order);
  return [
    ...(from
      ? [
          {
            id: from.id,
            recordId: from.id,
            kind: SaleStepKind.QUOTE,
            name: from.estimateNumber,
            status: SaleStepStatus.ACCEPTED,
            amount: from.total,
            currency,
            date: from.createdAt,
          },
        ]
      : []),
    {
      id: order.id,
      recordId: order.id,
      kind: SaleStepKind.ORDER,
      name: order.orderNumber,
      status:
        order.status === SalesOrderStatus.DELIVERED
          ? SaleStepStatus.DELIVERED
          : SaleStepStatus.CONFIRMED,
      amount: order.total,
      currency,
      date: order.orderDate,
    },
    ...(isDelivered(order)
      ? [
          {
            id: deliveryId(order),
            recordId: order.id,
            kind: SaleStepKind.DELIVERY,
            name: deliveryNumber(company, order),
            status: null,
            amount: null,
            currency: null,
            date: order.commitmentDate,
          },
        ]
      : []),
    ...(to
      ? [
          {
            id: to.id,
            recordId: to.id,
            kind: SaleStepKind.INVOICE,
            name: to.invoiceNumber ?? "",
            status:
              to.status === InvoiceStatus.DRAFT
                ? SaleStepStatus.DRAFT
                : to.status === InvoiceStatus.PAID
                  ? SaleStepStatus.PAID
                  : to.amountPaid > 0
                    ? SaleStepStatus.PARTLY_PAID
                    : SaleStepStatus.UNPAID,
            amount: Number(to.amount),
            currency,
            date: to.invoiceDate,
          },
        ]
      : []),
  ];
}

function deliveryId({ id }: Order): string {
  return `${id.slice(0, -5)}6${id.slice(-4)}`;
}

/** What was handed over. Who lent out a hall delivered nothing. */
function isDelivered({ status, commitmentDate }: Order): boolean {
  return status === SalesOrderStatus.DELIVERED && commitmentDate !== null;
}

function deliveryNumber(company: SampleCompany, order: Order): string {
  return numbered(company, "delivery", numberOf(company, order));
}

export const salesAnswers = [
  sampleAnswer(quotes.GET, ({ records }, { data }) => {
    const estimates = (records.quotes?.estimates ?? []).filter(
      (row) =>
        found(data.search, row.customerName, row.estimateNumber) &&
        (!data.status || row.status === data.status),
    );
    return (
      records.quotes && {
        ...records.quotes,
        total: estimates.length,
        estimates,
      }
    );
  }),

  toLookAt(
    sampleAnswer(quote.GET, (company, { urlPathParams }) => {
      const row = company.records.quotes?.estimates.find(
        ({ id }) => id === urlPathParams.estimateId,
      );
      if (!row) {
        return undefined;
      }
      const { lines, ...sums } = priced(
        company.shop,
        quotedPositions(company, row),
      );
      const order = orderOf(company, row);
      const accepted = row.status === EstimateStatus.ACCEPTED;
      return {
        ...sums,
        id: row.id,
        companyName: row.companyName,
        companyId: company.companyId,
        canManage: row.status === EstimateStatus.DRAFT,
        estimateNumber: row.estimateNumber,
        status: row.status,
        customerId: null,
        customerEmail:
          company.records.contacts.partners.find(
            ({ name }) => name === row.customerName,
          )?.email ?? null,
        customerName: row.customerName,
        orderId: order?.id ?? null,
        currency: row.currency,
        validUntil: row.validUntil,
        title:
          row.id === EXTRA_QUOTE_ID
            ? company.t("extra", {
                order: numbered(company, "order", EXTRA_FOR_ORDER),
              })
            : null,
        notes: null,
        terms: null,
        projectId: null,
        projectName: null,
        invoiceId: null,
        createdAt: row.createdAt,
        updatedAt: row.updatedAt,
        portalAcceptedName: accepted ? row.customerName : null,
        portalAcceptedAt: accepted ? (order?.orderDate ?? null) : null,
        portalDeclineReason: null,
        portalDeclinedAt: null,
        customerLink: null,
        lines: lines.map((line, index) => ({
          ...onPaper(line),
          ...measured(company.shop, line.good),
          productId: productOf(line.good),
          id: `${row.id.slice(0, -2)}8${String(index)}`,
        })),
      };
    }),
    // The one that is not sent yet waits for the visitor.
    ({ records }, { estimateId }) =>
      records.quotes?.estimates.find(({ id }) => id === estimateId)?.status !==
      EstimateStatus.DRAFT,
  ),

  sampleAnswer(sendQuote.POST, (company, { data, urlPathParams }) => {
    const { quotes: offers, settings } = company.records;
    const draft = offers?.estimates.find(
      ({ id, status }) =>
        id === urlPathParams.estimateId && status === EstimateStatus.DRAFT,
    );
    if (!offers || !draft) {
      return undefined;
    }
    company.change({
      quotes: {
        ...offers,
        estimates: offers.estimates.map((row) =>
          row === draft
            ? { ...row, status: EstimateStatus.SENT, updatedAt: new Date() }
            : row,
        ),
      },
    });
    company.finish("extra");
    return {
      success: true,
      message: null,
      viewUrl: `${settings.website ?? ""}/${draft.estimateNumber}`,
      emailedTo: data.emailTo ?? null,
    };
  }),

  sampleAnswer(list.GET, ({ records: { salesOrders } }, { data }) => {
    const orders = salesOrders.orders.filter(
      (row) =>
        found(data.search, row.partnerName, row.orderNumber) &&
        (!data.status || row.status === data.status) &&
        (!data.invoiceStatus || row.invoiceStatus === data.invoiceStatus),
    );
    return { ...salesOrders, total: orders.length, orders };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const order = company.records.salesOrders.orders.find(
        ({ id }) => id === urlPathParams.orderId,
      );
      if (!order) {
        return undefined;
      }
      const { lines, ...sums } = priced(
        company.shop,
        positionsOf(company, order),
      );
      const delivered = order.status === SalesOrderStatus.DELIVERED;
      const bill = invoiceOf(company, order);
      const { partners } = company.records.contacts;
      const city = partners.find(({ id }) => id === order.partnerId)?.city;
      const isStocked = (good: Good | null): boolean =>
        company.records.products.products.some(
          ({ id, type }) =>
            id === productOf(good) && type === ProductType.PHYSICAL,
        );
      // Work and the rent of a hall leave no store.
      const from = lines.some(({ good }) => isStocked(good))
        ? company.t("places.store")
        : null;
      const lineId = (index: number): string =>
        `${order.id.slice(0, -5)}5${String(index).padStart(4, "0")}`;
      return {
        ...sums,
        id: order.id,
        companyId: company.companyId,
        orderNumber: order.orderNumber,
        status: order.status,
        invoiceStatus: order.invoiceStatus,
        partnerId: order.partnerId,
        partnerName: order.partnerName,
        deliveryPartnerId: null,
        shipToName: order.partnerName,
        shipToAddress: city ? [city] : [],
        warehouseId: null,
        warehouseName: from,
        estimateId: quoteOf(company, order)?.id ?? null,
        currency: order.currency,
        orderDate: order.orderDate,
        commitmentDate: order.commitmentDate,
        customerReference: null,
        projectId: null,
        projectName: null,
        paymentTermsDays: 14,
        notes: null,
        canWrite: false,
        canInvoice: order.invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
        lines: lines.map((line) => ({
          ...onPaper(line),
          ...measured(company.shop, line.good),
          productId: productOf(line.good),
          id: lineId(line.sortOrder),
          discountPercent: 0,
          // An order counts without tax.
          lineTotal: line.net,
          quantityDelivered: delivered ? line.quantity : 0,
          quantityInvoiced: bill ? line.quantity : 0,
          quantityReturned: 0,
          stocked: isStocked(line.good),
        })),
        deliveries: isDelivered(order)
          ? [
              {
                id: deliveryId(order),
                kind: SalesDeliveryKind.DELIVERY,
                deliveryNumber: deliveryNumber(company, order),
                deliveredAt: order.commitmentDate ?? order.orderDate,
                warehouseName: from,
                journalEntryId: null,
                notes: null,
                totalCogs: sumOf(
                  lines.map(({ good, quantity }) =>
                    good ? company.books.goods[good].cost * quantity : 0,
                  ),
                ),
                lines: lines.map(({ quantity, sortOrder }) => ({
                  orderLineId: lineId(sortOrder),
                  quantity,
                  unitCost: null,
                })),
              },
            ]
          : [],
        invoices: bill
          ? [
              {
                invoiceId: bill.id,
                kind: SalesOrderInvoiceKind.REGULAR,
                amount: Number(bill.amount),
                invoiceNumber: bill.invoiceNumber ?? null,
                invoiceStatus: bill.status,
                invoiceTotal: Number(bill.amount),
                openAmount:
                  bill.status === InvoiceStatus.DRAFT ? null : bill.amountDue,
                createdAt: bill.createdAt,
              },
            ]
          : [],
        warehouses: [],
      };
    }),
    // What is delivered and not billed yet waits for the visitor.
    ({ records }, { orderId }) => {
      const order = records.salesOrders.orders.find(({ id }) => id === orderId);
      return order?.invoiceStatus !== SalesInvoiceStatus.TO_INVOICE;
    },
  ),

  sampleAnswer(invoice.POST, (company, { data, urlPathParams }) => {
    const { salesOrders } = company.records;
    const order = salesOrders.orders.find(
      ({ id, invoiceStatus }) =>
        id === urlPathParams.orderId &&
        invoiceStatus === SalesInvoiceStatus.TO_INVOICE,
    );
    if (!order) {
      return undefined;
    }
    if (data.mode !== SalesInvoiceMode.DELIVERED) {
      return ONLY_IN_PROGRAM;
    }
    const { id, sums } = draftInvoice(
      company,
      order.partnerName,
      positionsOf(company, order),
      data.dueDate ? new Date(data.dueDate) : undefined,
    );
    const own = made.get(company) ?? new Map<string, string>();
    made.set(company, own.set(order.id, id));
    company.change({
      salesOrders: {
        ...salesOrders,
        orders: salesOrders.orders.map((row) =>
          row === order
            ? { ...row, invoiceStatus: SalesInvoiceStatus.INVOICED }
            : row,
        ),
      },
    });
    return {
      invoice: {
        invoiceId: id,
        kind: SalesOrderInvoiceKind.REGULAR,
        netAmount: sums.subtotal,
        taxAmount: sums.taxAmount,
        total: sums.total,
        lineCount: sums.lines.length,
        invoiceStatus: SalesInvoiceStatus.INVOICED,
      },
    };
  }),

  sampleAnswer(trail.GET, (company, { data }) => {
    const sale = company.records.salesOrders.orders
      .map((order) => stepsOf(company, order))
      .find((steps) => steps.some(({ id }) => id === data.recordId));
    return {
      steps: (sale ?? []).map((step) => ({
        ...step,
        current: step.id === data.recordId,
      })),
    };
  }),
];

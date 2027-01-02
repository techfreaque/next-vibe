import replenishment, {
  type ReplenishmentResponseOutput,
} from "@/inventory/replenishment/definition";
import order from "@/inventory/replenishment/order/definition";
import warehouse from "@/inventory/warehouse/[warehouseId]/get/definition";
import { PurchaseOrderStatus } from "@/purchasing/enum";
import get from "@/purchasing/order/[poId]/get/definition";
import list, {
  type OrderListResponseOutput,
} from "@/purchasing/order/list/definition";

import {
  GOODS,
  PURCHASES,
  vatRate,
  WAREHOUSES,
} from "../../samples/app-samples";
import { sampleCalendar } from "../../samples/calendar";
import { samplePlace } from "../../samples/place";
import type { SampleCompany } from "../company";
import { found, sampleAnswer, toLookAt } from "./answer";

type Proposal = ReplenishmentResponseOutput["rows"][number];
type Order = OrderListResponseOutput["result"][number];
type OrderDetail = (typeof get.GET.types.ResponseOutput)["result"];
type Line = Pick<
  OrderDetail["lines"][number],
  "productId" | "description" | "quantity" | "unitPrice"
>;

/** What the visitor ordered and for which place, by order. */
const drafts = new WeakMap<
  SampleCompany,
  Map<string, { lines: Line[]; warehouseId: string }>
>();

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** The lines of an order with their VAT. */
function priced(
  company: SampleCompany,
  lines: readonly Line[],
): Pick<OrderDetail, "lines" | "subtotal" | "taxAmount" | "total"> {
  const taxRate = vatRate(samplePlace(company.locale));
  const sums = lines.map(({ quantity, unitPrice }) => {
    const net = cents(quantity * unitPrice);
    return { net, taxAmount: cents(net * taxRate) };
  });
  const subtotal = cents(sums.reduce((sum, { net }) => sum + net, 0));
  const taxAmount = cents(sums.reduce((sum, row) => sum + row.taxAmount, 0));
  return {
    subtotal,
    taxAmount,
    total: cents(subtotal + taxAmount),
    lines: lines.map((line, index) => ({
      ...line,
      id: `00000000-0000-4000-8003-${String(index).padStart(12, "0")}`,
      taxRate,
      taxAmount: sums[index]?.taxAmount ?? 0,
      lineTotal: cents((sums[index]?.net ?? 0) + (sums[index]?.taxAmount ?? 0)),
      quantityReceived: 0,
      quantityBilled: 0,
      sortOrder: index,
    })),
  };
}

function linesOf(company: SampleCompany, { id, poNumber }: Order): Line[] {
  return (
    drafts.get(company)?.get(id)?.lines ??
    (PURCHASES[Number(poNumber.slice(2))] ?? []).map(([good, quantity]) => ({
      productId: GOODS[good].id,
      description: company.t(`products.${good}`),
      quantity,
      unitPrice: GOODS[good].cost,
    }))
  );
}

/** One draft for a supplier and a place, as the program writes it. */
function draftOrder(
  company: SampleCompany,
  rows: readonly [Proposal, ...Proposal[]],
): (typeof order.POST.types.ResponseOutput)["orders"][number] {
  const [
    {
      vendorId,
      vendorName,
      warehouseId,
      warehouseName,
      currency,
      expectedDate,
    },
  ] = rows;
  const { purchasing } = company.records;
  const orders = purchasing.result;
  const number =
    Math.max(...orders.map(({ poNumber }) => Number(poNumber.slice(2)))) + 1;
  const poId = `00000000-0000-4000-8000-${String(1200 + number).padStart(12, "0")}`;
  const lines = rows.map((row) => ({
    productId: row.productId,
    description: row.productName,
    quantity: row.suggestedQuantity,
    unitPrice: row.unitPrice ?? 0,
  }));
  const own = drafts.get(company) ?? new Map();
  drafts.set(company, own.set(poId, { lines, warehouseId }));
  const { total } = priced(company, lines);
  const poNumber = `B-${String(number).padStart(4, "0")}`;
  company.change({
    purchasing: {
      ...purchasing,
      result: [
        {
          id: poId,
          poNumber,
          vendorId: vendorId ?? "",
          vendorName: vendorName ?? "",
          status: PurchaseOrderStatus.DRAFT,
          currency: currency ?? samplePlace(company.locale).currency,
          total,
          expectedDeliveryDate: expectedDate
            ? new Date(`${expectedDate}T12:00:00Z`)
            : null,
          createdAt: new Date(),
        },
        ...orders,
      ],
    },
  });
  return {
    poId,
    poNumber,
    vendorName: vendorName ?? "",
    warehouseName,
    lineCount: lines.length,
    total,
    currency: currency ?? samplePlace(company.locale).currency,
  };
}

/** What is on order counts as good as there, so the proposal goes away. */
function putOnOrder(company: SampleCompany, rows: readonly Proposal[]): void {
  const { inventory, replenishment: proposals } = company.records;
  const ids = rows.map(({ id }) => id);
  company.change({
    inventory: {
      ...inventory,
      stockLevels: inventory.stockLevels.map((level) => {
        const row = rows.find(
          ({ productId, warehouseId }) =>
            productId === level.productId && warehouseId === level.warehouseId,
        );
        return row
          ? {
              ...level,
              quantityOnOrder:
                (level.quantityOnOrder ?? 0) + row.suggestedQuantity,
            }
          : level;
      }),
    },
    replenishment: proposals && {
      ...proposals,
      rows: proposals.rows.filter(({ id }) => !ids.includes(id)),
    },
  });
}

export const purchasingAnswers = [
  sampleAnswer(warehouse.GET, ({ companyId, t }, { urlPathParams }) => {
    const { warehouseId: id } = urlPathParams;
    const place = id === WAREHOUSES.van ? "van" : "store";
    const since = new Date(
      `${sampleCalendar().yearsAgo(6, "04-01")}T12:00:00Z`,
    );
    return {
      result: {
        id,
        companyId,
        name: t(`places.${place}`),
        code: place === "van" ? "T1" : "L1",
        address: null,
        isActive: true,
        isDefault: place === "store",
        negativeStockPolicy: "WARN" as const,
        createdAt: since,
        updatedAt: since,
      },
    };
  }),

  sampleAnswer(replenishment.GET, ({ records }, { data }) => {
    const proposals = records.replenishment;
    return (
      proposals && {
        ...proposals,
        canWrite: true,
        rows: proposals.rows.filter(
          (row) =>
            found(data.search, row.productName, row.sku, row.vendorName) &&
            !data.noVendor,
        ),
      }
    );
  }),

  sampleAnswer(order.POST, (company, { data }) => {
    const chosen = data.stockLevelIds ?? [data.stockLevelId];
    const rows = (company.records.replenishment?.rows ?? []).filter(
      ({ id }) => chosen.every((wanted) => !wanted) || chosen.includes(id),
    );
    const places = new Map<string, [Proposal, ...Proposal[]]>();
    for (const row of rows) {
      const key = `${row.vendorId ?? ""}/${row.warehouseId}`;
      const others = places.get(key);
      places.set(key, others ? [...others, row] : [row]);
    }
    const orders = [...places.values()].map((group) =>
      draftOrder(company, group),
    );
    putOnOrder(company, rows);
    if (rows.some(({ productId }) => productId === GOODS.cable.id)) {
      company.finish("cable");
    }
    return { orders, withoutVendor: [] };
  }),

  sampleAnswer(list.GET, ({ records: { purchasing } }, { data }) => {
    const result = purchasing.result.filter(
      (row) =>
        found(data.search, row.poNumber, row.vendorName) &&
        (!data.status || row.status === data.status) &&
        (!data.vendorId || row.vendorId === data.vendorId),
    );
    return { ...purchasing, result };
  }),

  toLookAt(
    sampleAnswer(get.GET, (company, { urlPathParams }) => {
      const row = company.records.purchasing.result.find(
        ({ id }) => id === urlPathParams.poId,
      );
      if (!row) {
        return undefined;
      }
      const sums = priced(company, linesOf(company, row));
      const billed = row.status === PurchaseOrderStatus.BILLED;
      return {
        result: {
          ...sums,
          lines: sums.lines.map((line) => ({
            ...line,
            quantityReceived: billed ? line.quantity : 0,
            quantityBilled: billed ? line.quantity : 0,
          })),
          id: row.id,
          companyId: company.companyId,
          vendorId: row.vendorId,
          vendorName: row.vendorName,
          vendorEmail: null,
          poNumber: row.poNumber,
          status: row.status,
          currency: row.currency,
          expectedDeliveryDate: row.expectedDeliveryDate,
          deliveryWarehouseId:
            drafts.get(company)?.get(row.id)?.warehouseId ?? WAREHOUSES.store,
          notes: null,
          billId: null,
          confirmedAt: null,
          receivedAt: billed ? row.expectedDeliveryDate : null,
          createdAt: row.createdAt,
          updatedAt: row.createdAt,
          receipts: [],
        },
      };
    }),
  ),
];

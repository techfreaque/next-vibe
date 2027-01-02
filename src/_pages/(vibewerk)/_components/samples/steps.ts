import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import type { AppSamples } from "@/_pages/_components/samples/app-samples";
import { EstimateStatus, InvoiceStatus } from "@/payment/enum";

import type { AppKey } from "../app-facts";
import type { Field } from "../fields";
import {
  business,
  CABLE_LINE_ID,
  CARE_CONTRACT_ID,
  GOODS,
  HOURS_DRAFT_ID,
  noon,
  PARTNERS,
  PHONE_CONTRACT_ID,
  REST_LINE_ID,
  VAN_CONTRACT_ID,
  WAREHOUSES,
} from "./app-samples";
import { daysAfter } from "./calendar";
import { companyTexts } from "./company-texts";
import { PAYMENT_TERM } from "./ledger";
import { fromCatalogue, priced, sumOf } from "./pricing";

/** A step on the page of an app. */
export interface AppStep {
  app: AppKey;
  step: number;
}

/**
 * The records a text names, in front of the others. Both keep the order of the
 * list, so that the newest still stands first.
 */
export function withThese<T>(
  list: readonly T[],
  rows: number,
  ...wanted: readonly ((row: T) => boolean)[]
): T[] {
  const named = new Set<T>();
  for (const isWanted of wanted) {
    const row = list.find((other) => !named.has(other) && isWanted(other));
    if (row !== undefined && named.size < rows) {
      named.add(row);
    }
  }
  for (const row of list) {
    if (named.size < rows) {
      named.add(row);
    }
  }
  return [
    ...list.filter((row) => named.has(row)),
    ...list.filter((row) => !named.has(row)),
  ];
}

/** The hours nobody has billed yet, as the draft the program makes of them. */
function hoursDraft(
  all: AppSamples,
  locale: CountryLanguage,
): AppSamples["invoices"]["invoices"] {
  const { shop, calendar, currency, books, company, t } = business(
    "trade",
    locale,
  );
  const [, ...days] = books.hall;
  const { total, lines } = priced(
    shop,
    fromCatalogue(shop, [["hour", sumOf(days)]], "price"),
  );
  const today = noon(calendar.day(-1));
  return [
    {
      ...company,
      id: HOURS_DRAFT_ID,
      invoiceNumber: null,
      invoiceSequenceNumber: null,
      customerId: null,
      customerName: t("names.lindner"),
      currency,
      status: InvoiceStatus.DRAFT,
      amount: total.toFixed(2),
      invoiceDate: today,
      dueDate: noon(daysAfter(calendar.day(-1), PAYMENT_TERM)),
      notes: null,
      lineCount: lines.length,
      amountPaid: 0,
      amountDue: total,
      isOverdue: false,
      createdAt: today,
      updatedAt: today,
    },
    ...all.invoices.invoices,
  ];
}

/** The lists of an app page, in the state its step tells about. */
export function atStep(
  all: AppSamples,
  { app, step }: AppStep,
  rows: number,
  field: Field,
  locale: CountryLanguage,
): AppSamples {
  const t = companyTexts(field, locale);
  const name = (key: keyof typeof PARTNERS): string => t(`names.${key}`);
  const { bank, bills, contacts, contracts, invoices } = all;

  const lines = (...wanted: string[]): AppSamples => ({
    ...all,
    bank: {
      ...bank,
      lines: withThese(
        bank.lines,
        rows,
        ...wanted.map(
          (id) => (row: (typeof bank.lines)[number]) => row.id === id,
        ),
      ),
    },
  });
  const received = (
    ...wanted: ((row: (typeof bills.bills)[number]) => boolean)[]
  ): AppSamples => ({
    ...all,
    bills: { ...bills, bills: withThese(bills.bills, rows, ...wanted) },
  });
  const written = (
    ...wanted: ((row: (typeof invoices.invoices)[number]) => boolean)[]
  ): AppSamples => ({
    ...all,
    invoices: {
      ...invoices,
      invoices: withThese(invoices.invoices, rows, ...wanted),
    },
  });
  const agreed = (...ids: string[]): AppSamples => ({
    ...all,
    contracts: {
      ...contracts,
      contracts: withThese(
        contracts.contracts,
        rows,
        ...ids.map(
          (id) => (row: (typeof contracts.contracts)[number]) => row.id === id,
        ),
      ),
    },
  });
  const ofSupplier =
    (supplier: "kabel" | "licht", isPaid = false) =>
    (row: (typeof bills.bills)[number]): boolean =>
      row.supplierName === name(supplier) && (row.openAmount === 0) === isPaid;

  const key = `${app}.${String(step)}` as const;
  switch (key) {
    case "businessDocuments.0":
      return written(({ isOverdue }) => isOverdue);
    case "businessDocuments.2":
    case "bank.0":
    case "accounting.1":
      return lines(REST_LINE_ID);

    // Each withdrawal with the bill it paid.
    case "bills.2": {
      const suppliers = new Set(bills.bills.map((row) => row.supplierName));
      const isBill = (row: (typeof bank.lines)[number]): boolean =>
        suppliers.has(row.counterparty ?? "");
      return {
        ...all,
        bank: {
          ...bank,
          lines: withThese(
            bank.lines,
            rows,
            ({ id }) => id === CABLE_LINE_ID,
            isBill,
            isBill,
          ),
        },
      };
    }
    case "bank.1":
      return written(
        ({ amountPaid, amountDue }) => amountPaid > 0 && amountDue > 0,
      );
    case "bank.2":
      return received(ofSupplier("kabel", true));
    case "messenger.1":
      return agreed(VAN_CONTRACT_ID);
    case "contracts.0":
      return agreed(PHONE_CONTRACT_ID, VAN_CONTRACT_ID, CARE_CONTRACT_ID);
    case "contracts.2": {
      const care = all.invoices.invoices.filter(
        ({ customerName, lineCount }) =>
          customerName === name("lindner") && lineCount === 1,
      );
      return written(
        ...care.map((row) => (other: typeof row) => other === row),
      );
    }
    case "purchasing.2":
    case "documents.1":
      return received(ofSupplier("kabel"), ofSupplier("licht"));

    // The card was used, its receipt is still missing.
    case "expenses.1": {
      const fuel = bank.lines.find(
        ({ counterparty }) => counterparty === t("fuel"),
      );
      return {
        ...all,
        bank: {
          ...bank,
          lines: withThese(
            bank.lines.map((row) =>
              row === fuel
                ? { ...row, isMatched: false, matchKind: undefined }
                : row,
            ),
            rows,
            ({ id }) => id === fuel?.id,
          ),
        },
      };
    }
    case "expenses.0":
      return {
        ...all,
        expenses: {
          ...all.expenses,
          reports: withThese(
            all.expenses.reports,
            rows,
            ({ title }) => title === t("expenses.diesel"),
            ({ title }) => title === t("expenses.drill"),
            ({ title }) => title === t("expenses.parking"),
          ),
        },
      };
    case "sales.0":
      return {
        ...all,
        quotes: all.quotes && {
          ...all.quotes,
          estimates: withThese(
            all.quotes.estimates,
            rows,
            ({ status }) => status === EstimateStatus.SENT,
            ({ status }) => status === EstimateStatus.ACCEPTED,
            ({ status }) => status === EstimateStatus.SENT,
          ),
        },
      };
    // Who asked first is the one whose visit is planned next.
    case "crm.1":
      return {
        ...all,
        contacts: {
          ...contacts,
          partners: withThese(
            contacts.partners,
            rows,
            ({ id }) => id === PARTNERS.maier,
          ),
        },
      };
    case "crm.2":
      return {
        ...all,
        projects: {
          ...all.projects,
          tasks: withThese(
            all.projects.tasks,
            rows,
            ({ title }) => title === t("tasks.view"),
          ),
        },
      };
    case "contacts.2":
      return written(({ customerName }) => customerName === name("lindner"));
    case "products.0":
      return {
        ...all,
        products: {
          ...all.products,
          products: withThese(
            all.products.products,
            rows,
            ({ id }) => id === GOODS.hour,
            ({ id }) => id === GOODS.socket,
          ),
        },
      };
    case "products.2":
      return {
        ...all,
        inventory: {
          ...all.inventory,
          stockLevels: withThese(
            all.inventory.stockLevels,
            rows,
            ({ productId }) => productId === GOODS.socket,
          ),
        },
      };
    case "inventory.0":
      return {
        ...all,
        inventory: {
          ...all.inventory,
          stockLevels: withThese(
            all.inventory.stockLevels,
            rows,
            ({ warehouseId }) => warehouseId === WAREHOUSES.store,
            ({ warehouseId }) => warehouseId === WAREHOUSES.van,
          ),
        },
      };
    case "projects.2": {
      const drafted = hoursDraft(all, locale);
      return {
        ...all,
        invoices: { ...invoices, invoices: drafted, total: drafted.length },
      };
    }
    default:
      return all;
  }
}

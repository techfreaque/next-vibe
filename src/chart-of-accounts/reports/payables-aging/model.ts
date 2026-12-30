import type { PayablesAgingResponse } from "./definition";

export const agingBuckets = [
  "current",
  "days1to30",
  "days31to60",
  "days61to90",
  "over90",
  "undated",
] as const;

export type AgingBucket = (typeof agingBuckets)[number];

type Supplier = PayablesAgingResponse["approved"]["suppliers"][number];

export function nextPayablesDue(
  suppliers: readonly Pick<Supplier, "supplier" | "bills">[],
  reportDate: string,
): {
  date: string;
  amountCents: number;
  bills: { supplier: string; bill: Supplier["bills"][number] }[];
} | null {
  let date: string | null = null;
  let amountCents = 0;
  const bills: { supplier: string; bill: Supplier["bills"][number] }[] = [];
  for (const { supplier, bills: supplierBills } of suppliers) {
    for (const bill of supplierBills) {
      const { dueDate } = bill;
      if (!dueDate || dueDate < reportDate || bill.amountCents <= 0) {
        continue;
      }
      if (!date || dueDate < date) {
        date = dueDate;
        amountCents = 0;
        bills.length = 0;
      }
      if (dueDate === date) {
        bills.push({ supplier, bill });
        amountCents += bill.amountCents;
      }
    }
  }
  return date ? { date, amountCents, bills } : null;
}

export function billAgingBucket(
  dueDate: Date | null,
  agingDay: number,
): AgingBucket {
  if (!dueDate) {
    return "undated";
  }
  const days =
    (agingDay - Date.parse(dueDate.toISOString().slice(0, 10))) / 86_400_000;
  if (days <= 0) {
    return "current";
  }
  if (days <= 30) {
    return "days1to30";
  }
  if (days <= 60) {
    return "days31to60";
  }
  return days <= 90 ? "days61to90" : "over90";
}

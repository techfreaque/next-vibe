/**
 * Journal source drill-down: one place that knows which document a posting
 * came from and which endpoint opens it.
 *
 * The server resolves `(sourceType, sourceId)` into a `JournalSourceLink`
 * (see `source-link-resolve.ts`, keyed by `journalSourceTargets` below); every
 * ledger view opens it with `openJournalSource`. A new source type is added to
 * `journalSourceTargets`; a new document kind also gets a case in
 * `openJournalSource` and a lookup in the resolver.
 */

import type { UseNavigationStackReturn } from "next-vibe/unified-ui/hooks/use-navigation-stack";
import { z } from "zod";

import { JournalSourceType } from "../enum";

export const journalSourceLinkKinds = [
  "invoice",
  "bill",
  "vendorCredit",
  "expenseReport",
  "salesOrder",
  "purchaseOrder",
  "product",
  "posOrder",
  "posSession",
  "bankStatement",
  "openingBalance",
] as const;

export type JournalSourceLinkKind = (typeof journalSourceLinkKinds)[number];

export const journalSourceLinkSchema = z
  .object({
    kind: z.enum(journalSourceLinkKinds),
    id: z.uuid(),
    companyId: z.uuid().nullable(),
  })
  .nullable();

export type JournalSourceLink = z.output<typeof journalSourceLinkSchema>;

/**
 * How a source id is found. `direct` means the source id is the document id;
 * the other strategies look the id up in the tables a posting writer uses.
 */
export type JournalSourceStrategy =
  | { kind: JournalSourceLinkKind; via: "direct" }
  | { via: "salesDelivery" }
  | { via: "stock" }
  | { via: "bank" };

/** Source type -> how to reach its document. Missing = no document (journal only). */
export const journalSourceTargets: Partial<
  Record<string, JournalSourceStrategy>
> = {
  [JournalSourceType.AR_INVOICE]: { kind: "invoice", via: "direct" },
  [JournalSourceType.AR_PAYMENT]: { kind: "invoice", via: "direct" },
  [JournalSourceType.AR_REFUND]: { kind: "invoice", via: "direct" },
  [JournalSourceType.AP_BILL]: { kind: "bill", via: "direct" },
  [JournalSourceType.AP_PAYMENT]: { kind: "bill", via: "direct" },
  [JournalSourceType.AP_VAT_CORRECTION]: { kind: "bill", via: "direct" },
  [JournalSourceType.AP_CREDIT_NOTE]: { kind: "vendorCredit", via: "direct" },
  [JournalSourceType.AP_CREDIT_REFUND]: { kind: "vendorCredit", via: "direct" },
  [JournalSourceType.EXPENSE_REPORT]: { kind: "expenseReport", via: "direct" },
  [JournalSourceType.EXPENSE_REIMBURSEMENT]: {
    kind: "expenseReport",
    via: "direct",
  },
  [JournalSourceType.POS_ORDER]: { kind: "posOrder", via: "direct" },
  [JournalSourceType.POS_CASH_DIFFERENCE]: {
    kind: "posSession",
    via: "direct",
  },
  [JournalSourceType.OPENING_BALANCE]: {
    kind: "openingBalance",
    via: "direct",
  },
  [JournalSourceType.SALES_DELIVERY]: { via: "salesDelivery" },
  [JournalSourceType.STOCK_MOVEMENT]: { via: "stock" },
  [JournalSourceType.BANK_RECONCILIATION]: { via: "bank" },
};

/** Normalise a stored source type ("AP_BILL" or the full enum key) to the enum key. */
export function journalSourceTypeKey(sourceType: string): string {
  if (sourceType in journalSourceTargets) {
    return sourceType;
  }
  const short = sourceType.split(".").at(-1) ?? sourceType;
  return (
    Object.values(JournalSourceType).find(
      (key) => key.split(".").at(-1) === short,
    ) ?? sourceType
  );
}

/** Open the source document of a posting in the widget navigation stack. */
export function openJournalSource(
  navigation: Pick<UseNavigationStackReturn, "push">,
  link: NonNullable<JournalSourceLink>,
): void {
  const { id } = link;
  void (async (): Promise<void> => {
    switch (link.kind) {
      case "invoice": {
        const def =
          await import("@/payment/invoice/[invoiceId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { invoiceId: id } });
        return;
      }
      case "bill": {
        const def = await import("@/payment/bill/[billId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { billId: id } });
        return;
      }
      case "vendorCredit": {
        const def =
          await import("@/payment/vendor-credit/[creditNoteId]/get/definition");
        navigation.push(def.default.GET, {
          urlPathParams: { creditNoteId: id },
        });
        return;
      }
      case "expenseReport": {
        const def = await import("@/expenses/report/[reportId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { reportId: id } });
        return;
      }
      case "salesOrder": {
        const def = await import("@/sales/order/[orderId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { orderId: id } });
        return;
      }
      case "purchaseOrder": {
        const def = await import("@/purchasing/order/[poId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { poId: id } });
        return;
      }
      case "product": {
        const def =
          await import("@/products/catalog/[productId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { productId: id } });
        return;
      }
      case "posOrder": {
        const def = await import("@/pos/order/[orderId]/get/definition");
        navigation.push(def.default.GET, { urlPathParams: { orderId: id } });
        return;
      }
      case "posSession": {
        const def = await import("@/pos/session/[sessionId]/get/definition");
        navigation.push(def.default.GET, {
          urlPathParams: { sessionId: id },
        });
        return;
      }
      case "bankStatement": {
        const def = await import("@/finance/bank/list/definition");
        navigation.push(def.default.GET, {
          data: {
            companyId: link.companyId ?? undefined,
            statementId: id,
            status: "all",
          },
        });
        return;
      }
      case "openingBalance": {
        const def = await import("@/finance/opening-balance/apply/definition");
        navigation.push(def.default.POST, {});
        return;
      }
    }
  })();
}

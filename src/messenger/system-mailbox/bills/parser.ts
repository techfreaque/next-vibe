export interface SupplierDocument {
  reference: string;
  date: string;
  currency: string;
  grossAmount: string;
  taxAmount: string;
}

export type SupplierReceipt = Omit<SupplierDocument, "taxAmount">;

export type Extraction = { paidInFull?: true } & (
  | { document: SupplierDocument; issue: null }
  | {
      document: null;
      issue: "missingFields" | "conflictingDocuments";
      receipt?: SupplierReceipt;
      taxUndisclosed?: boolean;
      /**
       * The document states its total and shows no tax line at all: either a
       * subtotal equal to the total (Stripe-style invoices) or a plain charge
       * notice. Whether that means zero tax depends on the supplier's seat,
       * which the caller decides.
       */
      noTaxShown?: boolean;
    }
);

const months = [
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "october",
  "november",
  "december",
];

/**
 * A narrow PDF column breaks a date before its year ("December 26," and
 * "2026" on the next line), so the year goes back to its day.
 */
function documentLines(text: string): string[] {
  return text
    .replaceAll(
      /(\p{L}+ \d{1,2},)[ \t]*\r?\n[ \t]*(\d{4})(?=[ \t]*(?:\r?\n|$))/gu,
      "$1 $2",
    )
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);
}

function fieldValues(lines: readonly string[], names: string): string[] {
  const pattern = new RegExp(`^(?:${names})(?:\\s*[:#]\\s*|\\s+|$)(.*)$`, "iu");
  return lines.flatMap((line, index) => {
    const match = pattern.exec(line);
    const value = match && (match[1]?.trim() || lines[index + 1]);
    return value ? [value] : [];
  });
}

function field(lines: readonly string[], names: string): string | undefined {
  return fieldValues(lines, names)[0];
}

const frenchMonths = [
  "janvier",
  "février",
  "mars",
  "avril",
  "mai",
  "juin",
  "juillet",
  "août",
  "septembre",
  "octobre",
  "novembre",
  "décembre",
];

function documentDay(input: string): string | undefined {
  const iso = /^(\d{4})-(\d{2})-(\d{2})$/.exec(input);
  const slash = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(input);
  let year = Number(iso?.[1]);
  let month = Number(iso?.[2]);
  let day = Number(iso?.[3]);
  if (slash) {
    const first = Number(slash[1]);
    const second = Number(slash[2]);
    // The PDF carries no locale for a slash date. Only accept one clear day.
    if (first !== second && first <= 12 && second <= 12) {
      return undefined;
    }
    year = Number(slash[3]);
    month = first > 12 ? second : first;
    day = first > 12 ? first : second;
  } else if (!iso) {
    const american = /^([a-z]+) (\d{1,2}),? (\d{4})$/i.exec(input);
    const international = /^(\d{1,2}) (\p{L}+) (\d{4})$/iu.exec(input);
    const label = (american?.[1] ?? international?.[2])?.toLowerCase();
    if (!label) {
      return undefined;
    }
    const english = months.findIndex(
      (value) => value === label || value.slice(0, 3) === label,
    );
    month = (english >= 0 ? english : frenchMonths.indexOf(label)) + 1;
    day = Number(american?.[2] ?? international?.[1]);
    year = Number(american?.[3] ?? international?.[3]);
  }
  if (
    !(
      year >= 1900 &&
      year <= 2100 &&
      month >= 1 &&
      month <= 12 &&
      day >= 1 &&
      day <= 31
    )
  ) {
    return undefined;
  }
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCDate() === day
    ? date.toISOString().slice(0, 10)
    : undefined;
}

function decimal(input: string): string | undefined {
  const western = /^\d{1,3}(?:,\d{3})+(?:\.\d{1,4})?$/.test(input);
  const european = /^\d{1,3}(?:\.\d{3})+,\d{1,4}$/.test(input);
  const normalized = western
    ? input.replaceAll(",", "")
    : european
      ? input.replaceAll(".", "").replace(",", ".")
      : /^\d+,\d{1,2}$/.test(input)
        ? input.replace(",", ".")
        : input;
  if (/^\d{1,3},\d{3}$/.test(input)) {
    return undefined;
  }
  if (!/^\d{1,12}(?:\.\d{1,4})?$/.test(normalized)) {
    return undefined;
  }
  const [whole, fraction = ""] = normalized.split(".");
  return `${whole}.${fraction.padEnd(4, "0")}`;
}

function money(
  input: string,
  knownCurrency?: string,
): { currency: string; amount: string } | undefined {
  const standardized = input.trim().replaceAll(/[\u00a0\u202f]/g, " ");
  const explicit = /(?:^|\s)([A-Z]{3})(?=$|\s)/.exec(standardized)?.[1];
  const symbol = /[€£¥$]/.exec(standardized)?.[0];
  const symbolCurrency =
    symbol === "€" ? "EUR" : symbol === "£" ? "GBP" : undefined;
  const currency = explicit ?? symbolCurrency ?? knownCurrency;
  if (
    !currency ||
    (explicit && symbolCurrency && explicit !== symbolCurrency)
  ) {
    return undefined;
  }
  if (
    symbol === "$" &&
    !["USD", "CAD", "AUD", "NZD", "SGD", "HKD"].includes(currency)
  ) {
    return undefined;
  }
  if (symbol === "¥" && currency !== "JPY" && currency !== "CNY") {
    return undefined;
  }
  const amount = decimal(
    standardized
      .replace(/(?:^|\s)[A-Z]{3}(?=$|\s)/, "")
      .replaceAll(/[€£¥$]/g, "")
      .replaceAll(" ", ""),
  );
  return amount ? { currency, amount } : undefined;
}

export function isFullPaymentStatus(line: string): boolean {
  return (
    /^(?:(?:payment\s+)?status\s*[:-]?\s*)?(?:paid|paid in full)$/i.test(
      line,
    ) || /^paid in full by bank transfer(?:\.\s*(?:thank you\.)?)?$/i.test(line)
  );
}

function settledPaymentTotal(
  lines: readonly string[],
  nativeCurrency?: string,
): ReturnType<typeof money> {
  const [payment, otherPayment] = fieldValues(
    lines,
    "Payment(?=\\s*[:#]|\\s+(?:[A-Z]{3}\\s|[$£€¥0-9])|$)",
  );
  const [balance, otherBalance] = fieldValues(lines, "Balance due");
  if (
    !payment ||
    !balance ||
    otherPayment ||
    otherBalance ||
    !lines.some(isFullPaymentStatus)
  ) {
    return undefined;
  }
  const due = money(balance, nativeCurrency);
  if (due?.amount !== "0.0000") {
    return undefined;
  }
  const gross = money(payment, due.currency);
  return gross?.currency === due.currency ? gross : undefined;
}

function frenchPaidInvoice(
  lines: readonly string[],
  nativeCurrency?: string,
): { receipt: SupplierReceipt; taxAmount?: string } | undefined {
  if (!lines.some((line) => /(?:^|\s)facture acquittée$/iu.test(line))) {
    return undefined;
  }
  const [issue, otherIssue] = lines
    .map((line) =>
      /^([a-z0-9][a-z0-9_/-]{1,79})\s*[/•]\s*émise? le (.+)$/iu.exec(line),
    )
    .filter(Boolean);
  const reference = issue?.[1];
  const rawDate = issue?.[2];
  const date = rawDate && documentDay(rawDate);
  if (!reference || !date || otherIssue) {
    return undefined;
  }
  const [transfer, otherTransfer] = fieldValues(
    lines,
    "Virement reçu le \\d{1,2} \\p{L}+ \\d{4}",
  );
  const embeddedBalances = lines.flatMap((line) => {
    const match = /\breste à payer (.+?)\.?$/iu.exec(line);
    return match?.[1] ? [match[1]] : [];
  });
  const [balance, otherBalance] = embeddedBalances;
  if (!balance || otherBalance || otherTransfer) {
    return undefined;
  }
  const due = money(balance, nativeCurrency);
  const [total, otherTotal] = fieldValues(lines, "Total");
  // A transfer is the invoice total only when the document confirms it
  // received the full payment and explicitly shows a zero balance.
  const fullTransfer = lines.some((line) =>
    /^règlement intégral reçu(?:\.|$)/iu.test(line),
  );
  const rawGross = total ?? (fullTransfer ? transfer : undefined);
  const gross = rawGross && money(rawGross, nativeCurrency);
  const transferred = transfer && money(transfer, nativeCurrency);
  if (
    !gross ||
    (transfer &&
      (!transferred ||
        transferred.currency !== gross.currency ||
        transferred.amount !== gross.amount)) ||
    otherTotal ||
    due?.amount !== "0.0000" ||
    due.currency !== gross.currency ||
    (nativeCurrency && gross.currency !== nativeCurrency) ||
    toUnits(gross.amount) <= BigInt(0)
  ) {
    return undefined;
  }
  const taxValues = lines.flatMap((line) => {
    const match = /\bTVA facturée (.+)$/iu.exec(line);
    return match?.[1] ? [match[1]] : [];
  });
  const [rawTax, otherTax] = taxValues;
  const tax = rawTax && money(rawTax, gross.currency);
  return {
    receipt: {
      reference,
      date,
      currency: gross.currency,
      grossAmount: gross.amount,
    },
    ...(!otherTax &&
    tax &&
    tax.currency === gross.currency &&
    toUnits(tax.amount) <= toUnits(gross.amount)
      ? { taxAmount: tax.amount }
      : {}),
  };
}

function invoiceReceipt(
  lines: readonly string[],
  nativeCurrency?: string,
): SupplierReceipt | undefined {
  const invoice = field(lines, "Invoice (?:number|no\\.?|#)");
  const reference = invoice ?? field(lines, "Receipt (?:number|no\\.?|#)");
  const rawDate =
    field(
      lines,
      "Invoice date|Date issued|Date of issue|Payment date|Paid on",
    ) ?? field(lines, "Date");
  const date = rawDate && documentDay(rawDate);
  const total =
    field(lines, "Grand total|Invoice total|Total paid|Amount paid") ??
    field(lines, "Total");
  const parsedGross = total
    ? money(total, nativeCurrency)
    : settledPaymentTotal(lines, nativeCurrency);
  if (
    !reference ||
    !/^[A-Za-z0-9][A-Za-z0-9_/-]{1,79}$/.test(reference) ||
    !date ||
    !parsedGross ||
    (nativeCurrency && parsedGross.currency !== nativeCurrency) ||
    toUnits(parsedGross.amount) <= BigInt(0)
  ) {
    return undefined;
  }
  return {
    reference,
    date,
    currency: parsedGross.currency,
    grossAmount: parsedGross.amount,
  };
}

function openRouterReceipt(
  lines: readonly string[],
  nativeCurrency?: string,
): SupplierReceipt | undefined {
  // The provider repeats its heading and prints the reference on the same line.
  // The date and gross amount follow their own labels.
  const references = new Set(
    lines.flatMap((line) => {
      const match =
        /^Receipt\b[^#]{0,100}\bReceipt\s+#\s*([A-Z0-9][A-Z0-9_/-]{1,79})$/i.exec(
          line,
        );
      return match?.[1] ? [match[1]] : [];
    }),
  );
  const [reference] = references;
  if (!reference || references.size !== 1) {
    return undefined;
  }
  const paid = field(lines, "Amount paid");
  const gross = paid && money(paid, nativeCurrency);
  const dateValue = field(lines, "Date paid");
  const displayedDate = dateValue?.replace(
    /(?:,\s+|\s+at\s+)\d{1,2}:\d{2}:\d{2}(?:\s+[AP]M)?(?:\s+(?:UTC|GMT|ET|PT|PST|PDT|EST|EDT))?$/i,
    "",
  );
  const date = displayedDate && documentDay(displayedDate);
  if (
    !gross ||
    !date ||
    (nativeCurrency && gross.currency !== nativeCurrency) ||
    BigInt(gross.amount.replace(".", "")) <= BigInt(0)
  ) {
    return undefined;
  }
  return {
    reference,
    date,
    currency: gross.currency,
    grossAmount: gross.amount,
  };
}

const chargedLine =
  /^(?:(?:[$€£¥]\s?|[A-Z]{3}\s)?[\d.,]+(?:\s?[A-Z]{3})?)\s+(?:was|has been)\s+(?:successfully\s+)?charged\b/i;

/**
 * Subscription renewal mails that carry no invoice number ("$10.00 was
 * successfully charged"). The reference is the order or transaction id when
 * the mail shows one, otherwise it is built from the charge day and amount,
 * so the same charge always gets the same identity per supplier.
 */
function chargeNotice(
  lines: readonly string[],
  nativeCurrency: string | undefined,
  mailDate: string | undefined,
): SupplierReceipt | undefined {
  const charged = new Set(
    lines.flatMap((line) => {
      const match = chargedLine.exec(line);
      return match ? [match[0].replace(/\s+(?:was|has been)\s.*$/i, "")] : [];
    }),
  );
  const amountField = field(lines, "Amount charged|Charged amount");
  const [rawAmount, other] = amountField ? [amountField] : [...charged];
  if (!rawAmount || other !== undefined) {
    return undefined;
  }
  const gross = money(rawAmount, nativeCurrency);
  const rawDate = field(lines, "Charged on|Charge date|Order date");
  const date = (rawDate && documentDay(rawDate)) || mailDate;
  if (
    !gross ||
    !date ||
    !documentDay(date) ||
    (nativeCurrency && gross.currency !== nativeCurrency) ||
    toUnits(gross.amount) <= BigInt(0)
  ) {
    return undefined;
  }
  const order = field(
    lines,
    "Order (?:number|id|no\\.?|#)|Transaction (?:id|number)|Reference (?:number|id)",
  );
  const cents = (toUnits(gross.amount) / BigInt(100)).toString();
  const reference =
    order && /^[A-Za-z0-9][A-Za-z0-9_/-]{1,79}$/.test(order)
      ? order
      : `CHG-${date.replaceAll("-", "")}-${gross.currency}${cents}`;
  return {
    reference,
    date,
    currency: gross.currency,
    grossAmount: gross.amount,
  };
}

/** A subtotal line equal to the total, the usual layout of a tax-free invoice. */
function subtotalIsTotal(
  lines: readonly string[],
  receipt: SupplierReceipt,
): boolean {
  const rawSubtotal = field(lines, "Subtotal");
  const subtotal = rawSubtotal && money(rawSubtotal, receipt.currency);
  return Boolean(
    subtotal &&
    subtotal.currency === receipt.currency &&
    subtotal.amount === receipt.grossAmount,
  );
}

/**
 * Stripe receipt layout: a "Summary" block that lists the charged items as
 * "- <item> : <amount>" and then "- Amount paid : <amount>". One item equal
 * to the amount paid, with no tax line, means the price had no tax on it.
 */
function singleSummaryItemIsTotal(
  lines: readonly string[],
  receipt: SupplierReceipt,
): boolean {
  const start = lines.findIndex((line) => /^summary$/i.test(line));
  if (start < 0) {
    return false;
  }
  const items: string[] = [];
  for (const line of lines.slice(start + 1)) {
    const item = /^-\s*(.+?)\s*:\s*(\S.*)$/.exec(line);
    if (!item) {
      if (/^-\s*-?\s*$/.test(line)) {
        continue;
      }
      break;
    }
    if (/^amount paid$/i.test(item[1] ?? "")) {
      break;
    }
    items.push(item[2] ?? "");
  }
  const [only] = items;
  const amount =
    items.length === 1 && only ? money(only, receipt.currency) : undefined;
  return Boolean(
    amount &&
    amount.currency === receipt.currency &&
    amount.amount === receipt.grossAmount,
  );
}

function toUnits(amount: string): bigint {
  return BigInt(amount.replace(".", ""));
}

function documentWithTax(
  lines: readonly string[],
  receipt: SupplierReceipt,
): SupplierDocument | undefined {
  const rawTax = field(
    lines,
    "Total tax|Sales tax|Tax amount|Tax|VAT amount|VAT",
  );
  const tax = rawTax && money(rawTax, receipt.currency);
  if (!tax || tax.currency !== receipt.currency) {
    return undefined;
  }
  if (toUnits(tax.amount) > toUnits(receipt.grossAmount)) {
    return undefined;
  }
  const rawSubtotal = field(lines, "Subtotal");
  const subtotal = rawSubtotal && money(rawSubtotal, receipt.currency);
  if (
    rawSubtotal &&
    (!subtotal ||
      subtotal.currency !== receipt.currency ||
      toUnits(subtotal.amount) + toUnits(tax.amount) !==
        toUnits(receipt.grossAmount))
  ) {
    return undefined;
  }
  return { ...receipt, taxAmount: tax.amount };
}

export function extractSupplierDocument(
  texts: readonly string[],
  nativeCurrency?: string,
  provider?: "openRouter",
  /** Day the mail was sent (YYYY-MM-DD), the charge day of renewal notices. */
  mailDate?: string,
): Extraction {
  const ambiguousFields = [
    "Invoice (?:number|no\\.?|#)",
    "Receipt (?:number|no\\.?|#)",
    "Invoice date|Date issued|Date of issue|Payment date|Paid on|Date paid",
    "Grand total|Invoice total|Total paid|Amount paid",
    "Total(?=\\s*[:#]|\\s+(?:[A-Z]{3}\\s|[$£€¥0-9]))",
    "Total tax|Sales tax|Tax amount|Tax|VAT amount|VAT",
    "Subtotal",
  ];
  let ambiguous = false;
  let hasOpenRouterReceipt = false;
  let paidInFull = false;
  let taxDisclosed = false;
  let noTaxShown = false;
  const receipts: SupplierReceipt[] = [];
  const candidates = texts.flatMap((text) => {
    const lines = documentLines(text);
    if (
      lines.some((line) =>
        /^(?:tax )?(?:credit note|credit memo|refund receipt)\b/i.test(line),
      ) ||
      ambiguousFields.some(
        (names) =>
          new Set(fieldValues(lines, names).map((value) => value.toUpperCase()))
            .size > 1,
      )
    ) {
      ambiguous = true;
      return [];
    }
    const openRouter =
      provider === "openRouter"
        ? openRouterReceipt(lines, nativeCurrency)
        : undefined;
    // Other suppliers that bill through Stripe send the same receipt layout.
    const invoice =
      openRouter ??
      invoiceReceipt(lines, nativeCurrency) ??
      openRouterReceipt(lines, nativeCurrency);
    const frenchInvoice = invoice
      ? undefined
      : frenchPaidInvoice(lines, nativeCurrency);
    const notice =
      invoice || frenchInvoice
        ? undefined
        : chargeNotice(lines, nativeCurrency, mailDate);
    const receipt = invoice ?? frenchInvoice?.receipt ?? notice;
    paidInFull ||= Boolean(frenchInvoice);
    hasOpenRouterReceipt ||= Boolean(openRouter);
    const textDisclosesTax = lines.some((line) =>
      /^(?:total tax|sales tax|tax amount|tax|vat amount|vat|(?:incl\.?|including|plus|\+)\s+(?:vat|tax))(?!\s+(?:id|number|registration)\b)(?:\s|:|#|$)/i.test(
        line,
      ),
    );
    taxDisclosed ||= textDisclosesTax;
    if (receipt) {
      receipts.push(receipt);
      noTaxShown ||=
        !textDisclosesTax &&
        (Boolean(notice) ||
          subtotalIsTotal(lines, receipt) ||
          singleSummaryItemIsTotal(lines, receipt));
    }
    const extracted = frenchInvoice
      ? frenchInvoice.taxAmount && {
          ...frenchInvoice.receipt,
          taxAmount: frenchInvoice.taxAmount,
        }
      : receipt && documentWithTax(lines, receipt);
    return extracted ? [extracted] : [];
  });
  const [first] = candidates;
  const receipt = first ?? receipts[0];
  if (ambiguous) {
    return { document: null, issue: "conflictingDocuments" };
  }
  if (!receipt) {
    return { document: null, issue: "missingFields" };
  }
  const sameReceipt = (candidate: SupplierReceipt): boolean =>
    candidate.reference.toUpperCase() === receipt.reference.toUpperCase() &&
    candidate.date === receipt.date &&
    candidate.currency === receipt.currency &&
    candidate.grossAmount === receipt.grossAmount;
  if (
    receipts.some((candidate) => !sameReceipt(candidate)) ||
    candidates.some(
      (candidate) =>
        !sameReceipt(candidate) || candidate.taxAmount !== first?.taxAmount,
    )
  ) {
    return { document: null, issue: "conflictingDocuments" };
  }
  const paymentStatus: Pick<Extraction, "paidInFull"> = paidInFull
    ? { paidInFull: true }
    : {};
  return first
    ? { document: first, issue: null, ...paymentStatus }
    : {
        document: null,
        issue: "missingFields",
        receipt,
        ...paymentStatus,
        ...(hasOpenRouterReceipt && !taxDisclosed
          ? { taxUndisclosed: true }
          : {}),
        ...(noTaxShown && !taxDisclosed ? { noTaxShown: true } : {}),
      };
}

/** Which DATEV account an account of the company goes to. */

import { AccountSubtype } from "../enum";
import type { DatevAutomatic } from "../templates/datev";
import { DATEV_AUTOMATIC, datevPosting } from "../templates/datev";

export type DatevChart = keyof typeof datevPosting;

/**
 * The first German chart used numbers of its own. Listed are the accounts
 * with one clear counterpart in SKR03; the company is asked for the others.
 */
const FIRST_CHART: Readonly<Record<string, string>> = {
  "0490": "0410",
  "0800": "0800",
  "0860": "0860",
  "1000": "1000",
  "1200": "1200",
  "1400": "1400",
  "1510": "1510",
  "1576": "1576",
  "1577": "1571",
  "1600": "1600",
  "1710": "1710",
  "1740": "1770",
  "1741": "1771",
  "1780": "1780",
  "3730": "3730",
  "3980": "3980",
  "4000": "8400",
  "4300": "8300",
  "5000": "3200",
  "6000": "4100",
  "6010": "4130",
  "7000": "4210",
  "7310": "4920",
  "7600": "4900",
  "7685": "4320",
  "7686": "2200",
  "7690": "2100",
};

/** The number without leading zeros, as DATEV writes it. */
export const plainNumber = (code: string): string =>
  code.replace(/^0+(?=\d)/u, "");

/**
 * The DATEV account with four digits. Null when the company has to say it.
 * `own` is what the company entered.
 */
export function datevAccountOf(
  account: { code: string; own: string | null; fromTemplate: boolean },
  chart: { key: DatevChart; first: boolean },
): string | null {
  if (account.own) {
    return account.own;
  }
  if (chart.first) {
    return account.fromTemplate ? (FIRST_CHART[account.code] ?? null) : null;
  }
  return /^\d{4}$/u.test(account.code) ? account.code : null;
}

const taxAccounts = Object.fromEntries(
  (["DE_SKR03", "DE_SKR04"] as const).map((key) => {
    const { sales, purchases, defaults } = datevPosting[key];
    const known = new Map<
      string,
      { side: DatevAutomatic["side"]; rate?: number }
    >();
    for (const { rate, tax } of sales) {
      if (tax) {
        known.set(tax, { side: "sales", rate });
      }
    }
    for (const { rate, tax } of purchases) {
      known.set(tax, { side: "purchases", rate });
    }
    const collected = defaults[AccountSubtype.VAT_PAYABLE];
    const deducted = defaults[AccountSubtype.VAT_RECEIVABLE];
    if (collected) {
      known.set(collected, { side: "sales" });
    }
    if (deducted) {
      known.set(deducted, { side: "purchases" });
    }
    return [key, known] as const;
  }),
);

/** What DATEV does with the account by itself. */
export function accountFunction(
  chart: DatevChart,
  account: string,
): {
  automatic?: DatevAutomatic;
  tax?: { side: DatevAutomatic["side"]; rate?: number };
} {
  return {
    automatic: DATEV_AUTOMATIC[chart].get(account),
    tax: taxAccounts[chart]?.get(account),
  };
}

import {
  type ChartTemplate,
  countryCharts,
  DATEV_CHARTS,
  getCountryProfile,
} from "@/tax/compliance/profiles";

import { AccountType } from "../enum";
import { CHART_POSTING } from "../templates/nodes";
import { directProfileIds } from "./model";

/**
 * A chart with dedicated technical opening, closing and profit-and-loss
 * accounts (the Slovak 701/702/710 procedure).
 */
export interface TechnicalYearEndProfile {
  style: "technical";
  id: string;
  verifiedFrom: string;
  verifiedThrough: string;
  currency: string;
  templateCountry: string;
  technical: { opening: string; closing: string; profitLoss: string };
  resultPending: string;
  retainedProfit: string;
  retainedLoss: string;
  currentTaxExpense: string;
  currentTaxPayable: string;
  incomeTaxExpenses: readonly string[];
  exceptionalAccounts: string[];
}

/**
 * A chart without technical closing accounts. Income and expense close
 * straight into the year's result account; the balance accounts are zeroed by
 * one compound closing journal and carried by one compound opening journal,
 * with the result moved to the carry-forward account. Both compound journals
 * pair real accounts only, so no technical node is needed in the template.
 */
export interface DirectYearEndProfile {
  style: "direct";
  id: string;
  verifiedFrom: string;
  verifiedThrough: string;
  /** null: any functional currency (the generic chart). */
  currency: string | null;
  templateCountry: string;
  /**
   * Not certified statutory work: the account mapping and the procedure wait
   * for an accountant's review in this jurisdiction.
   */
  review: "pendingAccountantReview";
  /** Equity account that receives the closed income and expense. */
  resultAccount: string;
  /** Equity account that holds the result in the next year's opening. */
  carryForwardAccount: string;
  /** Exact account codes whose turnover is income tax. */
  incomeTaxExpenses: readonly string[];
}

export type YearEndProfile = TechnicalYearEndProfile | DirectYearEndProfile;

/**
 * MF SR 23054/2002-92 §§ 3–4, 7–10, 52, 84 and Appendix 1.
 * https://www.financnasprava.sk/_img/pfsedit/Dokumenty_PFS/Zverejnovanie_dok/Sprievodca/Postupy_uct/2026/2026.01.16_opatrenie_MFSR_23054_2002_92.pdf
 * https://www.financnasprava.sk/_img/pfsedit/Dokumenty_PFS/Zverejnovanie_dok/Sprievodca/Postupy_uct/2025/2025.02.12_opatr_MFSR_23054_2002_92.pdf
 * Accounting Act 431/2002 §§ 3, 4, 16, 24 and 29–30.
 * https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2002/431/20260601
 */
const slovakCorporate: TechnicalYearEndProfile = {
  style: "technical",
  id: "SK_CORPORATE_DOUBLE_ENTRY_2025_2026",
  verifiedFrom: "2025-01-01",
  verifiedThrough: "2026-12-31",
  currency: "EUR",
  templateCountry: "SK",
  technical: { opening: "701", closing: "702", profitLoss: "710" },
  resultPending: "431",
  retainedProfit: "428",
  retainedLoss: "429",
  currentTaxExpense: "591",
  currentTaxPayable: "341",
  incomeTaxExpenses: ["591", "592", "595"],
  // Section 7(4)(c) uses a separate disposition for sole traders.
  exceptionalAccounts: ["491"],
};

/**
 * Germany, HGB, SKR03 template in this repository (country "DE").
 * HGB § 242 (annual accounts), § 252 (1) no. 1 (the opening balance equals the
 * prior closing balance), § 266 (3) A IV-V (Gewinnvortrag/Verlustvortrag,
 * Jahresüberschuss/Jahresfehlbetrag), § 275 (2) no. 14 (taxes on income).
 * https://www.gesetze-im-internet.de/hgb/__252.html
 * https://www.gesetze-im-internet.de/hgb/__266.html
 * https://www.gesetze-im-internet.de/hgb/__275.html
 * PENDING ACCOUNTANT REVIEW. Our template has no 9000 Saldenvorträge,
 * so the opening pairs real accounts. 0868 is named "Jahresüberschuss /
 * Jahresfehlbetrag" in our template (DATEV SKR03 uses 0868 for
 * "Verlustvortrag vor Verwendung"). The result is carried to 0860
 * Gewinnvortrag pending the shareholders' appropriation resolution.
 */
const germanyHgb: DirectYearEndProfile = {
  style: "direct",
  id: directProfileIds.DE,
  verifiedFrom: "2025-01-01",
  verifiedThrough: "2026-12-31",
  currency: "EUR",
  templateCountry: "DE",
  review: "pendingAccountantReview",
  resultAccount: "0868",
  carryForwardAccount: "0860",
  incomeTaxExpenses: ["7685", "7686"],
};

/**
 * Austria, UGB, ÖKR template in this repository (country "AT").
 * UGB § 193 (annual accounts), § 201 (2) (the opening balance equals the prior
 * closing balance), § 224 (3) A IV (Bilanzgewinn/Bilanzverlust, davon
 * Gewinnvortrag/Verlustvortrag), § 231 (income statement).
 * https://www.ris.bka.gv.at/GeltendeFassung.wxe?Abfrage=Bundesnormen&Gesetzesnummer=10001702
 * PENDING ACCOUNTANT REVIEW. Our template has no class 9 opening, closing or
 * profit-and-loss accounts (9800/9850/9890) and puts equity in class 3. It
 * has one result account, 3700 Bilanzgewinn/Bilanzverlust, so the result is
 * closed into it and carried in it (Bilanzgewinn includes Gewinnvortrag).
 * The template has no Körperschaftsteuer account, so no income tax is split
 * out.
 */
const austriaUgb: DirectYearEndProfile = {
  style: "direct",
  id: directProfileIds.AT,
  verifiedFrom: "2025-01-01",
  verifiedThrough: "2026-12-31",
  currency: "EUR",
  templateCountry: "AT",
  review: "pendingAccountantReview",
  resultAccount: "3700",
  carryForwardAccount: "3700",
  incomeTaxExpenses: [],
};

/**
 * Generic IFRS-style template (country "XX"), used for every country without
 * its own chart. IAS 1.54(r) and 1.106 (equity and its reconciliation). This is
 * a bookkeeping convention, not a statutory procedure of any one country.
 * https://www.ifrs.org/issued-standards/list-of-standards/ias-1-presentation-of-financial-statements/
 * PENDING ACCOUNTANT REVIEW. 5700 "Tax Expense" is the template's only tax
 * expense account; confirm it holds income tax only.
 */
const genericIfrs: DirectYearEndProfile = {
  style: "direct",
  id: directProfileIds.XX,
  verifiedFrom: "2025-01-01",
  verifiedThrough: "2026-12-31",
  currency: null,
  templateCountry: "XX",
  review: "pendingAccountantReview",
  resultAccount: "3300",
  carryForwardAccount: "3200",
  incomeTaxExpenses: ["5700"],
};

/**
 * The DATEV charts have no account for the year's result: it is carried to
 * "Gewinnvortrag vor Verwendung" until the shareholders decide.
 */
const germanyDatev = DATEV_CHARTS.flatMap((chart): DirectYearEndProfile[] => {
  const accounts = CHART_POSTING[chart]?.yearEnd;
  return accounts
    ? [
        {
          ...germanyHgb,
          templateCountry: chart,
          resultAccount: accounts.result,
          carryForwardAccount: accounts.carryForward,
          incomeTaxExpenses: accounts.incomeTaxes,
        },
      ]
    : [];
});

export const directYearEndProfiles: readonly DirectYearEndProfile[] = [
  germanyHgb,
  ...germanyDatev,
  austriaUgb,
  genericIfrs,
];

export function yearEndProfile(
  country: string | null,
  from: string,
  through: string,
  /** The chart the company has; a company without one gets its country's. */
  chart?: ChartTemplate,
): YearEndProfile | undefined {
  const profile = getCountryProfile(country ?? undefined);
  if (profile.country === "SK") {
    return from >= slovakCorporate.verifiedFrom &&
      through <= slovakCorporate.verifiedThrough
      ? slovakCorporate
      : undefined;
  }
  return directYearEndProfiles.find(
    (candidate) =>
      candidate.templateCountry ===
        (chart && countryCharts(profile).includes(chart)
          ? chart
          : profile.country) &&
      from >= candidate.verifiedFrom &&
      through <= candidate.verifiedThrough,
  );
}

export function syntheticAccount(code: string): string | undefined {
  return /^([0-9]{3})(?:[./-]?[0-9]+)?$/u.exec(code)?.[1];
}

export function classifyAccount(
  profile: TechnicalYearEndProfile,
  code: string,
  type: (typeof AccountType)[keyof typeof AccountType],
): "balance" | "nominal" | "technical" | null {
  const synthetic = syntheticAccount(code);
  if (
    !synthetic ||
    profile.exceptionalAccounts.includes(synthetic) ||
    synthetic.startsWith("69") ||
    (synthetic.startsWith("59") &&
      !profile.incomeTaxExpenses.includes(synthetic))
  ) {
    return null;
  }
  if (Object.values(profile.technical).includes(synthetic)) {
    return "technical";
  }
  if (synthetic.startsWith("5")) {
    return type === AccountType.EXPENSE ? "nominal" : null;
  }
  if (synthetic.startsWith("6")) {
    return type === AccountType.REVENUE ? "nominal" : null;
  }
  if (/^[01]/u.test(synthetic)) {
    return type === AccountType.ASSET ? "balance" : null;
  }
  if (/^[234]/u.test(synthetic)) {
    return type === AccountType.ASSET ||
      type === AccountType.LIABILITY ||
      (synthetic.startsWith("4") && type === AccountType.EQUITY)
      ? "balance"
      : null;
  }
  return null;
}

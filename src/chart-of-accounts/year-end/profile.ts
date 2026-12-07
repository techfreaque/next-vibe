import { getCountryProfile } from "@/tax/compliance/profiles";

import { AccountType } from "../enum";

/**
 * MF SR 23054/2002-92 §§ 3–4, 7–10, 52, 84 and Appendix 1.
 * https://www.financnasprava.sk/_img/pfsedit/Dokumenty_PFS/Zverejnovanie_dok/Sprievodca/Postupy_uct/2026/2026.01.16_opatrenie_MFSR_23054_2002_92.pdf
 * https://www.financnasprava.sk/_img/pfsedit/Dokumenty_PFS/Zverejnovanie_dok/Sprievodca/Postupy_uct/2025/2025.02.12_opatr_MFSR_23054_2002_92.pdf
 * Accounting Act 431/2002 §§ 3, 4, 16, 24 and 29–30.
 * https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2002/431/20260601
 */
const slovakCorporate = {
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

export type YearEndProfile = typeof slovakCorporate;

export function yearEndProfile(
  country: string | null,
  from: string,
  through: string,
): YearEndProfile | undefined {
  const profile = getCountryProfile(country ?? undefined);
  return profile.country === "SK" &&
    from >= slovakCorporate.verifiedFrom &&
    through <= slovakCorporate.verifiedThrough
    ? slovakCorporate
    : undefined;
}

export function syntheticAccount(code: string): string | undefined {
  return /^([0-9]{3})(?:[./-]?[0-9]+)?$/u.exec(code)?.[1];
}

export function classifyAccount(
  profile: YearEndProfile,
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

import { expect, test } from "bun:test";

import { AccountSubtype, AccountType } from "../../enum";
import { everydayCosts } from "./everyday-costs";

const cost = (id: string, name: string, subtype: string) => ({
  id, code: id, name, subtype, type: AccountType.EXPENSE,
});
const accounts = [
  cost("5000", "Cost of Goods Sold", AccountSubtype.COGS),
  cost("5200", "Rent", AccountSubtype.RENT),
  cost("5500", "General & Administrative", AccountSubtype.OPEX),
  cost("5700", "Financial Expenses", AccountSubtype.FINANCIAL_EXPENSE),
];

test("everyday words find the account, half typed ones too", () => {
  const german = everydayCosts(accounts, "de-DE");
  expect(german.accountFor("Parken beim Kunden")).toBe("5500");
  expect(german.accountFor("Miete Büro")).toBe("5200");
  expect(german.accountFor("Xyzzy")).toBeUndefined();
  expect(german.suits("5500", "park")).toBe(true);
  expect(german.suits("5200", "Parken")).toBe(false);
  expect(german.matchedExamples("5500", "Reparatur")).toBe("Reparatur, Reinigung");
  expect(german.matchedExamples("5200", "Reparatur")).toBeUndefined();
  expect(german.describedExamples("5500", "Reparatur der Kassenschublade")).toBe("Reparatur, Reinigung");
  expect(german.describedExamples("5500", "Druckerpapier")).toBe("Büromaterial, Porto");
  expect(german.examplesOf("5500", 1)).toBe("Büromaterial, Porto");
  expect(german.examplesOf("5500")).toContain("Parken");
  expect(german.generalAccount).toBe("5500");
});

test("every language names something for the general account", () => {
  for (const locale of ["en-US", "de-DE", "pl-PL", "es-ES", "fr-FR", "it-IT", "sk-SK", "hi-IN", "id-ID", "pt-BR"] as const) {
    expect(everydayCosts(accounts, locale).examplesOf("5500")).toBeTruthy();
  }
});

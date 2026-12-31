import { describe, expect, it } from "bun:test";

import {
  formatCreditColumn,
  formatCreditRounded,
  formatCreditSigned,
} from "./credit-money";
import { priceLocaleFor } from "./price-locale";
import {
  formatPriceLabel,
  ProductIds,
  productsRepository,
} from "./repository-client";

describe("priceLocaleFor", () => {
  const currencyAt = (locale: Parameters<typeof priceLocaleFor>[0]): string =>
    productsRepository.getProduct(ProductIds.SUBSCRIPTION, locale).currency;

  it("keeps the language and takes the currency of the account", () => {
    const german = priceLocaleFor("de-DE", "USD");
    expect(german.startsWith("de-")).toBe(true);
    expect(currencyAt(german)).toBe("USD");
    const english = priceLocaleFor("en-US", "eur");
    expect(english.startsWith("en-")).toBe(true);
    expect(currencyAt(english)).toBe("EUR");
  });

  it("leaves the page alone without an account currency or a known one", () => {
    expect(priceLocaleFor("de-DE", null)).toBe("de-DE");
    expect(priceLocaleFor("de-DE", "EUR")).toBe("de-DE");
    expect(priceLocaleFor("de-DE", "CHF")).toBe("de-DE");
  });
});

describe("numbers for reading", () => {
  it("separates thousands and shows cents only where there are any", () => {
    expect(formatPriceLabel(1100, "USD", "en-US")).toBe("$1,100");
    expect(formatPriceLabel(18.33, "USD", "en-US")).toBe("$18.33");
    expect(formatPriceLabel(1100, "EUR", "de-DE")).toBe("1.100\u00a0€");
    expect(formatPriceLabel(8, "USD", "de-DE")).toBe("8\u00a0$");
  });

  it("rounds credits to two decimals and never shows a cost as zero", () => {
    expect(formatCreditRounded(2050.12831, "en-US")).toBe("2,050.13");
    expect(formatCreditRounded(0.000131, "en-US")).toBe("< 0.01");
    expect(formatCreditRounded(0.01, "en-US")).toBe("0.01");
    expect(formatCreditRounded(0, "en-US")).toBe("0");
  });

  it("gives every figure of a column two decimals and every entry its sign", () => {
    expect(formatCreditColumn(1402.6, "en-US")).toBe("1,402.60");
    expect(formatCreditColumn(0.1, "de-DE")).toBe("0,10");
    expect(formatCreditColumn(0.0001, "en-US")).toBe("< 0.01");
    expect(formatCreditSigned(-0.31, "en-US")).toBe("-0.31");
    expect(formatCreditSigned(500, "en-US")).toBe("+500.00");
    expect(formatCreditSigned(0, "en-US")).toBe("0.00");
  });
});

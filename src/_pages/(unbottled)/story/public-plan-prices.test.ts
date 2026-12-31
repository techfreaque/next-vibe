import { readFileSync } from "node:fs";

import { describe, expect, it } from "bun:test";
import { Glob } from "bun";

import { getSubscriptionTiers } from "@/products/repository-client";

const MONEY_LITERAL =
  /(?:[$€£]\s*\d|\d(?:[.,]\d+)?\s*(?:USD\b|EUR\b|GBP\b|PLN\b|zł\b|[$€£]))/iu;
const SUBSCRIPTION_COPY =
  /(?:^|\/)(?:subscription|help|llms\.txt|uncensored-ai-faq|uncensored-ai-pricing-guide)(?:\/|$)/u;
const NAMED_OWN_PLAN = /\b(?:Starter|Ultra)\b/u;
const OWN_BRAND = /(?:unbottled\.ai|\{\{appName\}\})/iu;

function hasPlanPriceLiteral(file: string, value: string): boolean {
  return (
    MONEY_LITERAL.test(value) &&
    (SUBSCRIPTION_COPY.test(file) ||
      (OWN_BRAND.test(value) && NAMED_OWN_PLAN.test(value)))
  );
}

describe("public plan prices", () => {
  it("rejects handwritten prices in pricing copy", () => {
    const [starter] = getSubscriptionTiers("en-US");
    expect(
      hasPlanPriceLiteral(
        "src/_pages/(shop)/subscription/i18n/en/index.ts",
        `Starter $${starter.price + 1} a month`,
      ),
    ).toBe(true);

    const files = new Glob("src/{_pages,subscription,leads}/**/*.{ts,tsx}");
    const violations: string[] = [];
    for (const file of files.scanSync()) {
      if (/\.(?:test|spec)\./u.test(file)) {
        continue;
      }
      const lines = readFileSync(file, "utf8").split("\n");
      const useCaseCopy = file.includes("/_use-cases/i18n/");
      let inPricingGuide = false;
      for (const [index, line] of lines.entries()) {
        if (useCaseCopy && /^    [a-zA-Z]+: \{/u.test(line)) {
          inPricingGuide = line.startsWith("    pricing: ");
        }
        if (/^\s*(?:\/\/|\/\*|\*)/u.test(line)) {
          continue;
        }
        if (
          hasPlanPriceLiteral(file, line) ||
          (inPricingGuide && MONEY_LITERAL.test(line))
        ) {
          violations.push(`${file}:${index + 1}`);
        }
      }
    }
    expect(violations).toEqual([]);
  });
});

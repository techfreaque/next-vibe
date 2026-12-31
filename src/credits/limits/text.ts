import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { formatCreditAmount } from "@/products/credit-money";

import { LimitWindow } from "./enum";
import type { LimitRequestOutput } from "./fields";
import type { CreditLimitsT } from "./i18n";

/** "Anna asks for 300 credits per day" */
export function asksText(
  t: CreditLimitsT,
  name: string,
  { window, amount }: Pick<LimitRequestOutput, "window" | "amount">,
  locale: CountryLanguage,
): string {
  return t(
    window === LimitWindow.DAY
      ? "request.asksDay"
      : window === LimitWindow.WEEK
        ? "request.asksWeek"
        : "request.asksMonth",
    { name, amount: formatCreditAmount(amount, locale) },
  );
}

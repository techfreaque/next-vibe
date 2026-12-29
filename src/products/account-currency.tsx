"use client";

/**
 * The one currency of a page. An account is billed in the currency of its
 * plan, whatever country the page address names, so every amount on the page
 * asks here instead of deciding for itself.
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import type { Context, JSX, ReactNode } from "react";
import { createContext, useContext, useEffect, useMemo, useState } from "react";

import { priceLocaleFor } from "./price-locale";

interface AccountCurrency {
  currency: string | null;
  /** A fresher read of the account knows better than the page loader. */
  report: (currency: string) => void;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeAccountCurrencyContext: Context<AccountCurrency | null> | undefined;
}

const AccountCurrencyContext = (globalThis.__vibeAccountCurrencyContext ??=
  createContext<AccountCurrency | null>(null));

export function AccountCurrencyProvider({
  currency: loaded,
  children,
}: {
  /** From the page loader; null for guests and accounts that never paid. */
  currency: string | null;
  children: ReactNode;
}): JSX.Element {
  const [reported, report] = useState<string | null>(null);
  const currency = reported ?? loaded;
  const value = useMemo(() => ({ currency, report }), [currency]);
  return (
    <AccountCurrencyContext.Provider value={value}>
      {children}
    </AccountCurrencyContext.Provider>
  );
}

/**
 * The locale to read every price in. `accountCurrency` is for components that
 * read the account themselves: inside a page it corrects the shared value for
 * everyone, elsewhere (the chat) it is the only source.
 */
export function usePriceLocale(
  locale: CountryLanguage,
  accountCurrency?: string | null,
): CountryLanguage {
  const page = useContext(AccountCurrencyContext);
  const report = page?.report;
  useEffect(() => {
    if (accountCurrency) {
      report?.(accountCurrency);
    }
  }, [accountCurrency, report]);
  return priceLocaleFor(locale, page?.currency ?? accountCurrency);
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { loadExternalScript } from "next-vibe/ui/lib/external-script";

/** The part of Whop's browser library we use (docs.whop.com/elements). */
interface WhopElement {
  mount: (selector: string) => void;
}
export interface WhopPayments {
  create: ((
    kind: "payment",
    options: {
      onChange: (change: { complete: boolean }) => void;
      onReady: () => void;
      onError: (error: { message: string; code?: string }) => void;
    },
  ) => WhopElement) &
    ((kind: "branding") => WhopElement);
  createConfirmationToken: (input: {
    billingDetails: { email: string };
  }) => Promise<{ confirmationToken: string }>;
  destroy: () => void;
}
export interface WhopLibrary {
  payments: {
    create: (options: {
      accountId: string;
      plan: string;
      returnUrl: string;
    }) => WhopPayments;
    handleNextAction: (input: { clientSecret: string }) => Promise<{
      status: string;
      redirected: boolean;
      lastPaymentError: { message?: string } | null;
    }>;
  };
}
type WhopElements = (options: {
  environment?: "sandbox";
  locale: string;
  appearance: {
    theme: {
      appearance: "light" | "dark";
      accentColor: "blue";
      grayColor: "slate";
    };
  };
}) => WhopLibrary;

declare global {
  var WhopElements: WhopElements | undefined;
}

const SCRIPT_URL = "https://cdn.whop.com/elements/amber/elements.js";
/** Languages of Whop's fields. The others get English. */
const LOCALES = new Set(["en", "es", "nl", "pt", "de", "it", "fr", "pl"]);

/** Whop's library, or null when the browser could not load it. */
export async function loadWhopElements(): Promise<WhopElements | null> {
  return (await loadExternalScript(SCRIPT_URL, "whop-elements"))
    ? (globalThis.WhopElements ?? null)
    : null;
}

export function whopLocale(locale: CountryLanguage): string {
  const language = locale.split("-")[0];
  return LOCALES.has(language) ? language : "en";
}

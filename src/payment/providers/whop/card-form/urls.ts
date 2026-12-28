import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

/** Our own page for a Whop checkout. */
export function cardFormUrl(
  returnUrl: string,
  locale: CountryLanguage,
  checkoutId: string,
): string {
  return new URL(
    `/${locale}/checkout/${encodeURIComponent(checkoutId)}`,
    returnUrl,
  ).toString();
}

/**
 * Where the buyer lands after paying, with the parameters Whop itself adds
 * when a bank's page sends the buyer back.
 */
export function paidReturnUrl(
  returnUrl: string,
  paymentId: string,
  status: string,
): string {
  const url = new URL(returnUrl);
  url.searchParams.append("payment", paymentId);
  url.searchParams.set("status", status);
  return url.toString();
}

/** Whop's fields return to https addresses, and to http on this machine. */
export function acceptsReturnUrl(returnUrl: string): boolean {
  const { protocol, hostname } = new URL(returnUrl);
  return (
    protocol === "https:" ||
    (protocol === "http:" && ["localhost", "127.0.0.1"].includes(hostname))
  );
}

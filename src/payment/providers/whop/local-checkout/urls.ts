import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

export const LOCAL_WHOP_CHECKOUT_PARAM = "whop_checkout";
const sandboxCheckoutOrigin = "https://sandbox.whop.com";

export function isWhopCheckoutId(value: string): boolean {
  return /^ch_[a-zA-Z0-9]+$/u.test(value);
}

export function isLoopbackCheckoutOrigin(url: URL): boolean {
  return (
    ["http:", "https:"].includes(url.protocol) &&
    ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname)
  );
}

export function whopSandboxCheckoutUrl(id: string): string {
  return `${sandboxCheckoutOrigin}/checkout/${encodeURIComponent(id)}/`;
}

export function localWhopCheckoutPath(
  currentUrl: string,
  checkoutUrl: string,
  locale: CountryLanguage,
): string | null {
  try {
    if (!isLoopbackCheckoutOrigin(new URL(currentUrl))) {
      return null;
    }
    const hosted = new URL(checkoutUrl);
    const id =
      hosted.pathname.split("/").find(isWhopCheckoutId) ??
      hosted.searchParams.get("checkout_configuration_id");
    return hosted.origin === sandboxCheckoutOrigin && id && isWhopCheckoutId(id)
      ? `/${locale}/subscription/overview?${LOCAL_WHOP_CHECKOUT_PARAM}=${id}`
      : null;
  } catch {
    return null;
  }
}

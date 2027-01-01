/** Addresses of the public pages, below the locale. */
export const APPS_PATH = "apps";
export const INDUSTRIES_PATH = "industries";
export const PRICES_PATH = "prices";

/** The page a customer orders the cloud on, below the locale. */
export const ORDER_PATH = "order";

/** Sends a customer to their instance, or to the sign-in page first. */
export const SIGN_IN_PATH = "start";

/** Net prices in euros, as in the approved offer. */
export const prices = {
  currency: "EUR",
  setup: 1500,
  setupHours: 10,
  ourServerMonthly: 190,
  yourServerMonthly: 90,
  hour: 120,
} as const;

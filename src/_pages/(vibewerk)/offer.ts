/** Addresses of the public pages, below the locale. */
export const APPS_PATH = "apps";
export const INDUSTRIES_PATH = "industries";
export const PRICES_PATH = "prices";

/** The page a customer orders the cloud on, below the locale. */
export const ORDER_PATH = "order";

/** Net prices in euros, as in the approved offer. */
export const prices = {
  currency: "EUR",
  setup: 1500,
  setupHours: 10,
  ourServerMonthly: 190,
  yourServerMonthly: 90,
  hour: 120,
} as const;

/** How many people the comparison of prices counts. */
export const COMPARED_PEOPLE = 10;

/** The day both price lists were read. */
export const COMPARED_ON = "2027-01-01";

/**
 * List prices per person and month, billed yearly, for the plans that come
 * closest: accounting, stock and projects, and own apps where the maker has
 * them. `firstYear` is what new customers pay for twelve months.
 */
export const perPerson = [
  {
    name: "Odoo Custom",
    monthly: 44.9,
    firstYear: 35.9,
    source: "https://www.odoo.com/de_DE/pricing",
  },
  {
    name: "weclapp ERP Handel",
    monthly: 175,
    firstYear: 175,
    source: "https://www.weclapp.com/de/preise/",
  },
] as const;

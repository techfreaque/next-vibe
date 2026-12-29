/**
 * Proxy country for a country-code host.
 *
 * Many national sites only accept connections from their own country (prod
 * 2026-12-07: a national .com.tr site refused TCP from 37 check-host nodes in 30+
 * countries and answered only the Turkish node; Scrappey's default pool hung
 * until our deadline, while `proxyCountry: "Turkey"` returned the verified
 * page). The request lane asks Scrappey for an exit in the host's country.
 *
 * Values are Scrappey's case-sensitive `proxyCountry` names
 * (docs.scrappey.com request.get/proxy-country). ccTLDs that are widely sold
 * as generic names (.co, .me, .md, .so, .am, .cm, .sc, ...) are left out on
 * purpose: those hosts are rarely tied to that country.
 */
const CCTLD_PROXY_COUNTRY: Readonly<Record<string, string>> = {
  al: "Albania",
  ar: "Argentina",
  at: "Austria",
  au: "Australia",
  az: "Azerbaijan",
  ba: "BosniaandHerzegovina",
  bd: "Bangladesh",
  be: "Belgium",
  bg: "Bulgaria",
  bh: "Bahrain",
  br: "Brazil",
  by: "Belarus",
  ca: "Canada",
  ch: "Switzerland",
  cl: "Chile",
  cn: "China",
  cr: "CostaRica",
  cy: "Cyprus",
  cz: "Czechia",
  de: "Germany",
  dk: "Denmark",
  do: "DominicanRepublic",
  dz: "Algeria",
  ec: "Ecuador",
  ee: "Estonia",
  eg: "Egypt",
  es: "Spain",
  et: "Ethiopia",
  fi: "Finland",
  fr: "France",
  ge: "Georgia",
  gh: "Ghana",
  gr: "Greece",
  gt: "Guatemala",
  hk: "HongKong",
  hr: "Croatia",
  hu: "Hungary",
  id: "Indonesia",
  ie: "Ireland",
  il: "Israel",
  in: "India",
  iq: "Iraq",
  ir: "Iran",
  it: "Italy",
  jm: "Jamaica",
  jo: "HashemiteKingdomofJordan",
  jp: "Japan",
  ke: "Kenya",
  kh: "Cambodia",
  kr: "SouthKorea",
  kw: "Kuwait",
  kz: "Kazakhstan",
  lk: "SriLanka",
  lt: "RepublicofLithuania",
  lu: "Luxembourg",
  lv: "Latvia",
  ma: "Morocco",
  mk: "Macedonia",
  mn: "Mongolia",
  mx: "Mexico",
  my: "Malaysia",
  mz: "Mozambique",
  ng: "Nigeria",
  nl: "Netherlands",
  no: "Norway",
  np: "Nepal",
  nz: "NewZealand",
  om: "Oman",
  pa: "Panama",
  pe: "Peru",
  ph: "Philippines",
  pk: "Pakistan",
  pl: "Poland",
  pr: "PuertoRico",
  ps: "Palestine",
  pt: "Portugal",
  py: "Paraguay",
  qa: "Qatar",
  ro: "Romania",
  rs: "Serbia",
  ru: "Russia",
  sa: "SaudiArabia",
  se: "Sweden",
  sg: "Singapore",
  si: "Slovenia",
  sk: "Slovakia",
  sn: "Senegal",
  sv: "ElSalvador",
  th: "Thailand",
  tn: "Tunisia",
  tr: "Turkey",
  tw: "Taiwan",
  ua: "Ukraine",
  ug: "Uganda",
  uk: "UnitedKingdom",
  uz: "Uzbekistan",
  ve: "Venezuela",
  vn: "Vietnam",
  za: "SouthAfrica",
  zm: "Zambia",
};

/** Scrappey `proxyCountry` for the host's country-code TLD, if any. */
export function proxyCountryForHost(hostname: string): string | undefined {
  const tld = hostname.toLowerCase().replace(/\.$/, "").split(".").at(-1);
  return tld && Object.hasOwn(CCTLD_PROXY_COUNTRY, tld)
    ? CCTLD_PROXY_COUNTRY[tld]
    : undefined;
}

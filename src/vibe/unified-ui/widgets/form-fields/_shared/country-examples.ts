/**
 * One example address per country, for the empty fields of every form. The
 * postcode and the VAT id of the same country stand with their checks.
 */
interface CountryExample {
  street: string;
  city: string;
  region?: string;
  phone: string;
  taxId?: string;
  registration?: string;
}

export const COUNTRY_EXAMPLES: Readonly<Record<string, CountryExample>> = {
  AT: {
    street: "Hauptstraße 12",
    city: "Wien",
    region: "Wien",
    phone: "+43 1 2345678",
    taxId: "12-345/6789",
    registration: "FN 123456a",
  },
  AU: {
    street: "12 George Street",
    city: "Sydney",
    region: "New South Wales",
    phone: "+61 2 5550 0100",
  },
  BE: { street: "Rue Haute 12", city: "Bruxelles", phone: "+32 2 123 45 67" },
  BG: { street: "ul. Vitosha 12", city: "Sofia", phone: "+359 2 123 4567" },
  BR: {
    street: "Avenida Paulista 1200",
    city: "São Paulo",
    region: "São Paulo",
    phone: "+55 11 1234-5678",
    taxId: "12.345.678/0001-90",
  },
  CA: {
    street: "12 Main Street",
    city: "Ottawa",
    region: "Ontario",
    phone: "+1 613 555 0100",
  },
  CH: {
    street: "Bahnhofstrasse 12",
    city: "Zürich",
    region: "Zürich",
    phone: "+41 44 123 45 67",
  },
  CZ: {
    street: "Hlavní 12",
    city: "Praha",
    phone: "+420 212 345 678",
    registration: "12345678",
  },
  DE: {
    street: "Hauptstraße 12",
    city: "Berlin",
    region: "Berlin",
    phone: "+49 30 1234567",
    taxId: "30/123/45678",
    registration: "HRB 12345",
  },
  DK: { street: "Hovedgaden 12", city: "København", phone: "+45 32 12 34 56" },
  ES: {
    street: "Calle Mayor 12",
    city: "Madrid",
    region: "Madrid",
    phone: "+34 912 345 678",
    taxId: "B12345678",
  },
  FI: {
    street: "Mannerheimintie 12",
    city: "Helsinki",
    phone: "+358 9 1234 567",
  },
  FR: {
    street: "12 rue de la République",
    city: "Paris",
    region: "Île-de-France",
    phone: "+33 1 23 45 67 89",
    taxId: "1234567890123",
    registration: "123 456 789",
  },
  GB: {
    street: "12 High Street",
    city: "London",
    region: "Greater London",
    phone: "+44 20 7946 0958",
    taxId: "1234567890",
    registration: "01234567",
  },
  HU: { street: "Fő utca 12", city: "Budapest", phone: "+36 1 234 5678" },
  ID: {
    street: "Jalan Merdeka 12",
    city: "Jakarta",
    region: "DKI Jakarta",
    phone: "+62 21 1234 5678",
    taxId: "0123456789012345",
  },
  IN: {
    street: "12 MG Road",
    city: "New Delhi",
    region: "Delhi",
    phone: "+91 98765 43210",
    taxId: "27AAPFU0939F1ZV",
  },
  IT: {
    street: "Via Roma 12",
    city: "Roma",
    region: "Lazio",
    phone: "+39 06 1234 5678",
    taxId: "RSSMRA80A01H501U",
  },
  LU: { street: "Grand-Rue 12", city: "Luxembourg", phone: "+352 12 34 56" },
  NL: { street: "Hoofdstraat 12", city: "Amsterdam", phone: "+31 20 123 4567" },
  NO: { street: "Storgata 12", city: "Oslo", phone: "+47 22 12 34 56" },
  PL: {
    street: "ul. Główna 12",
    city: "Warszawa",
    region: "mazowieckie",
    phone: "+48 22 123 45 67",
    taxId: "5261234567",
    registration: "0000123456",
  },
  PT: {
    street: "Rua Augusta 12",
    city: "Lisboa",
    region: "Lisboa",
    phone: "+351 21 123 4567",
    taxId: "123456789",
  },
  RO: {
    street: "Strada Lungă 12",
    city: "București",
    phone: "+40 21 123 4567",
  },
  SE: { street: "Storgatan 12", city: "Stockholm", phone: "+46 8 123 456 78" },
  SI: {
    street: "Glavna ulica 12",
    city: "Ljubljana",
    phone: "+386 1 234 5678",
  },
  SK: {
    street: "Hlavná 12",
    city: "Bratislava",
    region: "Bratislavský kraj",
    phone: "+421 2 1234 5678",
    taxId: "2020123456",
    registration: "12345678",
  },
  US: {
    street: "12 Main Street",
    city: "New York",
    region: "New York",
    phone: "+1 212 555 0100",
  },
};

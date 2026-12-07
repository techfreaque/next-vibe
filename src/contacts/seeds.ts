/**
 * Contacts seeds
 * Creates demo customer contacts (with one invoice address) for the demo company
 */

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import {
  demoRecordId,
  findDemoCompany,
} from "@/companies/demo-company.repository";

import { contactPartners } from "./db";
import { PartnerAddressType, PartnerKind } from "./enum";

interface DemoCustomer {
  key: string;
  name: string;
  code: string;
  email: string;
  phone: string;
  vatNumber: string | null;
  addressLine1: string;
  postalCode: string;
  city: string;
  country: string;
  defaultCurrency: string;
  customerPaymentTermsDays: number;
  invoiceAddress?: {
    name: string;
    email: string;
    addressLine1: string;
    postalCode: string;
    city: string;
  };
}

const DEMO_CUSTOMERS: DemoCustomer[] = [
  {
    key: "nordhafen",
    name: "Nordhafen Logistik GmbH",
    code: "NORDHAFEN",
    email: "einkauf@nordhafen.example",
    phone: "+49 40 5550100",
    vatNumber: "DE811907980",
    addressLine1: "Kaiweg 12",
    postalCode: "20457",
    city: "Hamburg",
    country: "DE",
    defaultCurrency: "EUR",
    customerPaymentTermsDays: 30,
    invoiceAddress: {
      name: "Nordhafen Buchhaltung",
      email: "rechnungen@nordhafen.example",
      addressLine1: "Postfach 1188",
      postalCode: "20001",
      city: "Hamburg",
    },
  },
  {
    key: "alpenblick",
    name: "Alpenblick Hotels AG",
    code: "ALPENBLICK",
    email: "office@alpenblick.example",
    phone: "+43 512 555020",
    vatNumber: "ATU13585627",
    addressLine1: "Seestraße 4",
    postalCode: "6020",
    city: "Innsbruck",
    country: "AT",
    defaultCurrency: "EUR",
    customerPaymentTermsDays: 14,
  },
  {
    key: "studio-lumen",
    name: "Studio Lumen",
    code: "LUMEN",
    email: "hello@studiolumen.example",
    phone: "+33 1 55 50 03 00",
    vatNumber: null,
    addressLine1: "18 rue des Arts",
    postalCode: "75011",
    city: "Paris",
    country: "FR",
    defaultCurrency: "EUR",
    customerPaymentTermsDays: 30,
  },
  {
    key: "brightway",
    name: "Brightway Retail Ltd",
    code: "BRIGHTWAY",
    email: "accounts@brightway.example",
    phone: "+44 20 5550 0400",
    vatNumber: null,
    addressLine1: "22 Market Street",
    postalCode: "M1 1AA",
    city: "Manchester",
    country: "GB",
    defaultCurrency: "GBP",
    customerPaymentTermsDays: 45,
  },
];

/**
 * Development seed: demo customer contacts for the demo company.
 * Ids are deterministic, so reruns change nothing.
 */
export async function dev(
  logger: EndpointLogger,
  locale: CountryLanguage,
): Promise<void> {
  void locale;
  const company = await findDemoCompany();
  if (!company) {
    logger.warn("Contacts demo requires the demo company");
    return;
  }

  for (const customer of DEMO_CUSTOMERS) {
    const id = demoRecordId(company.id, `contact:${customer.key}`);
    await db
      .insert(contactPartners)
      .values({
        id,
        companyId: company.id,
        kind: PartnerKind.COMPANY,
        name: customer.name,
        code: customer.code,
        email: customer.email,
        phone: customer.phone,
        vatNumber: customer.vatNumber,
        addressLine1: customer.addressLine1,
        postalCode: customer.postalCode,
        city: customer.city,
        country: customer.country,
        isCustomer: true,
        defaultCurrency: customer.defaultCurrency,
        customerPaymentTermsDays: customer.customerPaymentTermsDays,
      })
      .onConflictDoNothing();

    if (customer.invoiceAddress) {
      await db
        .insert(contactPartners)
        .values({
          id: demoRecordId(id, "invoice-address"),
          companyId: company.id,
          kind: PartnerKind.PERSON,
          parentId: id,
          addressType: PartnerAddressType.INVOICE,
          name: customer.invoiceAddress.name,
          email: customer.invoiceAddress.email,
          addressLine1: customer.invoiceAddress.addressLine1,
          postalCode: customer.invoiceAddress.postalCode,
          city: customer.invoiceAddress.city,
          country: customer.country,
        })
        .onConflictDoNothing();
    }
  }
  logger.debug(`Seeded ${DEMO_CUSTOMERS.length} demo customer contacts`);
}

export const priority = 25;

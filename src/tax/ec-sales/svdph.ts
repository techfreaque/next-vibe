import "server-only";

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import { escapeXml } from "@/finance/e-invoice/ubl";

import { VatXmlValidation } from "../vat-return/enum";
import { validateVatFilingXml } from "../vat-return/xml-validation";
import type { EcFilingResponse } from "./definition";
import { type EcSale, groupEcSales } from "./evidence";
import type { EcCategory } from "./profile";

const SVDPH_SCHEMA = {
  file: join(process.cwd(), "src/tax/ec-sales/fixtures/form.471.sk.xsd"),
  rootElement: "dokument",
};
const schemaDigest =
  "d6aececce63af273265732478ef077864cbe2b041e93c07273550ff63d62601e";
const recordsPerPage = 12;
const codeByCategory: Record<EcCategory, string> = {
  goods: "",
  services: "2",
  triangular: "1",
};

export async function loadSlovakSchema(): Promise<typeof SVDPH_SCHEMA | null> {
  // Published with SVDPHv20 by the Slovak Financial Administration:
  // https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.471.sk.xsd
  try {
    const bytes = await readFile(SVDPH_SCHEMA.file);
    return createHash("sha256").update(bytes).digest("hex") === schemaDigest
      ? SVDPH_SCHEMA
      : null;
  } catch {
    return null;
  }
}

export function slovakWholeEuro(cents: number): number {
  const magnitude = Math.floor((Math.abs(cents) + 50) / 100);
  return cents < 0 && magnitude > 0 ? -magnitude : magnitude;
}

function xmlField(
  name: string,
  value: string | number | null | undefined,
): string {
  return `<${name}>${value === null || value === undefined ? "" : escapeXml(String(value))}</${name}>`;
}

interface FilingRow {
  country: string;
  vatNumber: string;
  amount: number;
  code: string;
}

export function originalFilingRows(sales: EcSale[]): {
  rows: FilingRow[];
  needsRoundingReview: boolean;
} {
  const rows: FilingRow[] = [];
  let needsRoundingReview = false;
  for (const { recipientVatId, category, cents } of groupEcSales(sales)) {
    const amount = slovakWholeEuro(cents);
    if (amount === 0) {
      // The authority's instructions use an explicit zero to cancel a row in
      // a supplementary filing. An exact same-period offset has no net row.
      // Reportable cents rounded away still need the accountant's decision.
      needsRoundingReview ||= cents !== 0;
      continue;
    }
    rows.push({
      country: recipientVatId.slice(0, 2),
      vatNumber: recipientVatId.slice(2),
      amount,
      code: codeByCategory[category],
    });
  }
  return { rows, needsRoundingReview };
}

function xmlRow(row?: FilingRow): string {
  return `<zaznam>${xmlField("kodStatu", row?.country)}${xmlField("idCislo", row?.vatNumber)}${xmlField("hodnota", row?.amount)}${xmlField("kod", row?.code)}</zaznam>`;
}

const emptyPartTwo =
  "<zaznamCast2><kodStatu/><idCislo/><idCislo2/><vratenieTovaru/><oprava/></zaznamCast2>";

interface FilingIdentity {
  vatId: string;
  party: EcSale["legal"]["issuer"];
  name: string;
  city: string;
}

export function filingIdentity(sales: EcSale[]): FilingIdentity | null {
  // Use the most recently issued snapshot in the selected VAT registration.
  const source = sales.toSorted(
    (a, b) =>
      b.legal.issueDate.localeCompare(a.legal.issueDate) ||
      a.document.invoiceId.localeCompare(b.document.invoiceId),
  )[0];
  const party = source?.legal.issuer;
  const name = party?.name.trim();
  const city = party?.city?.trim();
  return source && party && name && city
    ? { vatId: source.issuerVatId, party, name, city }
    : null;
}

interface SlovakFilingInput {
  sales: EcSale[];
  period: { year: number; month?: number; quarter?: number };
  preparedOn: string;
}

export function buildSlovakFilingXml({
  sales,
  period,
  preparedOn,
}: SlovakFilingInput): string | null {
  const identity = filingIdentity(sales);
  if (
    !identity ||
    sales.some(
      (sale) => sale.currency !== "EUR" || sale.issuerVatId !== identity.vatId,
    )
  ) {
    return null;
  }
  const { vatId, party, name, city } = identity;
  const { rows, needsRoundingReview } = originalFilingRows(sales);
  if (!rows.length || needsRoundingReview) {
    return null;
  }
  const total = rows.reduce((sum, { amount }) => sum + amount, 0);
  const pages: string[] = [];
  for (let first = 0; first < rows.length; first += recordsPerPage) {
    const supplies: string[] = [];
    for (let offset = 0; offset < recordsPerPage; offset++) {
      supplies.push(xmlRow(rows[first + offset]));
    }
    pages.push(
      `<strana>${supplies.join("")}${emptyPartTwo.repeat(recordsPerPage)}</strana>`,
    );
  }

  // Street and number are separate on the official form. The issued snapshot
  // has a single free-form street line, so retain it verbatim in the street
  // field and leave the optional number blank.
  const month = period.month ? String(period.month).padStart(2, "0") : "";
  const declarations = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<dokument><hlavicka>",
    `<identifikacneCislo><kodStatu>SK</kodStatu>${xmlField("dic", vatId.slice(2))}</identifikacneCislo>`,
    "<danovyUrad/>",
    "<druhSV><riadny>true</riadny><opravny/><dodatocny/></druhSV>",
    `<obdobie>${xmlField("mesiac", month)}${xmlField("stvrtrok", period.quarter)}${xmlField("rok", period.year)}</obdobie>`,
    `<obchodneMeno>${xmlField("riadok", name)}<riadok/><riadok/><riadok/></obchodneMeno>`,
    `<adresa>${xmlField("ulica", party.addressLine1)}<cislo/>${xmlField("psc", party.postalCode)}${xmlField("obec", city)}${xmlField("tel", party.phone)}${xmlField("email", party.email)}</adresa>`,
    xmlField("celkovaHodnota", total),
    "<konatel/>",
    `<datumVyhlasenia>${xmlField("den", preparedOn.slice(8, 10))}${xmlField("mesiac", preparedOn.slice(5, 7))}${xmlField("rok", preparedOn.slice(0, 4))}</datumVyhlasenia>`,
    "</hlavicka><telo>",
    ...pages,
    "</telo></dokument>",
  ];
  return declarations.join("\n");
}

export async function prepareSlovakFiling(
  input: SlovakFilingInput,
): Promise<EcFilingResponse | null> {
  const schema = await loadSlovakSchema();
  const xml = buildSlovakFilingXml(input);
  if (
    !schema ||
    !xml ||
    (await validateVatFilingXml(xml, schema)) !== VatXmlValidation.VALID
  ) {
    return null;
  }
  const { year, month, quarter } = input.period;
  const part = month ? String(month).padStart(2, "0") : `Q${quarter}`;
  return {
    xml,
    fileName: `SVDPHv20_${year}-${part}.xml`,
    schemaVersion: "SVDPHv20",
  };
}

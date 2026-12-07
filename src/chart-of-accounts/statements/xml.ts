import "server-only";

import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

import type { z } from "zod";

import { VatXmlValidation } from "@/tax/vat-return/enum";
import { validateVatFilingXml } from "@/tax/vat-return/xml-validation";

import type { FiscalRange } from "./ledger";
import type { amountRowSchema } from "./model";
import type { StatementForm, StatementSize } from "./profile";

export interface FilingIdentity {
  name: string;
  taxId: string;
  registrationNumber: string;
  city: string;
  postalCode: string;
  street: string;
  buildingNumber: string;
  registrationReference: string;
  nace: string;
  preparedOn: string;
  approvedOn: string;
}

export function sha256(contents: string | Buffer): string {
  return createHash("sha256").update(contents).digest("hex");
}

function xmlValue(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function field(name: string, value: string | null): string {
  return `<${name}>${value === null ? "" : xmlValue(value)}</${name}>`;
}

function monthYear(date: string): string {
  return field("mesiac", date.slice(5, 7)) + field("rok", date.slice(0, 4));
}

function period(name: string, range: FiscalRange): string {
  return `<${name}><od>${monthYear(range.from)}</od><do>${monthYear(range.through)}</do></${name}>`;
}

function dayMonthYear(date: string): string {
  return date
    ? `${date.slice(8, 10)}.${date.slice(5, 7)}.${date.slice(0, 4)}`
    : "";
}

export function statementXml(
  form: StatementForm,
  size: StatementSize,
  current: FiscalRange,
  previous: FiscalRange,
  identity: FilingIdentity,
  values: z.infer<typeof amountRowSchema>[],
): string {
  const ordinary = form.code === "UZPODv14";
  const { through } = current;
  const classFlags = ordinary
    ? field("mala", size === "small" ? "1" : "0") +
      field("velka", size === "large" ? "1" : "0")
    : "";
  const header = [
    `<datumK>${field("den", through.slice(8, 10))}${monthYear(through)}</datumK>`,
    field("dic", identity.taxId),
    field("ico", identity.registrationNumber),
    `<skNace>${field("k1", identity.nace.slice(0, 2))}${field("k2", identity.nace.slice(3, 5))}${field("k3", identity.nace.slice(6))}</skNace>`,
    `<typUzavierky><riadna>1</riadna><mimoriadna>0</mimoriadna><priebezna>0</priebezna>${classFlags}</typUzavierky>`,
    period("obdobie", current),
    period("bPredObdobie", previous),
    // Notes are separately prepared and attached by the operator. Neither
    // authority XSD embeds the notes themselves.
    "<prilozeneSucasti><suvaha>1</suvaha><vykazZiskovStrat>1</vykazZiskovStrat><poznamky>1</poznamky></prilozeneSucasti>",
    `<uctJednotka><obchMeno>${field("riadok", identity.name)}<riadok/></obchMeno><sidlo>`,
    field("ulica", identity.street),
    field("cislo", identity.buildingNumber),
    field("psc", identity.postalCode),
    field("obec", identity.city),
    `<oznObchodReg>${field("riadok", identity.registrationReference)}<riadok/></oznObchodReg>`,
    "<telefon/><fax/><email/></sidlo></uctJednotka>",
    field("datZostavenia", dayMonthYear(identity.preparedOn)),
    field("datSchvalenia", dayMonthYear(identity.approvedOn)),
  ].join("");

  const section = (
    name: string,
    count: number,
    side: "balance" | "income",
  ): string => {
    const rows = new Map(
      values
        .filter((value) => value.side === side)
        .map((value) => [value.row, value]),
    );
    return `<${name}>${Array.from(Array(count).keys(), (index) => {
      const row = index + 1;
      const rowName = `r${String(row).padStart(ordinary && side === "balance" ? 3 : 2, "0")}`;
      const present = rows.get(row);
      const now = present?.currentWhole ?? null;
      const before = present?.previousWhole ?? null;
      // This verified subset maps only assets without corrections. A balance
      // needing a gross/correction schedule is blocked before serialization.
      const fields =
        ordinary && side === "balance"
          ? row <= 78
            ? field("s1", now) +
              field("s2", null) +
              field("s3", now) +
              field("s4", before)
            : field("s5", now) + field("s6", before)
          : field("s1", now) + field("s2", before);
      return `<${rowName}>${fields}</${rowName}>`;
    }).join("\n")}</${name}>`;
  };

  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    "<dokument>",
    `<hlavicka>${header}</hlavicka>`,
    "<telo>",
    section(form.balanceName, form.balanceRows, "balance"),
    section(form.incomeName, form.incomeRows, "income"),
    "</telo></dokument>",
    "",
  ].join("\n");
}

export async function validateStatementXml(
  xml: string,
  form: StatementForm,
): Promise<boolean> {
  const file = join(
    process.cwd(),
    "src/chart-of-accounts/statements/authority",
    `${form.code}.xsd`,
  );
  try {
    if (sha256(await readFile(file)) !== form.schemaSha256) {
      return false;
    }
    return (
      (await validateVatFilingXml(xml, { file, rootElement: "dokument" })) ===
      VatXmlValidation.VALID
    );
  } catch {
    return false;
  }
}

/**
 * German UStVA (Umsatzsteuer-Voranmeldung) Kennzahlen + draft ELSTER XML
 * and § 19 UStG Kleinunternehmer EÜR (Einnahmenüberschussrechnung) summary.
 *
 * Pure builders; amounts in EUR. Tooling, not tax advice.
 * Direct submission to ELSTER requires ERiC / ElsterOnline authentication;
 * ELSTER documents the year-specific schemas in the ERiC release:
 * https://www.elster.de/eportal/helpGlobal?themaGlobal=ustva_upload
 * Annual VAT worksheet reference:
 * https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_ust_ufa_50_2025
 * Official 2026 form USt 1 A (Kz 21 and 45 are lines 35 and 36), BMF letter of
 * 29 December 2025 "Vordruckmuster USt-Voranmeldung 2026".
 * EÜR worksheet reference:
 * https://www.elster.de/elsterweb/helpGlobal?themaGlobal=help_euer_ufa_77_2026
 */

import { roundToTwoDecimals } from "@/finance/money";

import type { VatFilingLineKey } from "./line-keys";
import type { SalesWithoutVat, VatReportRow } from "./sk-dph";

export interface CountryFilingLine {
  line: string;
  /** Official form wording (or the account name); kept in the CSV export. */
  label: string;
  /** Translation key of the line's meaning; absent for account rows. */
  key?: VatFilingLineKey;
  /** Tax rate in percent for the generic per-rate lines. */
  rate?: number;
  base?: number;
  amount: number;
  isTotal?: boolean;
}

export interface DeUstvaIdentity {
  companyName: string;
  steuernummer: string | null;
  vatId: string | null;
  street: string | null;
  postalCode: string | null;
  city: string | null;
  email: string | null;
}

export interface DeUstvaPeriod {
  year: number;
  month?: number;
  quarter?: number;
}

export interface DeUstvaResult {
  lines: CountryFilingLine[];
  elsterXml: string;
  elsterFileName: string;
  csv: string;
  csvFileName: string;
  unmapped: VatReportRow[];
  missingSteuernummer: boolean;
}

export interface EurAccountRow {
  code: string;
  name: string;
  kind: "revenue" | "expense";
  amount: number;
}

export interface DeEurSummaryResult {
  lines: CountryFilingLine[];
  totalRevenue: number;
  totalExpenses: number;
  netSurplus: number;
  csv: string;
  csvFileName: string;
}

const wholeEur = (value: number): number => Math.trunc(value);

function escXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function csvCell(value: string): string {
  return `"${value.replaceAll('"', '""')}"`;
}

function xmlTag(tag: string, value: number, integer = false): string {
  if (value === 0 && tag !== "Kz83") {
    return "";
  }
  const formatted = integer ? String(Math.trunc(value)) : value.toFixed(2);
  return `          <${tag}>${formatted}</${tag}>\n`;
}

/**
 * Map period to official ELSTER Zeitraum code:
 * Months: "01".."12", Quarters: "41" (Q1), "42" (Q2), "43" (Q3), "44" (Q4).
 */
export function elsterZeitraum(period: DeUstvaPeriod): string {
  if (period.quarter) {
    return String(40 + period.quarter);
  }
  return String(period.month ?? 1).padStart(2, "0");
}

export function buildDeUstva(
  rows: readonly VatReportRow[],
  zeroRated: SalesWithoutVat,
  identity: DeUstvaIdentity,
  period: DeUstvaPeriod,
  periodKey: string,
): DeUstvaResult {
  let base19 = 0;
  let tax19 = 0;
  let base7 = 0;
  let tax7 = 0;
  let reverseBase = 0;
  let reverseTax = 0;
  let thirdCountryBase = 0;
  let thirdCountryTax = 0;
  let inputVatDomestic = 0;
  let inputVatReverse = 0;
  const unmapped: VatReportRow[] = [];

  for (const row of rows) {
    if (row.direction === "nonDeductible") {
      continue;
    }
    const pct = row.rate === null ? null : Math.round(row.rate * 100);
    if (
      row.direction === "sales" ||
      row.direction === "posSales" ||
      row.direction === "creditNotes"
    ) {
      if (pct === 0) {
        continue;
      }
      if (pct === 19) {
        base19 += row.taxableAmount;
        tax19 += row.taxAmount;
      } else if (pct === 7) {
        base7 += row.taxableAmount;
        tax7 += row.taxAmount;
      } else {
        unmapped.push(row);
      }
    } else if (row.direction === "reverseCharge") {
      if (row.reverseChargeScope === null) {
        unmapped.push(row);
        continue;
      }
      if (row.reverseChargeScope === "thirdCountry") {
        thirdCountryBase += row.taxableAmount;
        thirdCountryTax += row.taxAmount;
      } else {
        reverseBase += row.taxableAmount;
        reverseTax += row.taxAmount;
      }
      if (row.reverseChargeDeductible !== false) {
        inputVatReverse += row.taxAmount;
      }
    } else if (row.direction === "purchases") {
      inputVatDomestic += row.taxAmount;
    }
  }

  // Official UStVA bases are truncated to full EUR (Abrundung auf volle Euro)
  const kz81 = wholeEur(roundToTwoDecimals(base19));
  const kz81Tax = roundToTwoDecimals(tax19);
  const kz86 = wholeEur(roundToTwoDecimals(base7));
  const kz86Tax = roundToTwoDecimals(tax7);
  const kz41 = wholeEur(roundToTwoDecimals(zeroRated.euGoods));
  const kz43 = wholeEur(roundToTwoDecimals(zeroRated.exports));
  const kz21 = wholeEur(roundToTwoDecimals(zeroRated.euServicesReverseCharge));
  const kz45 = wholeEur(roundToTwoDecimals(zeroRated.taxableAbroad));
  const kz48 = wholeEur(roundToTwoDecimals(zeroRated.otherExempt));
  const kz46 = wholeEur(roundToTwoDecimals(reverseBase));
  const kz47 = roundToTwoDecimals(reverseTax);
  const kz84 = wholeEur(roundToTwoDecimals(thirdCountryBase));
  const kz85 = roundToTwoDecimals(thirdCountryTax);
  const kz66 = roundToTwoDecimals(inputVatDomestic);
  const kz67 = roundToTwoDecimals(inputVatReverse);

  const totalOutputVat = roundToTwoDecimals(kz81Tax + kz86Tax + kz47 + kz85);
  const totalInputVat = roundToTwoDecimals(kz66 + kz67);
  const kz83 = roundToTwoDecimals(totalOutputVat - totalInputVat);

  const lines: CountryFilingLine[] = [
    {
      line: "Kz 81",
      key: "deKz81",
      label: "Steuerpflichtige Umsätze zum Steuersatz von 19 %",
      base: kz81,
      amount: kz81Tax,
    },
    {
      line: "Kz 86",
      key: "deKz86",
      label: "Steuerpflichtige Umsätze zum Steuersatz von 7 %",
      base: kz86,
      amount: kz86Tax,
    },
    {
      line: "Kz 41",
      key: "deKz41",
      label: "Innergemeinschaftliche Lieferungen (§ 4 Nr. 1b UStG)",
      base: kz41,
      amount: 0,
    },
    {
      line: "Kz 43",
      key: "deKz43",
      label:
        "Weitere steuerfreie Umsätze mit Vorsteuerabzug (Ausfuhr § 4 Nr. 1a)",
      base: kz43,
      amount: 0,
    },
    {
      line: "Kz 21",
      key: "deKz21",
      label:
        "Nicht steuerbare sonstige Leistungen gemäß § 18b Satz 1 Nr. 2 UStG",
      base: kz21,
      amount: 0,
    },
    {
      line: "Kz 45",
      key: "deKz45",
      label: "Übrige nicht steuerbare Umsätze (Leistungsort nicht im Inland)",
      base: kz45,
      amount: 0,
    },
    {
      line: "Kz 48",
      key: "deKz48",
      label: "Steuerfreie Umsätze ohne Vorsteuerabzug",
      base: kz48,
      amount: 0,
    },
    {
      line: "Kz 46/47",
      key: "deKz46",
      label: "Sonstige Leistungen aus der EU (§ 13b Abs. 1 UStG)",
      base: kz46,
      amount: kz47,
    },
    {
      line: "Kz 84/85",
      key: "deKz84",
      label: "Andere Leistungen (§ 13b Abs. 2 UStG)",
      base: kz84,
      amount: kz85,
    },
    {
      line: "Kz 66",
      key: "deKz66",
      label: "Vorsteuerbeträge aus Rechnungen von anderen Unternehmern (§ 15)",
      amount: kz66,
    },
    {
      line: "Kz 67",
      key: "deKz67",
      label: "Vorsteuerbeträge aus Leistungen i.S.d. § 13b UStG",
      amount: kz67,
    },
    {
      line: "Kz 83",
      key: "deKz83",
      label: "Verbleibende Umsatzsteuer-Vorauszahlung / Überschuss",
      amount: kz83,
      isTotal: true,
    },
  ];

  const steuernummer = (identity.steuernummer ?? "").replaceAll(/\D+/gu, "");
  const zeitraum = elsterZeitraum(period);

  const elsterXml = `<?xml version="1.0" encoding="UTF-8"?>
<Elster xmlns="http://www.elster.de/elsterxml/schema/v11">
  <TransferHeader version="11">
    <Verfahren>ElsterAnmeldung</Verfahren>
    <DatenArt>UStVA</DatenArt>
    <Vorgang>send-NoSig</Vorgang>
    <HerstellerID>00000</HerstellerID>
    <DatenLieferant>${escXml(identity.companyName)}</DatenLieferant>
    <Datei>
      <Verschluesselung>PKCS#7v1.5</Verschluesselung>
      <Kompression>GZIP</Kompression>
      <TransportSchluessel/>
    </Datei>
  </TransferHeader>
  <DatenTeil>
    <Nutzdatenblock>
      <NutzdatenHeader version="11">
        <NutzdatenTicket>1</NutzdatenTicket>
        <Empfaenger id="F">${steuernummer.slice(0, 4) || "0000"}</Empfaenger>
      </NutzdatenHeader>
      <Nutzdaten>
        <Anmeldungssteuern art="UStVA" version="${period.year}01">
          <DatenLieferant>
            <Name>${escXml(identity.companyName)}</Name>
            <Strasse>${escXml(identity.street ?? "")}</Strasse>
            <PLZ>${escXml(identity.postalCode ?? "")}</PLZ>
            <Ort>${escXml(identity.city ?? "")}</Ort>
          </DatenLieferant>
          <Erstellungsdatum>${new Date().toISOString().slice(0, 10).replaceAll("-", "")}</Erstellungsdatum>
          <Steuerfall>
            <Umsatzsteuervoranmeldung>
              <Jahr>${period.year}</Jahr>
              <Zeitraum>${zeitraum}</Zeitraum>
              <Steuernummer>${escXml(steuernummer)}</Steuernummer>
${xmlTag("Kz81", kz81, true)}${xmlTag("Kz86", kz86, true)}${xmlTag("Kz41", kz41, true)}${xmlTag("Kz43", kz43, true)}${xmlTag("Kz21", kz21, true)}${xmlTag("Kz45", kz45, true)}${xmlTag("Kz48", kz48, true)}${xmlTag("Kz46", kz46, true)}${xmlTag("Kz47", kz47)}${xmlTag("Kz84", kz84, true)}${xmlTag("Kz85", kz85)}${xmlTag("Kz66", kz66)}${xmlTag("Kz67", kz67)}${xmlTag("Kz83", kz83)}            </Umsatzsteuervoranmeldung>
          </Steuerfall>
        </Anmeldungssteuern>
      </Nutzdaten>
    </Nutzdatenblock>
  </DatenTeil>
</Elster>`;

  const csvRows = [
    "kennzahl;description;base_eur;tax_eur",
    ...lines.map(
      (l) =>
        `${csvCell(l.line)};${csvCell(l.label)};${l.base !== undefined ? l.base.toFixed(2) : ""};${l.amount.toFixed(2)}`,
    ),
  ];

  const safeId = (steuernummer || identity.vatId || "DE").replaceAll(
    /[^A-Za-z0-9_-]+/gu,
    "",
  );
  return {
    lines,
    elsterXml: unmapped.length === 0 ? elsterXml : "",
    elsterFileName: `ELSTER_UStVA_${safeId}_${periodKey}.xml`,
    csv: csvRows.join("\n"),
    csvFileName: `UStVA_${safeId}_${periodKey}.csv`,
    unmapped,
    missingSteuernummer: steuernummer.length === 0,
  };
}

/** USt 2 A manual entry worksheet for the incoming services of a § 19 business. */
export function buildDeSmallBusinessAnnual(
  rows: readonly VatReportRow[],
  year: string,
): {
  lines: CountryFilingLine[];
  csv: string;
  csvFileName: string;
  unmapped: number;
} {
  const groups: {
    scope: string;
    key: VatFilingLineKey;
    line: string;
    label: string;
  }[] = [
    {
      scope: "eu",
      key: "deKz846",
      line: "Kz 846/847",
      label: "Sonstige Leistungen aus der EU (§ 13b Abs. 1 UStG)",
    },
    {
      scope: "thirdCountry",
      key: "deKz877",
      line: "Kz 877/878",
      label: "Andere Leistungen (§ 13b Abs. 2 UStG)",
    },
  ];
  const lines: CountryFilingLine[] = groups.map(
    ({ scope, key, line, label }) => {
      const group = rows.filter((row) => row.reverseChargeScope === scope);
      return {
        line,
        key,
        label,
        base: wholeEur(
          roundToTwoDecimals(
            group.reduce((sum, row) => sum + row.taxableAmount, 0),
          ),
        ),
        amount: roundToTwoDecimals(
          group.reduce((sum, row) => sum + row.taxAmount, 0),
        ),
      };
    },
  );
  const unmapped = rows.filter((row) => !row.reverseChargeScope).length;
  lines.push({
    line: "Zeile 74",
    key: "deZeile74",
    label: "Summe zugeordnete Umsatzsteuer nach § 13b vor Vorauszahlungen",
    amount: roundToTwoDecimals(
      lines.reduce((sum, line) => sum + line.amount, 0),
    ),
    isTotal: true,
  });
  const csv = [
    "kennzahl;description;base_eur;tax_eur",
    ...lines.map(
      (l) =>
        `${csvCell(l.line)};${csvCell(l.label)};${l.base?.toFixed(2) ?? ""};${l.amount.toFixed(2)}`,
    ),
  ].join("\n");
  return { lines, csv, csvFileName: `USt_2_A_DE_${year}.csv`, unmapped };
}

/**
 * Builds the EÜR (Einnahmenüberschussrechnung) summary for German § 19 UStG
 * Kleinunternehmer (and Austrian § 6 Abs. 1 Z 27 small businesses) who are
 * exempt from regular VAT returns.
 */
export function buildSmallBusinessEurSummary(
  accounts: readonly EurAccountRow[],
  periodKey: string,
  countryCode: string,
): DeEurSummaryResult {
  const revenueRows = accounts.filter(
    (a) => a.kind === "revenue" && Math.abs(a.amount) > 0.0001,
  );
  const expenseRows = accounts.filter(
    (a) => a.kind === "expense" && Math.abs(a.amount) > 0.0001,
  );

  const totalRevenue = roundToTwoDecimals(
    revenueRows.reduce((sum, r) => sum + r.amount, 0),
  );
  const totalExpenses = roundToTwoDecimals(
    expenseRows.reduce((sum, r) => sum + r.amount, 0),
  );
  const netSurplus = roundToTwoDecimals(totalRevenue - totalExpenses);

  const lines: CountryFilingLine[] = [
    ...revenueRows.map((r) => ({
      line: r.code,
      label: r.name,
      amount: roundToTwoDecimals(r.amount),
    })),
    {
      line: "EÜR-E",
      key: "eurRevenue",
      label:
        countryCode === "AT"
          ? "Summe Betriebseinnahmen"
          : "Summe Betriebseinnahmen (EÜR)",
      amount: totalRevenue,
      isTotal: true,
    },
    ...expenseRows.map((r) => ({
      line: r.code,
      label: r.name,
      amount: -roundToTwoDecimals(r.amount),
    })),
    {
      line: "EÜR-A",
      key: "eurExpenses",
      label:
        countryCode === "AT"
          ? "Summe Betriebsausgaben"
          : "Summe Betriebsausgaben (EÜR)",
      amount: -totalExpenses,
      isTotal: true,
    },
    {
      line: "EÜR-G",
      key: "eurResult",
      label: "Gewinn / Verlust (Einnahmenüberschuss)",
      amount: netSurplus,
      isTotal: true,
    },
  ];

  const csv = [
    "code;category;amount",
    ...lines.map(
      (l) => `${csvCell(l.line)};${csvCell(l.label)};${l.amount.toFixed(2)}`,
    ),
  ].join("\n");

  const prefix = countryCode === "AT" ? "EA_Summary" : "EUR_Summary";
  return {
    lines,
    totalRevenue,
    totalExpenses,
    netSurplus,
    csv,
    csvFileName: `${prefix}_${countryCode}_${periodKey}.csv`,
  };
}

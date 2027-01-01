/**
 * Germany: the DATEV standard charts SKR03 and SKR04, as a selection for small
 * companies. One row holds the same account in both charts.
 *
 * Codes, names and functions follow the DATEV charts valid for 2027
 * (Art.-Nr. 11174 and 11175, 2027-01-01).
 */

import { VatTreatment } from "@/tax/compliance/enum";

import { AccountSubtype, AccountType } from "../enum";
import type { ChartPosting, TemplateNodeDef } from "./types";

/**
 * What DATEV does with an amount booked on the account: an automatic account
 * (AM sales, AV purchases) takes the tax out of the gross amount at its rate.
 */
export interface DatevAutomatic {
  side: "sales" | "purchases";
  /** Share of the net amount: 0.19 = 19 %. */
  rate: number;
  /** The company owes the tax itself and deducts it again. */
  reverseCharge?: true;
}

type Kind = Pick<TemplateNodeDef, "type" | "subtype">;
type Row = readonly [
  skr03: string,
  skr04: string,
  name: string,
  kind: Kind,
  automatic?: DatevAutomatic,
];

const asset = (subtype: Kind["subtype"]): Kind => ({
  type: AccountType.ASSET,
  subtype,
});
const liability = (subtype: Kind["subtype"]): Kind => ({
  type: AccountType.LIABILITY,
  subtype,
});
const equity = (subtype: Kind["subtype"]): Kind => ({
  type: AccountType.EQUITY,
  subtype,
});
const revenue = (subtype: Kind["subtype"]): Kind => ({
  type: AccountType.REVENUE,
  subtype,
});
const expense = (subtype: Kind["subtype"]): Kind => ({
  type: AccountType.EXPENSE,
  subtype,
});

const FIXED = asset(AccountSubtype.FIXED_ASSET);
const CURRENT = asset(AccountSubtype.CURRENT_ASSET);
const INPUT_TAX = asset(AccountSubtype.VAT_RECEIVABLE);
const OUTPUT_TAX = liability(AccountSubtype.VAT_PAYABLE);
const PROVISION = liability(AccountSubtype.ACCRUED_LIABILITY);
const OTHER_DEBT = liability(AccountSubtype.OTHER);
const RETAINED = equity(AccountSubtype.RETAINED_EARNINGS);
const PRIVATE = equity(AccountSubtype.OTHER);
const SALES = revenue(AccountSubtype.REVENUE_SALES);
const OTHER_INCOME = revenue(AccountSubtype.OTHER);
const GOODS = expense(AccountSubtype.COGS);
const WAGES = expense(AccountSubtype.PAYROLL);
const ROOMS = expense(AccountSubtype.RENT);
const ENERGY = expense(AccountSubtype.UTILITIES);
const COST = expense(AccountSubtype.OPEX);
const INTEREST = expense(AccountSubtype.FINANCIAL_EXPENSE);
const INCOME = revenue(AccountSubtype.FINANCIAL_INCOME);
const INCOME_TAX = expense(AccountSubtype.TAX_EXPENSE);

const sold = (rate: number): DatevAutomatic => ({ side: "sales", rate });
const bought = (rate: number): DatevAutomatic => ({ side: "purchases", rate });
const owed = (rate: number): DatevAutomatic => ({
  side: "purchases",
  rate,
  reverseCharge: true,
});

const ROWS: readonly Row[] = [
  // Fixed assets
  ["0027", "0135", "EDV-Software", FIXED],
  ["0065", "0215", "Unbebaute Grundstücke", FIXED],
  ["0090", "0240", "Geschäftsbauten", FIXED],
  ["0200", "0400", "Technische Anlagen und Maschinen", FIXED],
  ["0210", "0440", "Maschinen", FIXED],
  ["0300", "0500", "Andere Anlagen, Betriebs- und Geschäftsausstattung", FIXED],
  ["0320", "0520", "Pkw", FIXED],
  ["0350", "0540", "Lkw", FIXED],
  ["0410", "0635", "Geschäftsausstattung", FIXED],
  ["0420", "0650", "Büroeinrichtung", FIXED],
  ["0430", "0640", "Ladeneinrichtung", FIXED],
  ["0440", "0620", "Werkzeuge", FIXED],
  ["0480", "0670", "Geringwertige Wirtschaftsgüter", FIXED],
  ["0485", "0675", "Wirtschaftsgüter (Sammelposten)", FIXED],
  ["0510", "0820", "Beteiligungen", FIXED],
  ["0525", "0900", "Wertpapiere des Anlagevermögens", FIXED],

  // Current assets
  ["3980", "1140", "Waren (Bestand)", asset(AccountSubtype.INVENTORY)],
  [
    "1510",
    "1180",
    "Geleistete Anzahlungen auf Vorräte",
    asset(AccountSubtype.SUPPLIER_ADVANCE),
  ],
  [
    "1400",
    "1200",
    "Forderungen aus Lieferungen und Leistungen",
    asset(AccountSubtype.ACCOUNTS_RECEIVABLE),
  ],
  ["1500", "1300", "Sonstige Vermögensgegenstände", CURRENT],
  ["1525", "1350", "Kautionen", CURRENT],
  [
    "1530",
    "1340",
    "Forderungen gegen Personal aus Lohn- und Gehaltsabrechnung",
    CURRENT,
  ],
  ["1590", "1370", "Durchlaufende Posten", CURRENT],
  ["1570", "1400", "Abziehbare Vorsteuer", INPUT_TAX],
  ["1571", "1401", "Abziehbare Vorsteuer 7 %", INPUT_TAX],
  ["1576", "1406", "Abziehbare Vorsteuer 19 %", INPUT_TAX],
  [
    "1574",
    "1404",
    "Abziehbare Vorsteuer aus innergemeinschaftlichem Erwerb 19 %",
    INPUT_TAX,
  ],
  ["1577", "1407", "Abziehbare Vorsteuer nach § 13b UStG 19 %", INPUT_TAX],
  ["1588", "1433", "Entstandene Einfuhrumsatzsteuer", INPUT_TAX],
  ["1360", "1460", "Geldtransit", CURRENT],
  ["1000", "1600", "Kasse", asset(AccountSubtype.CASH)],
  ["1200", "1800", "Bank", asset(AccountSubtype.BANK)],
  ["0980", "1900", "Aktive Rechnungsabgrenzung", asset(AccountSubtype.PREPAID)],

  // Equity
  [
    "0800",
    "2900",
    "Gezeichnetes Kapital",
    equity(AccountSubtype.SHARE_CAPITAL),
  ],
  ["0840", "2920", "Kapitalrücklage", RETAINED],
  ["0860", "2970", "Gewinnvortrag vor Verwendung", RETAINED],
  ["0868", "2978", "Verlustvortrag vor Verwendung", RETAINED],
  ["1800", "2100", "Privatentnahmen allgemein", PRIVATE],
  ["1890", "2180", "Privateinlagen", PRIVATE],
  ["9000", "9000", "Saldenvorträge, Sachkonten", PRIVATE],
  ["9008", "9008", "Saldenvorträge, Debitoren", PRIVATE],
  ["9009", "9009", "Saldenvorträge, Kreditoren", PRIVATE],

  // Provisions and liabilities
  ["0955", "3020", "Steuerrückstellungen", PROVISION],
  ["0970", "3070", "Sonstige Rückstellungen", PROVISION],
  [
    "0977",
    "3095",
    "Rückstellungen für Abschluss- und Prüfungskosten",
    PROVISION,
  ],
  [
    "0630",
    "3150",
    "Verbindlichkeiten gegenüber Kreditinstituten",
    liability(AccountSubtype.LONG_TERM_DEBT),
  ],
  [
    "1710",
    "3250",
    "Erhaltene Anzahlungen auf Bestellungen (Verbindlichkeiten)",
    liability(AccountSubtype.CUSTOMER_ADVANCE),
  ],
  [
    "1600",
    "3300",
    "Verbindlichkeiten aus Lieferungen und Leistungen",
    liability(AccountSubtype.ACCOUNTS_PAYABLE),
  ],
  // Money staff paid for the company is a "sonstige Verbindlichkeit"
  // (HGB § 266 (3) C.8), not a wage.
  [
    "1700",
    "3500",
    "Sonstige Verbindlichkeiten",
    liability(AccountSubtype.EMPLOYEE_PAYABLE),
  ],
  ["1705", "3560", "Darlehen", liability(AccountSubtype.LONG_TERM_DEBT)],
  [
    "1730",
    "3610",
    "Kreditkartenabrechnung",
    liability(AccountSubtype.SHORT_TERM_DEBT),
  ],
  ["1740", "3720", "Verbindlichkeiten aus Lohn und Gehalt", OTHER_DEBT],
  ["1741", "3730", "Verbindlichkeiten aus Lohn- und Kirchensteuer", OTHER_DEBT],
  [
    "1742",
    "3740",
    "Verbindlichkeiten im Rahmen der sozialen Sicherheit",
    OTHER_DEBT,
  ],
  ["1755", "3790", "Lohn- und Gehaltsverrechnungskonto", OTHER_DEBT],
  [
    "1792",
    "3630",
    "Sonstige Verrechnungskonten (Interimskonto)",
    liability(AccountSubtype.GOODS_RECEIVED_NOT_INVOICED),
  ],
  ["1770", "3800", "Umsatzsteuer", OUTPUT_TAX],
  ["1771", "3801", "Umsatzsteuer 7 %", OUTPUT_TAX],
  ["1776", "3806", "Umsatzsteuer 19 %", OUTPUT_TAX],
  [
    "1774",
    "3804",
    "Umsatzsteuer aus innergemeinschaftlichem Erwerb 19 %",
    OUTPUT_TAX,
  ],
  ["1787", "3837", "Umsatzsteuer nach § 13b UStG 19 %", OUTPUT_TAX],
  [
    "1767",
    "3817",
    "Umsatzsteuer aus im anderen EU-Land steuerpflichtigen Lieferungen",
    OUTPUT_TAX,
  ],
  ["1780", "3820", "Umsatzsteuer-Vorauszahlungen", OUTPUT_TAX],
  ["1789", "3840", "Umsatzsteuer laufendes Jahr", OUTPUT_TAX],
  ["1790", "3841", "Umsatzsteuerverbindlichkeiten Vorjahr", OUTPUT_TAX],
  ["0990", "3900", "Passive Rechnungsabgrenzung", PROVISION],

  // Sales
  ["8110", "4110", "Sonstige steuerfreie Umsätze Inland", SALES, sold(0)],
  ["8120", "4120", "Steuerfreie Umsätze nach § 4 Nr. 1a UStG", SALES, sold(0)],
  [
    "8125",
    "4125",
    "Steuerfreie innergemeinschaftliche Lieferungen nach § 4 Nr. 1b UStG",
    SALES,
    sold(0),
  ],
  [
    "8130",
    "4130",
    "Lieferungen des ersten Abnehmers bei innergemeinschaftlichen Dreiecksgeschäften § 25b Abs. 2 UStG",
    SALES,
    sold(0),
  ],
  [
    "8192",
    "4184",
    "Steuerfreie Erlöse Kleinunternehmer nach § 19 Abs. 1 UStG",
    SALES,
    sold(0),
  ],
  ["8200", "4200", "Erlöse", SALES],
  ["8290", "4290", "Erlöse 0 % USt", SALES, sold(0)],
  ["8300", "4300", "Erlöse 7 % USt", SALES, sold(0.07)],
  [
    "8320",
    "4320",
    "Erlöse aus im anderen EU-Land steuerpflichtigen Lieferungen, im Inland nicht steuerbar",
    SALES,
  ],
  [
    "8336",
    "4336",
    "Erlöse aus im anderen EU-Land steuerpflichtigen sonstigen Leistungen, Steuerschuldner Leistungsempfänger",
    SALES,
    sold(0),
  ],
  [
    "8337",
    "4337",
    "Erlöse aus Leistungen, für die der Leistungsempfänger die Umsatzsteuer nach § 13b UStG schuldet",
    SALES,
    sold(0),
  ],
  [
    "8338",
    "4338",
    "Erlöse aus im Drittland steuerbaren Leistungen, im Inland nicht steuerbare Umsätze",
    SALES,
    sold(0),
  ],
  ["8400", "4400", "Erlöse 19 % USt", SALES, sold(0.19)],
  ["8730", "4730", "Gewährte Skonti", SALES],
  ["8731", "4731", "Gewährte Skonti 7 % USt", SALES, sold(0.07)],
  ["8736", "4736", "Gewährte Skonti 19 % USt", SALES, sold(0.19)],
  [
    "8820",
    "4845",
    "Erlöse aus Verkäufen Sachanlagevermögen 19 % USt (bei Buchgewinn)",
    OTHER_INCOME,
    sold(0.19),
  ],
  [
    "2735",
    "4930",
    "Erträge aus der Auflösung von Rückstellungen",
    OTHER_INCOME,
  ],
  ["2520", "4960", "Periodenfremde Erträge", OTHER_INCOME],
  ["2660", "4840", "Erträge aus der Währungsumrechnung", INCOME],
  ["2650", "7100", "Sonstige Zinsen und ähnliche Erträge", INCOME],

  // Goods and services bought for resale or production
  ["3000", "5100", "Einkauf Roh-, Hilfs- und Betriebsstoffe", GOODS],
  ["3100", "5900", "Fremdleistungen", GOODS],
  [
    "3120",
    "5920",
    "Bauleistungen eines im Inland ansässigen Unternehmers 19 % Vorsteuer und 19 % Umsatzsteuer",
    GOODS,
    owed(0.19),
  ],
  [
    "3123",
    "5923",
    "Sonstige Leistungen eines im anderen EU-Land ansässigen Unternehmers 19 % Vorsteuer und 19 % Umsatzsteuer",
    GOODS,
    owed(0.19),
  ],
  [
    "3125",
    "5925",
    "Leistungen eines im Ausland ansässigen Unternehmers 19 % Vorsteuer und 19 % Umsatzsteuer",
    GOODS,
    owed(0.19),
  ],
  ["3200", "5200", "Wareneingang", GOODS],
  ["3300", "5300", "Wareneingang 7 % Vorsteuer", GOODS, bought(0.07)],
  ["3400", "5400", "Wareneingang 19 % Vorsteuer", GOODS, bought(0.19)],
  [
    "3425",
    "5425",
    "Innergemeinschaftlicher Erwerb 19 % Vorsteuer und 19 % Umsatzsteuer",
    GOODS,
    owed(0.19),
  ],
  ["3730", "5730", "Erhaltene Skonti", GOODS],
  ["3731", "5731", "Erhaltene Skonti 7 % Vorsteuer", GOODS, bought(0.07)],
  ["3736", "5736", "Erhaltene Skonti 19 % Vorsteuer", GOODS, bought(0.19)],
  ["3800", "5800", "Bezugsnebenkosten", GOODS],

  // Staff
  ["4100", "6000", "Löhne und Gehälter", WAGES],
  ["4120", "6020", "Gehälter", WAGES],
  ["4130", "6110", "Gesetzliche soziale Aufwendungen", WAGES],
  ["4138", "6120", "Beiträge zur Berufsgenossenschaft", WAGES],
  ["4190", "6030", "Aushilfslöhne", WAGES],

  // Running costs
  ["4210", "6310", "Miete (unbewegliche Wirtschaftsgüter)", ROOMS],
  ["4200", "6305", "Raumkosten", ROOMS],
  ["4230", "6320", "Heizung", ENERGY],
  ["4240", "6325", "Gas, Strom, Wasser", ENERGY],
  ["4250", "6330", "Reinigung", COST],
  ["4260", "6335", "Instandhaltung betrieblicher Räume", COST],
  ["4360", "6400", "Versicherungen", COST],
  ["4380", "6420", "Beiträge", COST],
  ["4390", "6430", "Sonstige Abgaben", COST],
  ["4510", "7685", "Kfz-Steuer", COST],
  ["4520", "6520", "Fahrzeug-Versicherungen", COST],
  ["4530", "6530", "Laufende Fahrzeug-Betriebskosten", COST],
  ["4540", "6540", "Fahrzeug-Reparaturen", COST],
  ["4570", "6560", "Mietleasing Kfz", COST],
  ["4600", "6600", "Werbekosten", COST],
  ["4630", "6610", "Geschenke abzugsfähig ohne § 37b EStG", COST],
  ["4650", "6640", "Bewirtungskosten", COST],
  ["4654", "6644", "Nicht abzugsfähige Bewirtungskosten", COST],
  ["4660", "6650", "Reisekosten Arbeitnehmer", COST],
  ["4670", "6670", "Reisekosten Unternehmer", COST],
  ["4730", "6740", "Ausgangsfrachten", COST],
  ["4760", "6770", "Verkaufsprovisionen", COST],
  [
    "4805",
    "6470",
    "Reparaturen und Instandhaltungen von anderen Anlagen und Betriebs- und Geschäftsausstattung",
    COST,
  ],
  ["4806", "6495", "Wartungskosten für Hard- und Software", COST],
  [
    "4822",
    "6200",
    "Abschreibungen auf immaterielle Vermögensgegenstände",
    COST,
  ],
  ["4830", "6220", "Abschreibungen auf Sachanlagen", COST],
  ["4832", "6222", "Abschreibungen auf Fahrzeuge", COST],
  ["4855", "6260", "Sofortabschreibung geringwertiger Wirtschaftsgüter", COST],
  ["4900", "6300", "Sonstige betriebliche Aufwendungen", COST],
  ["4910", "6800", "Porto", COST],
  ["4920", "6805", "Telefon", COST],
  ["4925", "6810", "Internetkosten", COST],
  ["4930", "6815", "Bürobedarf", COST],
  ["4940", "6820", "Zeitschriften, Bücher, digitale Medien", COST],
  ["4945", "6821", "Fortbildungskosten", COST],
  ["4950", "6825", "Rechts- und Beratungskosten", COST],
  ["4955", "6830", "Buchführungskosten", COST],
  ["4957", "6827", "Abschluss- und Prüfungskosten", COST],
  [
    "4960",
    "6835",
    "Mieten für Einrichtungen (bewegliche Wirtschaftsgüter)",
    COST,
  ],
  [
    "4964",
    "6837",
    "Aufwendungen für die zeitlich befristete Überlassung von Rechten (Lizenzen, Konzessionen)",
    COST,
  ],
  ["4970", "6855", "Nebenkosten des Geldverkehrs", COST],
  ["4980", "6850", "Sonstiger Betriebsbedarf", COST],
  ["4985", "6845", "Werkzeuge und Kleingeräte", COST],
  ["2020", "6960", "Periodenfremde Aufwendungen", COST],
  [
    "2310",
    "6895",
    "Anlagenabgänge Sachanlagen (Restbuchwert bei Buchverlust)",
    COST,
  ],
  ["2400", "6930", "Forderungsverluste (übliche Höhe)", COST],

  // Interest, currency and income taxes
  ["2100", "7300", "Zinsen und ähnliche Aufwendungen", INTEREST],
  ["2150", "6880", "Aufwendungen aus der Währungsumrechnung", INTEREST],
  ["2200", "7600", "Körperschaftsteuer", INCOME_TAX],
  ["2208", "7608", "Solidaritätszuschlag", INCOME_TAX],
  ["4320", "7610", "Gewerbesteuer", INCOME_TAX],
];

/** Account classes: the first digit of a code. */
const CLASSES: Record<
  "DE_SKR03" | "DE_SKR04",
  readonly [string, string, Kind][]
> = {
  DE_SKR03: [
    ["0", "Anlage- und Kapitalkonten", FIXED],
    ["1", "Finanz- und Privatkonten", CURRENT],
    ["2", "Abgrenzungskonten", COST],
    ["3", "Wareneingangs- und Bestandskonten", GOODS],
    ["4", "Betriebliche Aufwendungen", COST],
    ["8", "Erlöskonten", SALES],
    ["9", "Vortragskonten und statistische Konten", PRIVATE],
  ],
  DE_SKR04: [
    ["0", "Anlagevermögenskonten", FIXED],
    ["1", "Umlaufvermögenskonten", CURRENT],
    ["2", "Eigenkapitalkonten", RETAINED],
    ["3", "Fremdkapitalkonten", OTHER_DEBT],
    ["4", "Betriebliche Erträge", SALES],
    ["5", "Betriebliche Aufwendungen: Material und Fremdleistungen", GOODS],
    ["6", "Betriebliche Aufwendungen", COST],
    ["7", "Weitere Erträge und Aufwendungen", INTEREST],
    ["9", "Vortragskonten und statistische Konten", PRIVATE],
  ],
};

function buildNodes(chart: keyof typeof CLASSES): TemplateNodeDef[] {
  const column = chart === "DE_SKR03" ? 0 : 1;
  const classes = CLASSES[chart].map(([code, name, kind]) => ({
    code,
    name,
    ...kind,
    isPostable: false,
  }));
  const accounts = ROWS.map((row) => ({
    code: row[column],
    name: row[2],
    ...row[3],
    parentCode: row[column].slice(0, 1),
    isPostable: true,
  }));
  return [...classes, ...accounts]
    .toSorted((left, right) => (left.code < right.code ? -1 : 1))
    .map((node, index) => ({
      ...node,
      nameDe: node.name,
      sortOrder: (index + 1) * 10,
    }));
}

export const skr03Nodes = buildNodes("DE_SKR03");
export const skr04Nodes = buildNodes("DE_SKR04");

/** Automatic accounts of a chart by code, as DATEV itself treats them. */
export const DATEV_AUTOMATIC: Record<
  keyof typeof CLASSES,
  ReadonlyMap<string, DatevAutomatic>
> = {
  DE_SKR03: automaticAccounts(0),
  DE_SKR04: automaticAccounts(1),
};

function automaticAccounts(column: 0 | 1): ReadonlyMap<string, DatevAutomatic> {
  return new Map(
    ROWS.flatMap((row) => (row[4] ? [[row[column], row[4]] as const] : [])),
  );
}

/** The same rules in both charts: written as SKR03, read through the pairs. */
function posting(chart: keyof typeof CLASSES): ChartPosting {
  const column = chart === "DE_SKR03" ? 0 : 1;
  const pairs = new Map(ROWS.map((row) => [row[0], row[column]]));
  const at = (skr03: string): string => pairs.get(skr03) ?? skr03;
  return {
    defaults: {
      [AccountSubtype.BANK]: at("1200"),
      [AccountSubtype.CASH]: at("1000"),
      [AccountSubtype.CURRENT_ASSET]: at("1500"),
      [AccountSubtype.VAT_RECEIVABLE]: at("1570"),
      [AccountSubtype.VAT_PAYABLE]: at("1770"),
      [AccountSubtype.RETAINED_EARNINGS]: at("0860"),
      [AccountSubtype.REVENUE_SALES]: at("8200"),
      [AccountSubtype.COGS]: at("3200"),
      [AccountSubtype.OPEX]: at("4900"),
      [AccountSubtype.PAYROLL]: at("4100"),
      [AccountSubtype.RENT]: at("4210"),
      [AccountSubtype.UTILITIES]: at("4240"),
      [AccountSubtype.FINANCIAL_INCOME]: at("2660"),
      [AccountSubtype.FINANCIAL_EXPENSE]: at("2150"),
    },
    sales: [
      { rate: 0.19, revenue: at("8400"), tax: at("1776") },
      { rate: 0.07, revenue: at("8300"), tax: at("1771") },
      { rate: 0, revenue: at("8290"), tax: null },
    ],
    salesByTreatment: {
      [VatTreatment.REVERSE_CHARGE_DOMESTIC]: { revenue: at("8337") },
      [VatTreatment.EU_SERVICES_REVERSE_CHARGE]: { revenue: at("8336") },
      [VatTreatment.EU_GOODS_EXEMPT]: { revenue: at("8125") },
      [VatTreatment.EU_TRIANGULAR]: { revenue: at("8130") },
      [VatTreatment.EXPORT_EXEMPT]: { revenue: at("8120") },
      [VatTreatment.SERVICES_OUTSIDE_EU]: { revenue: at("8338") },
      [VatTreatment.EU_OSS]: { revenue: at("8320"), tax: at("1767") },
      [VatTreatment.EXEMPT]: { revenue: at("8110") },
    },
    smallBusinessRevenue: at("8192"),
    purchases: [
      { rate: 0.19, tax: at("1576") },
      { rate: 0.07, tax: at("1571") },
    ],
    reverseChargeTax: at("1787"),
    reverseChargeInputTax: at("1577"),
    discountReceived: at("3730"),
    yearEnd: {
      result: at("0860"),
      carryForward: at("0860"),
      incomeTaxes: [at("2200"), at("2208"), at("4320")],
    },
  };
}

export const datevPosting: Record<keyof typeof CLASSES, ChartPosting> = {
  DE_SKR03: posting("DE_SKR03"),
  DE_SKR04: posting("DE_SKR04"),
};

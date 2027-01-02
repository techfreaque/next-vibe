/**
 * A4 layout of invoices, credit notes and quotes: the one template of our
 * PDFs, worded and formatted in the locale asked for.
 */

import "server-only";

import { type CountryLanguage } from "next-vibe/core/i18n/core/config";
import { stableIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import {
  formatDocDate,
  formatMoney,
  formatPercent,
} from "next-vibe/unified-ui/_shared/format-money";

import {
  lineQuantity,
  type LineShape,
  sectionStarts,
} from "@/finance/line-shape";

import { PdfFonts, textWidth } from "./fonts";
import { scopedTranslation } from "./i18n";
import { getQrMatrix, type PaymentQrResult } from "./payment-qr";
import {
  PAGE_HEIGHT,
  PAGE_WIDTH,
  type PdfImage,
  type PdfPage,
  writePdfA,
} from "./pdf-a";

export type PdfDocumentKind = "invoice" | "credit_note" | "estimate";

export interface PdfParty {
  name: string;
  /** Department or person below the legal name. */
  recipient?: string | null;
  addressLine1?: string | null;
  addressLine2?: string | null;
  city?: string | null;
  postalCode?: string | null;
  country?: string | null;
  registrationNumber?: string | null;
  taxId?: string | null;
  vatNumber?: string | null;
  email?: string | null;
  phone?: string | null;
  website?: string | null;
}

export interface PdfLineItem extends LineShape {
  description: string;
  quantity: number;
  unitPrice: number;
  taxRate: number; // fraction e.g. 0.19
  taxAmount: number;
  lineTotal: number; // gross
}

export interface DocumentPdfInput {
  kind: PdfDocumentKind;
  locale: CountryLanguage;
  countryCode?: string | null;
  documentNumber: string;
  issueDate: string; // YYYY-MM-DD
  supplyDate?: string | null;
  dueDate?: string | null; // or validUntil for estimates
  originalInvoiceNumber?: string | null;
  buyerReference?: string | null;
  currency: string;
  seller: PdfParty;
  /** Printed top left instead of the large seller name. */
  logo?: PdfImage | null;
  buyer: PdfParty;
  lines: PdfLineItem[];
  subtotal: number;
  taxAmount: number;
  total: number;
  amountPaid?: number;
  amountDue?: number;
  notes?: string[];
  bankIban?: string | null;
  bankBic?: string | null;
  bankHolder?: string | null;
  paymentUrl?: string | null;
  paymentQr?: PaymentQrResult | null;
  zugferdXml?: string | null;
}

const LEFT = 50;
const RIGHT = 545;
const WIDTH = RIGHT - LEFT;
const TOP = PAGE_HEIGHT - 48;
const GUTTER = 10;
const INK = 0.12;
const MUTED = 0.42;

type PdfT = ReturnType<typeof scopedTranslation.scopedT>["t"];

/** Official names of the numbers a country prints, in its own language. */
function legalIds(party: PdfParty, country: string, t: PdfT): string[] {
  const { vatNumber, taxId, registrationNumber: register } = party;
  const pairs: [string, string | null | undefined][] = ((): [
    string,
    string | null | undefined,
  ][] => {
    switch (country) {
      case "DE":
        return [
          ["USt-IdNr.", vatNumber],
          ["Steuernr.", taxId],
          ["Reg.-Nr.", register],
        ];
      case "AT":
        return [
          ["UID", vatNumber],
          ["Steuernr.", taxId],
          ["FN", register],
        ];
      case "SK":
        return [
          ["IČO", register],
          ["DIČ", taxId],
          ["IČ DPH", vatNumber],
        ];
      case "CZ":
        return [
          ["IČO", register],
          ["DIČ", vatNumber ?? taxId],
        ];
      case "PL":
        return [
          ["NIP", taxId],
          ["NIP UE", vatNumber],
          ["KRS", register],
        ];
      default:
        return [
          [t("vatId"), vatNumber],
          [t("taxNumber"), taxId],
          [t("registration"), register],
        ];
    }
  })();
  return pairs.flatMap(([label, value]) =>
    value ? [`${label}: ${value}`] : [],
  );
}

/** An IBAN in groups of four, as it is read and typed. */
const groupedIban = (iban: string): string =>
  iban.replaceAll(/\s/gu, "").replaceAll(/(.{4})(?=.)/gu, "$1 ");

/** Street and town; the country by name where it is not the seller's. */
function addressLines(
  party: PdfParty,
  home: string,
  locale: CountryLanguage,
): string[] {
  const code = party.country?.toUpperCase();
  const country =
    code && code !== home
      ? code.length === 2
        ? new Intl.DisplayNames([stableIntlLocale(locale)], {
            type: "region",
          }).of(code)
        : code
      : null;
  return [
    party.addressLine1,
    party.addressLine2,
    [party.postalCode, party.city].filter(Boolean).join(" "),
    country,
  ].filter((line): line is string => Boolean(line));
}

/** Lines no wider than the space. A word longer than a line is cut. */
function wrap(
  text: string,
  width: number,
  size: number,
  bold = false,
): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split(/\r?\n/u)) {
    let current = "";
    for (const word of paragraph.split(/\s+/u).filter(Boolean)) {
      const joined = current ? `${current} ${word}` : word;
      if (textWidth(joined, size, bold) <= width) {
        current = joined;
        continue;
      }
      if (current) {
        lines.push(current);
      }
      current = word;
      while (textWidth(current, size, bold) > width) {
        // Cut between characters as read, never inside a Hindi syllable.
        const parts = [...new Intl.Segmenter().segment(current)].map(
          (part) => part.segment,
        );
        let fit = 1;
        while (
          fit < parts.length - 1 &&
          textWidth(parts.slice(0, fit + 1).join(""), size, bold) <= width
        ) {
          fit++;
        }
        if (parts.length < 2) {
          break;
        }
        lines.push(parts.slice(0, fit).join(""));
        current = parts.slice(fit).join("");
      }
    }
    if (current) {
      lines.push(current);
    }
  }
  return lines;
}

interface Style {
  size?: number;
  bold?: boolean;
  gray?: number;
}

/** The pages being written and the place the next thing goes. */
class Layout {
  readonly fonts = new PdfFonts();
  readonly pages: PdfPage[] = [{ ops: [], links: [] }];
  y = TOP;

  constructor(
    /** Lowest point of the body: the footer stands below it. */
    private readonly bottom: number,
    private readonly continuation: (layout: Layout) => void,
  ) {}

  get page(): PdfPage {
    return this.pages[this.pages.length - 1];
  }

  text(text: string, x: number, y: number, style: Style = {}): void {
    this.page.ops.push(
      this.fonts.write(
        text,
        x,
        y,
        style.size ?? 9,
        style.bold ?? false,
        style.gray ?? INK,
      ),
    );
  }

  textRight(text: string, right: number, y: number, style: Style = {}): void {
    const width = textWidth(text, style.size ?? 9, style.bold ?? false);
    this.text(text, right - width, y, style);
  }

  rule(y: number, x = LEFT, right = RIGHT, gray = 0.82): void {
    this.page.ops.push(
      `${gray} G 0.6 w ${x} ${y.toFixed(2)} m ${right} ${y.toFixed(2)} l S`,
    );
  }

  fill(x: number, y: number, w: number, h: number, gray: number): void {
    this.page.ops.push(
      `${gray} g ${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`,
    );
  }

  break(): void {
    this.pages.push({ ops: [], links: [] });
    this.y = TOP;
    this.continuation(this);
  }

  /** A new page unless this much still fits above the footer. */
  ensure(height: number): boolean {
    if (this.y - height >= this.bottom) {
      return false;
    }
    this.break();
    return true;
  }
}

/** Columns as wide as their widest content, the description gets the rest. */
interface Column {
  head: string[];
  width: number;
  /** Where its text ends. */
  right: number;
}

const HEAD_STYLE: Style = { size: 8, bold: true, gray: MUTED };

function column(header: string, values: string[]): Omit<Column, "right"> {
  const longestWord = Math.max(
    ...header.split(" ").map((word) => textWidth(word, 8, true)),
  );
  const width = Math.min(
    110,
    Math.max(
      longestWord,
      // Room for a header in two lines at most.
      textWidth(header, 8, true) * 0.6,
      ...values.map((value) => textWidth(value, 9, false)),
    ),
  );
  return { head: wrap(header, width, 8, true), width };
}

export function generateDocumentPdf(input: DocumentPdfInput): Uint8Array {
  const { locale } = input;
  const { t } = scopedTranslation.scopedT(locale);
  const country = (
    input.countryCode ??
    input.seller.country ??
    "DE"
  ).toUpperCase();
  const kind =
    input.kind === "credit_note"
      ? "creditNote"
      : input.kind === "estimate"
        ? "quote"
        : "invoice";
  const title = t(`${kind}.title`);
  const heading = `${title} ${input.documentNumber}`;
  const money = (amount: number): string =>
    formatMoney(amount, input.currency, locale);
  const price = (amount: number): string =>
    formatMoney(amount, input.currency, locale, 4);
  const date = (value: string): string =>
    Number.isNaN(Date.parse(value)) ? value : formatDocDate(value, locale);

  // ---- Footer, measured first: it decides where the body ends ----
  const { seller, buyer } = input;
  const footer = [
    [seller.name, ...addressLines(seller, country, locale)],
    [seller.email, seller.phone, seller.website].filter((v): v is string =>
      Boolean(v),
    ),
    legalIds(seller, country, t),
    input.bankIban
      ? [
          `IBAN ${groupedIban(input.bankIban)}`,
          ...(input.bankBic ? [`BIC: ${input.bankBic}`] : []),
        ]
      : [],
  ].filter((entries) => entries.length > 0);
  // A column takes what its longest entry needs, short ones leave the rest.
  const natural = footer.map((entries) =>
    Math.max(...entries.map((entry) => textWidth(entry, 7.5, false))),
  );
  const widths: number[] = [];
  let spare = WIDTH - GUTTER * (footer.length - 1);
  natural
    .map((width, index) => ({ width, index }))
    .toSorted((a, b) => a.width - b.width)
    .forEach(({ width, index }, done) => {
      widths[index] = Math.min(width, spare / (footer.length - done));
      spare -= widths[index];
    });
  const spread = GUTTER + Math.max(0, spare) / Math.max(1, footer.length - 1);
  const footerColumns = footer.map((entries, i) =>
    entries.flatMap((entry) => wrap(entry, widths[i], 7.5)),
  );
  const footerTop =
    36 + Math.max(...footerColumns.map((lines) => lines.length)) * 10;

  const layout = new Layout(footerTop + 16, (next) => {
    next.textRight(heading, RIGHT, next.y, { size: 9, bold: true });
    next.text(seller.name, LEFT, next.y, { size: 9, gray: MUTED });
    next.y -= 12;
    next.rule(next.y);
    next.y -= 24;
  });

  // ---- Letterhead: logo or name left, how to reach the sender right ----
  const contactRows = [
    ...addressLines(seller, country, locale),
    seller.email,
    seller.phone,
    seller.website,
  ]
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => wrap(v, 200, 8.5));
  let contactY = layout.y;
  if (input.logo) {
    const scale = Math.min(170 / input.logo.width, 48 / input.logo.height);
    const width = input.logo.width * scale;
    const height = input.logo.height * scale;
    layout.page.ops.push(
      `q ${width.toFixed(2)} 0 0 ${height.toFixed(2)} ${LEFT} ${(layout.y + 10 - height).toFixed(2)} cm /Logo Do Q`,
    );
    for (const line of wrap(seller.name, 200, 8.5, true)) {
      layout.textRight(line, RIGHT, contactY, { size: 8.5, bold: true });
      contactY -= 11;
    }
  } else {
    let nameY = layout.y - 4;
    for (const line of wrap(seller.name, 270, 16, true)) {
      layout.text(line, LEFT, nameY, { size: 16, bold: true });
      nameY -= 19;
    }
    layout.y = Math.min(layout.y, nameY + 40);
  }
  for (const line of contactRows) {
    layout.textRight(line, RIGHT, contactY, { size: 8.5, gray: MUTED });
    contactY -= 11;
  }
  layout.y = Math.min(layout.y - 46, contactY) - 12;

  // ---- Recipient left, numbers and dates right ----
  const topY = layout.y;
  let leftY = topY;
  for (const line of wrap(
    [seller.name, ...addressLines(seller, country, locale)].join(" · "),
    260,
    7,
  )) {
    layout.text(line, LEFT, leftY, { size: 7, gray: MUTED });
    leftY -= 9;
  }
  layout.rule(leftY + 4, LEFT, LEFT + 260);
  leftY -= 12;
  layout.text(t(`${kind}.to`), LEFT, leftY, HEAD_STYLE);
  leftY -= 14;
  for (const line of wrap(buyer.name || t("customer"), 260, 10.5, true)) {
    layout.text(line, LEFT, leftY, { size: 10.5, bold: true });
    leftY -= 14;
  }
  const buyerRows = [
    buyer.recipient,
    ...addressLines(buyer, country, locale),
    ...legalIds(buyer, country, t),
    buyer.email,
    buyer.phone,
  ]
    .filter((v): v is string => Boolean(v))
    .flatMap((v) => wrap(v, 260, 9.5));
  for (const line of buyerRows) {
    layout.text(line, LEFT, leftY, { size: 9.5 });
    leftY -= 13;
  }

  const meta = [
    [t(`${kind}.number`), input.documentNumber],
    [t(`${kind}.date`), date(input.issueDate)],
    input.supplyDate ? [t("supplyDate"), date(input.supplyDate)] : null,
    input.dueDate
      ? [
          input.kind === "estimate" ? t("validUntil") : t("dueDate"),
          date(input.dueDate),
        ]
      : null,
    input.buyerReference ? [t("reference"), input.buyerReference] : null,
    input.originalInvoiceNumber
      ? [t("originalInvoice"), input.originalInvoiceNumber]
      : null,
  ].filter((row): row is string[] => row !== null);
  const metaX = 345;
  let metaY = topY;
  for (const [label, value] of meta) {
    layout.text(label, metaX, metaY, { size: 8.5, gray: MUTED });
    const free = RIGHT - metaX - textWidth(label, 8.5, false) - GUTTER;
    if (textWidth(value, 8.5, true) > free) {
      metaY -= 12;
    }
    for (const line of wrap(value, RIGHT - metaX, 8.5, true)) {
      layout.textRight(line, RIGHT, metaY, { size: 8.5, bold: true });
      metaY -= 12;
    }
    metaY -= 3;
  }

  layout.y = Math.min(leftY, metaY) - 24;
  for (const line of wrap(heading, WIDTH, 17, true)) {
    layout.text(line, LEFT, layout.y, { size: 17, bold: true });
    layout.y -= 22;
  }
  layout.y -= 6;

  // ---- Lines ----
  const rows = input.lines.map((line) => ({
    line,
    quantity: lineQuantity(line.quantity, line.unit, locale),
    price: price(line.unitPrice),
    rate: formatPercent(line.taxRate, locale),
    total: money(line.lineTotal),
  }));
  const numbered = rows.some((row) => row.line.positionNumber);
  const positionWidth = numbered
    ? Math.min(
        70,
        Math.max(
          textWidth(t("position"), 8, true),
          ...rows.map((row) =>
            textWidth(row.line.positionNumber ?? "", 9, false),
          ),
        ),
      )
    : 0;
  const values = [
    column(
      t("quantity"),
      rows.map((row) => row.quantity),
    ),
    column(
      t("unitPrice"),
      rows.map((row) => row.price),
    ),
    column(
      t("vat"),
      rows.map((row) => row.rate),
    ),
    column(
      t("amount"),
      rows.map((row) => row.total),
    ),
  ];
  let edge = RIGHT - 6;
  const columns: Column[] = values
    .toReversed()
    .map((value) => {
      const placed = { ...value, right: edge };
      edge -= value.width + GUTTER;
      return placed;
    })
    .toReversed();
  const textX = LEFT + 6 + (numbered ? positionWidth + GUTTER : 0);
  const textSpace = edge - textX;
  const headLines = Math.max(...columns.map((c) => c.head.length));

  const tableHead = (): void => {
    const height = 10 + headLines * 10;
    layout.fill(LEFT, layout.y - height + 12, WIDTH, height, 0.94);
    if (numbered) {
      layout.text(t("position"), LEFT + 6, layout.y, HEAD_STYLE);
    }
    layout.text(t("description"), textX, layout.y, HEAD_STYLE);
    for (const c of columns) {
      c.head.forEach((line, index) =>
        layout.textRight(line, c.right, layout.y - index * 10, HEAD_STYLE),
      );
    }
    layout.y -= height + 6;
  };
  layout.ensure(60);
  tableHead();

  const sections = sectionStarts(input.lines);
  for (const [index, row] of rows.entries()) {
    const description = wrap(row.line.description, textSpace, 9);
    const section = sections[index];
    const sectionLines = section ? wrap(section, WIDTH - 12, 9.5, true) : [];
    const needed =
      sectionLines.length * 14 +
      // A heading never stands alone at the foot of a page, and a row stays
      // whole unless it is longer than a few lines.
      Math.min(description.length, 6) * 12 +
      6;
    if (layout.ensure(needed)) {
      tableHead();
    }
    for (const line of sectionLines) {
      layout.text(line, LEFT + 6, layout.y, { size: 9.5, bold: true });
      layout.y -= 14;
    }
    if (section) {
      layout.y -= 3;
    }
    if (row.line.positionNumber) {
      layout.text(row.line.positionNumber, LEFT + 6, layout.y);
    }
    [row.quantity, row.price, row.rate, row.total].forEach((value, i) =>
      layout.textRight(value, columns[i].right, layout.y),
    );
    for (const line of description) {
      if (layout.ensure(12)) {
        tableHead();
      }
      layout.text(line, textX, layout.y);
      layout.y -= 12;
    }
    layout.rule(layout.y + 5, LEFT, RIGHT, 0.9);
    layout.y -= 9;
  }

  // ---- Totals ----
  const taxes = new Map<number, { tax: number; gross: number }>();
  for (const line of input.lines) {
    const entry = taxes.get(line.taxRate) ?? { tax: 0, gross: 0 };
    entry.tax += line.taxAmount;
    entry.gross += line.lineTotal;
    taxes.set(line.taxRate, entry);
  }
  const taxRows: [string, string][] =
    taxes.size > 0
      ? [...taxes].map(([rate, { tax, gross }]) => [
          t("vatOn", {
            rate: formatPercent(rate, locale),
            base: money(gross - tax),
          }),
          money(tax),
        ])
      : [[t("vatTotal"), money(input.taxAmount)]];
  const paid = input.amountPaid && input.amountPaid > 0 ? input.amountPaid : 0;
  const totalsX = 285;
  const totalsRow = (label: string, value: string, style: Style): void => {
    const size = style.size ?? 9.5;
    const labelLines = wrap(
      label,
      RIGHT -
        6 -
        totalsX -
        textWidth(value, size, style.bold ?? false) -
        GUTTER,
      size,
      style.bold,
    );
    layout.textRight(value, RIGHT - 6, layout.y, { ...style, size });
    for (const line of labelLines) {
      layout.text(line, totalsX, layout.y, { ...style, size });
      layout.y -= size + 6;
    }
  };
  layout.y -= 2;
  layout.ensure(48 + taxRows.length * 16 + (paid ? 34 : 0));
  totalsRow(t("subtotal"), money(input.subtotal), {});
  for (const [label, value] of taxRows) {
    totalsRow(label, value, {});
  }
  layout.rule(layout.y + 9, totalsX, RIGHT, 0.2);
  layout.y -= 5;
  totalsRow(t("total"), money(input.total), { size: 11.5, bold: true });
  if (paid) {
    totalsRow(t("paid"), money(-paid), {});
    totalsRow(
      t("amountDue"),
      money(input.amountDue ?? Math.max(0, input.total - paid)),
      { size: 10.5, bold: true },
    );
  }

  // ---- Notes and terms ----
  const notes = (input.notes ?? []).flatMap((note) =>
    note.trim() ? wrap(note, WIDTH, 9) : [],
  );
  if (notes.length > 0) {
    layout.y -= 8;
    layout.ensure(40);
    layout.text(t("notes"), LEFT, layout.y, HEAD_STYLE);
    layout.y -= 14;
    for (const line of notes) {
      layout.ensure(12);
      layout.text(line, LEFT, layout.y);
      layout.y -= 12.5;
    }
  }

  // ---- How to pay ----
  if (input.bankIban || input.paymentUrl || input.paymentQr) {
    const qrSize = input.paymentQr ? 90 : 0;
    const space = WIDTH - (qrSize ? qrSize + 20 : 0);
    const bank: [string, string][] = input.bankIban
      ? [
          ...(input.bankHolder
            ? [[t("accountHolder"), input.bankHolder] as [string, string]]
            : []),
          ["IBAN", groupedIban(input.bankIban)],
          ...(input.bankBic
            ? [["BIC", input.bankBic] as [string, string]]
            : []),
          [t("purpose"), input.documentNumber],
        ]
      : [];
    const labelWidth = Math.min(
      150,
      Math.max(0, ...bank.map(([label]) => textWidth(label, 9, false))),
    );
    const bankRows = bank.map(([label, value]) => ({
      label: wrap(label, labelWidth, 9),
      value: wrap(value, space - labelWidth - GUTTER, 9, true),
    }));
    // The whole address is printed: half of one opens nothing.
    const url = input.paymentUrl ? wrap(input.paymentUrl, space, 8) : [];
    const height =
      14 +
      bankRows.reduce(
        (sum, row) => sum + Math.max(row.label.length, row.value.length) * 12,
        0,
      ) +
      (url.length > 0 ? 18 + url.length * 11 : 0) +
      (qrSize ? 12 : 0);
    layout.y -= 10;
    layout.ensure(Math.max(height, qrSize + 16));
    const top = layout.y;
    layout.text(t("payment"), LEFT, layout.y, HEAD_STYLE);
    layout.y -= 14;
    for (const row of bankRows) {
      const count = Math.max(row.label.length, row.value.length);
      row.label.forEach((line, i) =>
        layout.text(line, LEFT, layout.y - i * 12, { gray: MUTED }),
      );
      row.value.forEach((line, i) =>
        layout.text(line, LEFT + labelWidth + GUTTER, layout.y - i * 12, {
          bold: true,
        }),
      );
      layout.y -= count * 12;
    }
    if (input.paymentUrl) {
      layout.y -= 6;
      layout.text(t("payOnline"), LEFT, layout.y, { bold: true });
      layout.y -= 12;
      for (const line of url) {
        layout.text(line, LEFT, layout.y, { size: 8, gray: MUTED });
        layout.page.links.push({
          rect: [
            LEFT,
            layout.y - 3,
            LEFT + textWidth(line, 8, false),
            layout.y + 9,
          ],
          uri: input.paymentUrl,
        });
        layout.y -= 11;
      }
    }
    if (input.paymentQr) {
      const matrix = getQrMatrix(input.paymentQr.payload);
      const dot = qrSize / matrix.length;
      const qrX = RIGHT - qrSize;
      layout.page.ops.push("0 g");
      matrix.forEach((cells, r) =>
        cells.forEach((dark, c) => {
          if (dark) {
            layout.page.ops.push(
              `${(qrX + c * dot).toFixed(2)} ${(top + 6 - (r + 1) * dot).toFixed(2)} ${dot.toFixed(2)} ${dot.toFixed(2)} re f`,
            );
          }
        }),
      );
      layout.textRight(
        input.paymentQr.kind === "PAY_BY_SQUARE" ? "PAY by square" : t("scan"),
        RIGHT,
        top - qrSize - 4,
        { size: 8, gray: MUTED },
      );
    }
  }

  // ---- Footer on every page ----
  layout.pages.forEach((page, index) => {
    page.ops.push(
      `0.82 G 0.6 w ${LEFT} ${footerTop} m ${RIGHT} ${footerTop} l S`,
    );
    footerColumns.forEach((lines, i) =>
      lines.forEach((line, row) =>
        page.ops.push(
          layout.fonts.write(
            line,
            LEFT + widths.slice(0, i).reduce((sum, w) => sum + w + spread, 0),
            footerTop - 12 - row * 10,
            7.5,
            false,
            MUTED,
          ),
        ),
      ),
    );
    const number = t("page", {
      page: String(index + 1),
      pages: String(layout.pages.length),
    });
    page.ops.push(
      layout.fonts.write(
        number,
        (PAGE_WIDTH - textWidth(number, 7.5, false)) / 2,
        18,
        7.5,
        false,
        MUTED,
      ),
    );
  });

  return writePdfA({
    pages: layout.pages,
    fonts: layout.fonts,
    logo: input.logo ?? null,
    title: heading,
    date: input.issueDate,
    zugferdXml: input.zugferdXml || null,
  });
}

/**
 * ISO 20022 SEPA Credit Transfer (pain.001.001.03) XML generator & ISO 13616 IBAN validator.
 * Pure module: validates IBAN/BIC, sanitizes SEPA Latin text, builds strict XML, and computes SHA-256.
 */

import { createHash } from "node:crypto";

import {
  IBAN_COUNTRY_LENGTHS,
  isValidIban,
  normalizeIban,
} from "next-vibe/core/utils/iban";

import { escapeXml } from "@/finance/e-invoice/ubl";

const SEPA_TRANSLITERATIONS: Readonly<Record<string, string>> = {
  ß: "ss",
  ẞ: "SS",
  ł: "l",
  Ł: "L",
  đ: "d",
  Đ: "D",
  ø: "o",
  Ø: "O",
  æ: "ae",
  Æ: "AE",
  œ: "oe",
  Œ: "OE",
};

/** Whether bank accounts of this country are named by an IBAN. */
export function usesIban(country: string | null | undefined): boolean {
  return Boolean(country) && Object.hasOwn(IBAN_COUNTRY_LENGTHS, country ?? "");
}

/** Normalize an optional BIC/SWIFT code. */
export function normalizeBic(raw: string | null | undefined): string | null {
  const trimmed = raw?.replace(/\s+/g, "").toUpperCase() ?? "";
  return trimmed.length > 0 ? trimmed : null;
}

/** Validate ISO 9362 BIC (8 or 11 characters). */
export function isValidBic(raw: string): boolean {
  const bic = raw.replace(/\s+/g, "").toUpperCase();
  return /^[A-Z]{4}[A-Z]{2}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic);
}

/**
 * Sanitize text for the EPC SEPA pain.001.001.03 Latin character set:
 * a-z A-Z 0-9 / - ? : ( ) . , ' + Space
 * Transliterates diacritics, strips control/disallowed characters, and enforces maxLength.
 */
export function sanitizeSepaText(
  value: string,
  maxLength: number,
  fallback = "NOTPROVIDED",
): string {
  let mapped = "";
  for (const ch of value) {
    mapped += Object.hasOwn(SEPA_TRANSLITERATIONS, ch)
      ? SEPA_TRANSLITERATIONS[ch]
      : ch;
  }
  const transliterated = mapped
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "");

  const cleaned = transliterated
    .replace(/&/g, "+")
    .replace(/[^A-Za-z0-9/\-?:().,'+ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  const candidate = cleaned.length > 0 ? cleaned : fallback;
  return candidate.slice(0, maxLength).trim() || fallback.slice(0, maxLength);
}

/** Sanitize a SEPA identifier (MsgId, PmtInfId, EndToEndId — max 35 chars, no spaces). */
export function sanitizeSepaId(
  value: string,
  maxLength = 35,
  fallback = "NOTPROVIDED",
): string {
  const sanitized = sanitizeSepaText(value, maxLength, fallback)
    .replace(/\s+/g, "-")
    .replace(/^[-/]+|[-/]+$/g, "");
  const result = sanitized.slice(0, maxLength);
  return result.length > 0 ? result : fallback.slice(0, maxLength);
}

/** Parse a decimal monetary amount string or number into exact integer minor units (cents). */
export function amountToCents(amount: string | number): number {
  if (typeof amount === "number") {
    return Number.isFinite(amount) ? Math.round(amount * 100) : 0;
  }
  const trimmed = amount.trim();
  const match = /^(-)?(\d+)(?:\.(\d+))?$/.exec(trimmed);
  if (!match) {
    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? Math.round(parsed * 100) : 0;
  }
  const negative = match[1] === "-";
  const whole = Number(match[2]);
  const fracRaw = match[3] ?? "";
  const fracPadded = `${fracRaw}00`;
  const centsTwo = Number(fracPadded.slice(0, 2));
  const roundUp = fracPadded.length > 2 && Number(fracPadded[2]) >= 5 ? 1 : 0;
  const total = whole * 100 + centsTwo + roundUp;
  return negative ? -total : total;
}

/** Format exact integer minor units (cents) as a fixed 2-decimal string (e.g., "123.45"). */
export function formatCentsDecimal(cents: number): string {
  const sign = cents < 0 ? "-" : "";
  const abs = Math.abs(Math.round(cents));
  const whole = Math.floor(abs / 100);
  const fraction = String(abs % 100).padStart(2, "0");
  return `${sign}${whole}.${fraction}`;
}

export interface SepaPain001Item {
  endToEndId: string;
  amountCents: number;
  creditorName: string;
  creditorIban: string;
  creditorBic?: string | null;
  remittanceInfo: string;
}

export interface SepaPain001Input {
  messageId: string;
  paymentInfoId: string;
  creationDateTime: Date;
  requestedExecutionDate: string;
  debtorName: string;
  debtorIban: string;
  debtorBic?: string | null;
  currency: string;
  items: readonly SepaPain001Item[];
}

export interface SepaPain001Result {
  xml: string;
  sha256: string;
  nbOfTxs: number;
  ctrlSum: string;
}

export const SEPA_PAIN_001_NAMESPACE =
  "urn:iso:std:iso:20022:tech:xsd:pain.001.001.03";

function xmlNode(tag: string, value: string): string {
  return `<${tag}>${escapeXml(value)}</${tag}>`;
}

function formatIsoUtcSeconds(date: Date): string {
  return date.toISOString().replace(/\.\d{3}Z$/, "Z");
}

/** Compute deterministic SHA-256 hex digest of UTF-8 text content. */
export function sha256Hex(content: string): string {
  return createHash("sha256").update(content, "utf8").digest("hex");
}

/**
 * Build a strict, well-formed ISO 20022 SEPA Credit Transfer pain.001.001.03 XML document.
 * Caller must validate currency === "EUR", non-empty items, positive amounts, and valid IBANs.
 */
export function buildSepaPain001Xml(
  input: SepaPain001Input,
): SepaPain001Result {
  const nbOfTxs = input.items.length;
  const totalCents = input.items.reduce(
    (sum, item) => sum + item.amountCents,
    0,
  );
  const ctrlSum = formatCentsDecimal(totalCents);
  const msgId = sanitizeSepaId(input.messageId, 35, "MSG");
  const pmtInfId = sanitizeSepaId(input.paymentInfoId, 35, "PMT");
  const creDtTm = formatIsoUtcSeconds(input.creationDateTime);
  const debtorName = sanitizeSepaText(input.debtorName, 70, "Debtor");
  const debtorIban = normalizeIban(input.debtorIban);
  const debtorBic = normalizeBic(input.debtorBic);
  const currency = input.currency.trim().toUpperCase();

  const debtorAgentLines = debtorBic
    ? [
        "      <DbtrAgt>",
        "        <FinInstnId>",
        `          ${xmlNode("BIC", debtorBic)}`,
        "        </FinInstnId>",
        "      </DbtrAgt>",
      ]
    : [
        "      <DbtrAgt>",
        "        <FinInstnId>",
        "          <Othr>",
        "            <Id>NOTPROVIDED</Id>",
        "          </Othr>",
        "        </FinInstnId>",
        "      </DbtrAgt>",
      ];

  const txLines: string[] = [];
  for (const item of input.items) {
    const endToEndId = sanitizeSepaId(item.endToEndId, 35, "NOTPROVIDED");
    const amountStr = formatCentsDecimal(item.amountCents);
    const creditorName = sanitizeSepaText(item.creditorName, 70, "Creditor");
    const creditorIban = normalizeIban(item.creditorIban);
    const creditorBic = normalizeBic(item.creditorBic);
    const remittance = sanitizeSepaText(
      item.remittanceInfo,
      140,
      "Supplier payment",
    );

    txLines.push("      <CdtTrfTxInf>");
    txLines.push("        <PmtId>");
    txLines.push(`          ${xmlNode("EndToEndId", endToEndId)}`);
    txLines.push("        </PmtId>");
    txLines.push("        <Amt>");
    txLines.push(
      `          <InstdAmt Ccy="${escapeXml(currency)}">${escapeXml(amountStr)}</InstdAmt>`,
    );
    txLines.push("        </Amt>");
    if (creditorBic) {
      txLines.push("        <CdtrAgt>");
      txLines.push("          <FinInstnId>");
      txLines.push(`            ${xmlNode("BIC", creditorBic)}`);
      txLines.push("          </FinInstnId>");
      txLines.push("        </CdtrAgt>");
    }
    txLines.push("        <Cdtr>");
    txLines.push(`          ${xmlNode("Nm", creditorName)}`);
    txLines.push("        </Cdtr>");
    txLines.push("        <CdtrAcct>");
    txLines.push("          <Id>");
    txLines.push(`            ${xmlNode("IBAN", creditorIban)}`);
    txLines.push("          </Id>");
    txLines.push("        </CdtrAcct>");
    txLines.push("        <RmtInf>");
    txLines.push(`          ${xmlNode("Ustrd", remittance)}`);
    txLines.push("        </RmtInf>");
    txLines.push("      </CdtTrfTxInf>");
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<Document xmlns="${SEPA_PAIN_001_NAMESPACE}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">`,
    "  <CstmrCdtTrfInitn>",
    "    <GrpHdr>",
    `      ${xmlNode("MsgId", msgId)}`,
    `      ${xmlNode("CreDtTm", creDtTm)}`,
    `      ${xmlNode("NbOfTxs", String(nbOfTxs))}`,
    `      ${xmlNode("CtrlSum", ctrlSum)}`,
    "      <InitgPty>",
    `        ${xmlNode("Nm", debtorName)}`,
    "      </InitgPty>",
    "    </GrpHdr>",
    "    <PmtInf>",
    `      ${xmlNode("PmtInfId", pmtInfId)}`,
    "      <PmtMtd>TRF</PmtMtd>",
    "      <BtchBookg>true</BtchBookg>",
    `      ${xmlNode("NbOfTxs", String(nbOfTxs))}`,
    `      ${xmlNode("CtrlSum", ctrlSum)}`,
    "      <PmtTpInf>",
    "        <SvcLvl>",
    "          <Cd>SEPA</Cd>",
    "        </SvcLvl>",
    "      </PmtTpInf>",
    `      ${xmlNode("ReqdExctnDt", input.requestedExecutionDate)}`,
    "      <Dbtr>",
    `        ${xmlNode("Nm", debtorName)}`,
    "      </Dbtr>",
    "      <DbtrAcct>",
    "        <Id>",
    `          ${xmlNode("IBAN", debtorIban)}`,
    "        </Id>",
    "      </DbtrAcct>",
    ...debtorAgentLines,
    "      <ChrgBr>SLEV</ChrgBr>",
    ...txLines,
    "    </PmtInf>",
    "  </CstmrCdtTrfInitn>",
    "</Document>",
    "",
  ].join("\n");

  return {
    xml,
    sha256: sha256Hex(xml),
    nbOfTxs,
    ctrlSum,
  };
}

export { isValidIban, normalizeIban };

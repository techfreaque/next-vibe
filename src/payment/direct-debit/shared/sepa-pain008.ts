/**
 * ISO 20022 SEPA Direct Debit initiation (pain.008.001.02), pure.
 *
 * One payment information block per scheme (CORE / B2B) and sequence type
 * (FRST / RCUR), as banks require. Text is reduced to the SEPA Latin
 * character set with the same helpers as the credit transfer file.
 */

import { escapeXml } from "@/finance/e-invoice/ubl";
import {
  formatCentsDecimal,
  normalizeBic,
  normalizeIban,
  sanitizeSepaId,
  sanitizeSepaText,
  sha256Hex,
} from "@/payment/bill/payment-batch/sepa-pain001";

export const SEPA_PAIN_008_NAMESPACE =
  "urn:iso:std:iso:20022:tech:xsd:pain.008.001.02";

export interface SepaPain008Item {
  endToEndId: string;
  amountCents: number;
  mandateId: string;
  mandateSignedOn: string;
  debtorName: string;
  debtorIban: string;
  debtorBic: string | null;
  remittanceInfo: string;
  scheme: "CORE" | "B2B";
  sequenceType: "FRST" | "RCUR";
}

export interface SepaPain008Input {
  messageId: string;
  creationDateTime: Date;
  collectionDate: string;
  creditorName: string;
  creditorIban: string;
  creditorBic: string | null;
  creditorId: string;
  items: readonly SepaPain008Item[];
}

export interface SepaPain008Result {
  xml: string;
  sha256: string;
  nbOfTxs: number;
  ctrlSum: string;
}

function node(tag: string, value: string): string {
  return `<${tag}>${escapeXml(value)}</${tag}>`;
}

function agent(indent: string, tag: string, bic: string | null): string[] {
  return bic
    ? [
        `${indent}<${tag}>`,
        `${indent}  <FinInstnId>`,
        `${indent}    ${node("BIC", bic)}`,
        `${indent}  </FinInstnId>`,
        `${indent}</${tag}>`,
      ]
    : [
        `${indent}<${tag}>`,
        `${indent}  <FinInstnId>`,
        `${indent}    <Othr>`,
        `${indent}      <Id>NOTPROVIDED</Id>`,
        `${indent}    </Othr>`,
        `${indent}  </FinInstnId>`,
        `${indent}</${tag}>`,
      ];
}

export function buildSepaPain008Xml(
  input: SepaPain008Input,
): SepaPain008Result {
  const totalCents = input.items.reduce(
    (sum, item) => sum + item.amountCents,
    0,
  );
  const ctrlSum = formatCentsDecimal(totalCents);
  const msgId = sanitizeSepaId(input.messageId, 35, "MSG");
  const creditorName = sanitizeSepaText(input.creditorName, 70, "Creditor");
  const creditorIban = normalizeIban(input.creditorIban);
  const creditorBic = normalizeBic(input.creditorBic);
  const creditorId = input.creditorId.replace(/\s+/g, "").toUpperCase();

  const groups = new Map<string, SepaPain008Item[]>();
  for (const item of input.items) {
    const key = `${item.scheme}-${item.sequenceType}`;
    groups.set(key, [...(groups.get(key) ?? []), item]);
  }

  const blocks: string[] = [];
  let blockIndex = 0;
  for (const [key, items] of [...groups.entries()].toSorted(([a], [b]) =>
    a.localeCompare(b),
  )) {
    blockIndex += 1;
    const first = items[0];
    if (!first) {
      continue;
    }
    const groupCents = items.reduce((sum, item) => sum + item.amountCents, 0);
    blocks.push(
      "    <PmtInf>",
      `      ${node("PmtInfId", sanitizeSepaId(`${msgId}-${blockIndex}-${key}`, 35, "PMT"))}`,
      "      <PmtMtd>DD</PmtMtd>",
      "      <BtchBookg>true</BtchBookg>",
      `      ${node("NbOfTxs", String(items.length))}`,
      `      ${node("CtrlSum", formatCentsDecimal(groupCents))}`,
      "      <PmtTpInf>",
      "        <SvcLvl>",
      "          <Cd>SEPA</Cd>",
      "        </SvcLvl>",
      "        <LclInstrm>",
      `          ${node("Cd", first.scheme)}`,
      "        </LclInstrm>",
      `        ${node("SeqTp", first.sequenceType)}`,
      "      </PmtTpInf>",
      `      ${node("ReqdColltnDt", input.collectionDate)}`,
      "      <Cdtr>",
      `        ${node("Nm", creditorName)}`,
      "      </Cdtr>",
      "      <CdtrAcct>",
      "        <Id>",
      `          ${node("IBAN", creditorIban)}`,
      "        </Id>",
      "      </CdtrAcct>",
      ...agent("      ", "CdtrAgt", creditorBic),
      "      <ChrgBr>SLEV</ChrgBr>",
      "      <CdtrSchmeId>",
      "        <Id>",
      "          <PrvtId>",
      "            <Othr>",
      `              ${node("Id", creditorId)}`,
      "              <SchmeNm>",
      "                <Prtry>SEPA</Prtry>",
      "              </SchmeNm>",
      "            </Othr>",
      "          </PrvtId>",
      "        </Id>",
      "      </CdtrSchmeId>",
    );
    for (const item of items) {
      blocks.push(
        "      <DrctDbtTxInf>",
        "        <PmtId>",
        `          ${node("EndToEndId", sanitizeSepaId(item.endToEndId, 35, "NOTPROVIDED"))}`,
        "        </PmtId>",
        `        <InstdAmt Ccy="EUR">${formatCentsDecimal(item.amountCents)}</InstdAmt>`,
        "        <DrctDbtTx>",
        "          <MndtRltdInf>",
        `            ${node("MndtId", sanitizeSepaId(item.mandateId, 35, "MANDATE"))}`,
        `            ${node("DtOfSgntr", item.mandateSignedOn)}`,
        "          </MndtRltdInf>",
        "        </DrctDbtTx>",
        ...agent("        ", "DbtrAgt", normalizeBic(item.debtorBic)),
        "        <Dbtr>",
        `          ${node("Nm", sanitizeSepaText(item.debtorName, 70, "Debtor"))}`,
        "        </Dbtr>",
        "        <DbtrAcct>",
        "          <Id>",
        `            ${node("IBAN", normalizeIban(item.debtorIban))}`,
        "          </Id>",
        "        </DbtrAcct>",
        "        <RmtInf>",
        `          ${node("Ustrd", sanitizeSepaText(item.remittanceInfo, 140, "Invoice"))}`,
        "        </RmtInf>",
        "      </DrctDbtTxInf>",
      );
    }
    blocks.push("    </PmtInf>");
  }

  const xml = [
    '<?xml version="1.0" encoding="UTF-8"?>',
    `<Document xmlns="${SEPA_PAIN_008_NAMESPACE}" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance">`,
    "  <CstmrDrctDbtInitn>",
    "    <GrpHdr>",
    `      ${node("MsgId", msgId)}`,
    `      ${node("CreDtTm", input.creationDateTime.toISOString().replace(/\.\d{3}Z$/, "Z"))}`,
    `      ${node("NbOfTxs", String(input.items.length))}`,
    `      ${node("CtrlSum", ctrlSum)}`,
    "      <InitgPty>",
    `        ${node("Nm", creditorName)}`,
    "      </InitgPty>",
    "    </GrpHdr>",
    ...blocks,
    "  </CstmrDrctDbtInitn>",
    "</Document>",
    "",
  ].join("\n");

  return { xml, sha256: sha256Hex(xml), nbOfTxs: input.items.length, ctrlSum };
}

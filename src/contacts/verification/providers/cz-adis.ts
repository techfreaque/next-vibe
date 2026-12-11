/**
 * Czech VAT payer register (ADIS, Ministry of Finance): the free public SOAP
 * service that states whether a VAT payer is "unreliable" and lists the bank
 * accounts it published (§ 96 and § 106a of the Czech VAT Act). Paying a
 * supplier on an account outside that list makes the buyer liable for the
 * supplier's VAT, so a mismatch is a warning.
 */

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import { czechAccountToIban } from "./iban";
import { unavailableOutcome } from "./outcomes";
import {
  bytesToText,
  identifierDigits,
  normalizeIban,
  xmlBlocks,
  xmlElements,
} from "./text";
import type { VerificationAdapter, VerificationOutcome } from "./types";

export const CZ_ADIS_URL =
  "https://adisrws.mfcr.cz/adistc/axis2/services/rozhraniCRPDPH.rozhraniCRPDPHSOAP";

const ATTRIBUTION = "Ministry of Finance of the Czech Republic, ADIS";

export function czAdisRequestBody(dic: string): string {
  return [
    '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:roz="http://adis.mfcr.cz/rozhraniCRPDPH/">',
    "<soapenv:Body><roz:StatusNespolehlivyPlatceRequest>",
    `<roz:dic>${dic}</roz:dic>`,
    "</roz:StatusNespolehlivyPlatceRequest></soapenv:Body></soapenv:Envelope>",
  ].join("");
}

export interface CzAdisAnswer {
  /** "NE" reliable, "ANO" unreliable, "NENALEZEN" not a VAT payer. */
  reliability: string;
  publishedIbans: string[];
  answerDate: string | null;
}

/** Parses the SOAP answer; null when it does not follow the contract. */
export function parseCzAdisAnswer(xml: string): CzAdisAnswer | null {
  const status = xmlElements(xml, "status")[0];
  if (status?.["statusCode"] !== "0") {
    return null;
  }
  const payerBlock = xmlBlocks(xml, "statusPlatceDPH")[0] ?? "";
  const payer = xmlElements(xml, "statusPlatceDPH")[0];
  const reliability = payer?.["nespolehlivyPlatce"];
  if (!reliability) {
    return null;
  }
  const ibans = new Set<string>();
  for (const account of xmlElements(payerBlock, "standardniUcet")) {
    const iban = czechAccountToIban(
      account["predcisli"],
      account["cislo"] ?? "",
      account["kodBanky"] ?? "",
    );
    if (iban) {
      ibans.add(iban);
    }
  }
  for (const account of xmlElements(payerBlock, "nestandardniUcet")) {
    const iban = normalizeIban(account["cislo"]);
    if (iban) {
      ibans.add(iban);
    }
  }
  return {
    reliability,
    publishedIbans: [...ibans].toSorted(),
    answerDate: status["odpovedGenerovana"] ?? null,
  };
}

export const czAdisAdapter: VerificationAdapter = {
  provider: VerificationProvider.CZ_ADIS,
  kinds: [
    VerificationCheckKind.VAT_REGISTRATION,
    VerificationCheckKind.BANK_ACCOUNT,
  ],
  async run(subject, context, kind): Promise<VerificationOutcome> {
    const dic =
      identifierDigits(subject.vatNumber, "CZ") ??
      identifierDigits(subject.taxId, "CZ");
    if (!dic) {
      return {
        status: VerificationStatus.MISSING_IDENTIFIER,
        subject: null,
        sourceDate: null,
        details: {},
      };
    }
    const subjectLabel = `CZ${dic}`;
    const response = await context.transport({
      url: CZ_ADIS_URL,
      method: "POST",
      headers: {
        "content-type": "text/xml; charset=utf-8",
        soapaction: "getStatusNespolehlivyPlatce",
      },
      body: czAdisRequestBody(dic),
    });
    const answer =
      response.networkError === null && response.status < 500
        ? parseCzAdisAnswer(bytesToText(response.body))
        : null;
    if (!answer) {
      return unavailableOutcome(subjectLabel, response);
    }
    const base = {
      subject: subjectLabel,
      sourceDate: answer.answerDate,
    };
    if (answer.reliability === "NENALEZEN") {
      return {
        ...base,
        status: VerificationStatus.NOT_REGISTERED,
        details: { attribution: ATTRIBUTION, publishedIbans: [] },
      };
    }
    const unreliablePayer = answer.reliability === "ANO";
    if (kind === VerificationCheckKind.VAT_REGISTRATION) {
      return {
        ...base,
        status: unreliablePayer
          ? VerificationStatus.WARNING
          : VerificationStatus.VERIFIED,
        details: {
          attribution: ATTRIBUTION,
          unreliablePayer,
          warnings: unreliablePayer ? ["unreliablePayer"] : [],
        },
      };
    }
    const partnerIban = normalizeIban(subject.iban);
    const published =
      partnerIban !== null && answer.publishedIbans.includes(partnerIban);
    return {
      ...base,
      status:
        partnerIban === null
          ? VerificationStatus.MISSING_IDENTIFIER
          : published
            ? VerificationStatus.VERIFIED
            : VerificationStatus.WARNING,
      details: {
        attribution: ATTRIBUTION,
        publishedIbans: answer.publishedIbans,
        partnerIban,
        unreliablePayer,
        warnings: partnerIban !== null && !published ? ["unpublishedIban"] : [],
      },
    };
  },
};

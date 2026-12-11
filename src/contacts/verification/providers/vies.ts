/**
 * EU VIES (VAT Information Exchange System) via the Commission's public REST
 * API. Answers whether a VAT number is valid for intra-EU supplies today.
 * Free, no key. With the own company's VAT id as requester the answer carries
 * a consultation number, which is the dated proof of the check.
 */

import { z } from "zod";

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import { unavailableOutcome } from "./outcomes";
import { readJson } from "./text";
import type { VerificationAdapter, VerificationOutcome } from "./types";

export const VIES_CHECK_URL =
  "https://ec.europa.eu/taxation_customs/vies/rest-api/check-vat-number";

/** Error codes that mean "the register could not answer", not "invalid". */
const VIES_UNAVAILABLE_ERRORS = new Set([
  "SERVICE_UNAVAILABLE",
  "MS_UNAVAILABLE",
  "TIMEOUT",
  "GLOBAL_MAX_CONCURRENT_REQ",
  "GLOBAL_MAX_CONCURRENT_REQ_TIME",
  "MS_MAX_CONCURRENT_REQ",
  "MS_MAX_CONCURRENT_REQ_TIME",
  "VAT_BLOCKED",
  "IP_BLOCKED",
]);

const viesAnswerSchema = z.object({
  valid: z.boolean().optional(),
  requestDate: z.string().optional(),
  requestIdentifier: z.string().optional(),
  name: z.string().optional(),
  address: z.string().optional(),
  actionSucceed: z.boolean().optional(),
  errorWrappers: z.array(z.object({ error: z.string().optional() })).optional(),
});

/** VIES uses EL for Greece. */
function viesCountryCode(country: string): string {
  return country === "GR" ? "EL" : country;
}

/** Splits "DE 123 456 789" into DE + 123456789; the country is the fallback prefix. */
export function splitVatNumber(
  vatNumber: string | null,
  country: string | null,
): { countryCode: string; number: string } | null {
  const cleaned = (vatNumber ?? "").replaceAll(/[\s.-]+/gu, "").toUpperCase();
  if (cleaned.length === 0) {
    return null;
  }
  const prefixed = /^([A-Z]{2})([0-9A-Z+*]{2,13})$/u.exec(cleaned);
  if (prefixed?.[1] && prefixed[2]) {
    return { countryCode: viesCountryCode(prefixed[1]), number: prefixed[2] };
  }
  if (country && /^[0-9A-Z+*]{2,13}$/u.test(cleaned)) {
    return { countryCode: viesCountryCode(country), number: cleaned };
  }
  return null;
}

function viesText(value: string | undefined): string | null {
  const text = value?.trim();
  return text && text !== "---" ? text : null;
}

export const viesAdapter: VerificationAdapter = {
  provider: VerificationProvider.EU_VIES,
  kinds: [VerificationCheckKind.VIES],
  async run(subject, context): Promise<VerificationOutcome> {
    const vat = splitVatNumber(subject.vatNumber, subject.country);
    if (!vat) {
      return {
        status: VerificationStatus.MISSING_IDENTIFIER,
        subject: null,
        sourceDate: null,
        details: {},
      };
    }
    const subjectLabel = `${vat.countryCode}${vat.number}`;
    const response = await context.transport({
      url: VIES_CHECK_URL,
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        countryCode: vat.countryCode,
        vatNumber: vat.number,
        ...(subject.requester
          ? {
              requesterMemberStateCode: subject.requester.countryCode,
              requesterNumber: subject.requester.vatNumber,
            }
          : {}),
      }),
    });
    const answer =
      response.networkError === null && response.status < 500
        ? readJson(response.body, viesAnswerSchema)
        : null;
    if (!answer) {
      return unavailableOutcome(subjectLabel, response);
    }
    const errorCode = answer.errorWrappers?.[0]?.error ?? null;
    if (errorCode !== null || answer.valid === undefined) {
      const code = errorCode ?? "NO_RESULT";
      return {
        status: VIES_UNAVAILABLE_ERRORS.has(code)
          ? VerificationStatus.UNAVAILABLE
          : VerificationStatus.NOT_REGISTERED,
        subject: subjectLabel,
        sourceDate: null,
        details: { errorCode: code },
        unexpectedResponse: errorCode === null,
      };
    }
    const registryName = viesText(answer.name);
    return {
      status: answer.valid
        ? VerificationStatus.VERIFIED
        : VerificationStatus.NOT_REGISTERED,
      subject: subjectLabel,
      sourceDate: answer.requestDate?.slice(0, 10) ?? null,
      details: {
        registryName,
        registryAddress: viesText(answer.address),
        consultationNumber: viesText(answer.requestIdentifier),
        attribution: "European Commission, VIES",
      },
    };
  },
};

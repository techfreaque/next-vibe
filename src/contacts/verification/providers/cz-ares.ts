/**
 * Czech business register (ARES, Ministry of Finance) public REST API: name,
 * seat, legal form, founding and dissolution dates by company number (IČO).
 * Free, no key. Only company-level facts are kept, never people.
 */

import { z } from "zod";

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import { unavailableOutcome } from "./outcomes";
import { identifierDigits, isoDay, readJson } from "./text";
import type { VerificationAdapter, VerificationOutcome } from "./types";

export const CZ_ARES_URL =
  "https://ares.gov.cz/ekonomicke-subjekty-v-be/rest/ekonomicke-subjekty";

const ATTRIBUTION = "Ministry of Finance of the Czech Republic, ARES";

const aresSubjectSchema = z.object({
  ico: z.string(),
  obchodniJmeno: z.string().optional(),
  sidlo: z.object({ textovaAdresa: z.string().optional() }).optional(),
  pravniForma: z.string().optional(),
  datumVzniku: z.string().optional(),
  datumZaniku: z.string().optional(),
  datumAktualizace: z.string().optional(),
});

export const czAresAdapter: VerificationAdapter = {
  provider: VerificationProvider.CZ_ARES,
  kinds: [VerificationCheckKind.LEGAL_ENTITY],
  async run(subject, context): Promise<VerificationOutcome> {
    const ico = identifierDigits(subject.registrationNumber);
    if (!ico || ico.length > 8) {
      return {
        status: VerificationStatus.MISSING_IDENTIFIER,
        subject: null,
        sourceDate: null,
        details: {},
      };
    }
    const padded = ico.padStart(8, "0");
    const response = await context.transport({
      url: `${CZ_ARES_URL}/${padded}`,
      method: "GET",
      headers: { accept: "application/json" },
    });
    if (response.status === 404) {
      return {
        status: VerificationStatus.NOT_REGISTERED,
        subject: padded,
        sourceDate: null,
        details: { attribution: ATTRIBUTION },
      };
    }
    const answer =
      response.status === 200
        ? readJson(response.body, aresSubjectSchema)
        : null;
    if (!answer) {
      return unavailableOutcome(padded, response);
    }
    const terminatedOn = isoDay(answer.datumZaniku);
    return {
      status:
        terminatedOn !== null
          ? VerificationStatus.WARNING
          : VerificationStatus.VERIFIED,
      subject: padded,
      sourceDate: isoDay(answer.datumAktualizace),
      details: {
        registryName: answer.obchodniJmeno ?? null,
        registryAddress: answer.sidlo?.textovaAdresa ?? null,
        legalForm: answer.pravniForma ?? null,
        registeredSince: isoDay(answer.datumVzniku),
        terminatedOn,
        attribution: ATTRIBUTION,
        warnings: terminatedOn !== null ? ["terminated"] : [],
      },
    };
  },
};

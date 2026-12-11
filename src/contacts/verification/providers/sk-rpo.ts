/**
 * Slovak register of legal entities (RPO, Statistical Office) public REST
 * API: name, seat, founding and dissolution by company number (IČO). Free,
 * no key, CC BY 4.0 (attribution kept with every result). Only company-level
 * facts are kept; statutory bodies (people) are never read.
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

export const SK_RPO_SEARCH_URL = "https://api.statistics.sk/rpo/v1/search";

const ATTRIBUTION =
  "Statistical Office of the Slovak Republic, RPO (CC BY 4.0)";

const datedValueSchema = z.object({
  value: z.string().optional(),
  validFrom: z.string().optional(),
  validTo: z.string().optional(),
});

const rpoSearchSchema = z.object({
  results: z.array(
    z.object({
      id: z.number().optional(),
      dbModificationDate: z.string().optional(),
      fullNames: z.array(datedValueSchema).optional(),
      addresses: z
        .array(
          z.object({
            formatedAddress: z.string().optional(),
            validFrom: z.string().optional(),
            validTo: z.string().optional(),
          }),
        )
        .optional(),
      establishment: z.string().optional(),
      termination: z.string().optional(),
    }),
  ),
});

/** The entry valid today: no end date, else the latest end date. */
function currentEntry<T extends { validTo?: string }>(
  entries: readonly T[] | undefined,
): T | null {
  if (!entries || entries.length === 0) {
    return null;
  }
  const open = entries.find((entry) => !entry.validTo);
  if (open) {
    return open;
  }
  return (
    entries.toSorted((a, b) =>
      (b.validTo ?? "").localeCompare(a.validTo ?? ""),
    )[0] ?? null
  );
}

export const skRpoAdapter: VerificationAdapter = {
  provider: VerificationProvider.SK_RPO,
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
      url: `${SK_RPO_SEARCH_URL}?identifier=${padded}`,
      method: "GET",
      headers: { accept: "application/json" },
    });
    const answer =
      response.status === 200 ? readJson(response.body, rpoSearchSchema) : null;
    if (!answer) {
      return unavailableOutcome(padded, response);
    }
    // Prefer an entity that still exists when the number was reused.
    const entity =
      answer.results.find((result) => !result.termination) ?? answer.results[0];
    if (!entity) {
      return {
        status: VerificationStatus.NOT_REGISTERED,
        subject: padded,
        sourceDate: null,
        details: { attribution: ATTRIBUTION },
      };
    }
    const terminatedOn = isoDay(entity.termination);
    return {
      status:
        terminatedOn !== null
          ? VerificationStatus.WARNING
          : VerificationStatus.VERIFIED,
      subject: padded,
      sourceDate: isoDay(entity.dbModificationDate),
      details: {
        registryName: currentEntry(entity.fullNames)?.value ?? null,
        registryAddress:
          currentEntry(entity.addresses)?.formatedAddress ?? null,
        registeredSince: isoDay(entity.establishment),
        terminatedOn,
        attribution: ATTRIBUTION,
        warnings: terminatedOn !== null ? ["terminated"] : [],
      },
    };
  },
};

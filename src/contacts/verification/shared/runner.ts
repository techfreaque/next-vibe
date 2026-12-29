/**
 * Runs the public-register checks for one contact: picks the source per check
 * from the country profile, calls the adapter, and adds the name comparison.
 * No database access, so it runs the same way in tests with a recorded
 * transport. Server-only (the adapters use zlib).
 */

import "server-only";

import { checkEuVatId, vatIdCountry } from "@/tax/compliance/identifiers";

import {
  VerificationCheckKind,
  type VerificationCheckKindValue,
  VerificationProvider,
  type VerificationProviderValue,
  VerificationStatus,
} from "../enum";
import { verificationAdapterFor } from "../providers/registry";
import { namesMatch } from "../providers/text";
import type {
  HttpTransport,
  VerificationOutcome,
  VerificationSubject,
} from "../providers/types";
import {
  partnerVerificationCountry,
  resolveVerificationProfile,
  resolveVerificationSource,
  VERIFICATION_CHECK_ORDER,
} from "./profile";

export interface PartnerForVerification {
  name: string;
  country: string | null;
  vatNumber: string | null;
  taxId: string | null;
  registrationNumber: string | null;
  iban: string | null;
  postalCode: string | null;
}

export interface CompanyForVerification {
  vatNumber: string | null;
}

export interface PartnerCheckResult {
  kind: typeof VerificationCheckKindValue;
  provider: typeof VerificationProviderValue;
  /** False for checks without a source: nothing was asked, nothing to save. */
  ran: boolean;
  outcome: VerificationOutcome;
}

/** Checks whose register name should match the contact name. */
const NAME_CHECKED_KINDS: readonly (typeof VerificationCheckKindValue)[] = [
  VerificationCheckKind.VIES,
  VerificationCheckKind.LEGAL_ENTITY,
  VerificationCheckKind.FINANCIAL_STATEMENTS,
];

function requesterFor(
  company: CompanyForVerification,
): VerificationSubject["requester"] {
  const vat = (company.vatNumber ?? "").replaceAll(/\s+/gu, "").toUpperCase();
  if (checkEuVatId(vat) !== "ok") {
    return null;
  }
  const prefix = vat.slice(0, 2);
  return { countryCode: prefix, vatNumber: vat.slice(2) };
}

function withNameComparison(
  kind: typeof VerificationCheckKindValue,
  partnerName: string,
  outcome: VerificationOutcome,
): VerificationOutcome {
  const registryName = outcome.details.registryName;
  if (!registryName || !NAME_CHECKED_KINDS.includes(kind)) {
    return outcome;
  }
  const nameMatches = namesMatch(registryName, partnerName);
  return {
    ...outcome,
    details: {
      ...outcome.details,
      nameMatches,
      warnings: nameMatches
        ? outcome.details.warnings
        : [...(outcome.details.warnings ?? []), "nameMismatch"],
    },
  };
}

export async function runPartnerChecks(input: {
  partner: PartnerForVerification;
  company: CompanyForVerification;
  kinds: readonly (typeof VerificationCheckKindValue)[] | null;
  transport: HttpTransport;
  now: Date;
}): Promise<PartnerCheckResult[]> {
  const { partner } = input;
  const country = partnerVerificationCountry(
    partner.country,
    partner.vatNumber,
  );
  const vatCountry = vatIdCountry(partner.vatNumber);
  const profile = resolveVerificationProfile(country);
  const subject: VerificationSubject = {
    partnerName: partner.name,
    country,
    vatNumber: partner.vatNumber,
    taxId: partner.taxId,
    registrationNumber: partner.registrationNumber,
    iban: partner.iban,
    postalCode: partner.postalCode,
    requester: requesterFor(input.company),
  };
  const kinds = VERIFICATION_CHECK_ORDER.filter(
    (kind) => input.kinds === null || input.kinds.includes(kind),
  );

  const results: PartnerCheckResult[] = [];
  for (const kind of kinds) {
    const source = resolveVerificationSource(country, vatCountry, kind);
    const adapter =
      "provider" in source ? verificationAdapterFor(source.provider) : null;
    if (!adapter || !("provider" in source)) {
      results.push({
        kind,
        provider: VerificationProvider.NONE,
        ran: false,
        outcome: {
          status: VerificationStatus.NOT_CONFIGURED,
          subject: null,
          sourceDate: null,
          details: {
            notConfiguredReason: "reason" in source ? source.reason : null,
          },
        },
      });
      continue;
    }
    const outcome = await adapter.run(
      subject,
      {
        transport: input.transport,
        now: input.now,
        statementOverdueMonths: profile.statementOverdueMonths,
      },
      kind,
    );
    results.push({
      kind,
      provider: source.provider,
      ran: true,
      outcome: withNameComparison(kind, partner.name, outcome),
    });
  }
  return results;
}

/**
 * Country profiles for contact verification.
 *
 * Which free public register answers which check is decided here, by the
 * contact's country. No adapter is called outside its profile, and every
 * check without a source states why ("not configured"), so a missing check
 * is never mistaken for a clean one.
 *
 * Adding a country = one profile entry plus its adapters; endpoints stay the
 * same for every country. Pure and client-safe.
 */

import { isEuCountry, vatIdCountry } from "@/tax/compliance/identifiers";

import {
  VerificationCheckKind,
  type VerificationCheckKindValue,
  VerificationNotConfiguredReason,
  type VerificationNotConfiguredReasonValue,
  VerificationProvider,
  type VerificationProviderValue,
} from "../enum";

export type VerificationSource =
  | { provider: typeof VerificationProviderValue }
  | { reason: typeof VerificationNotConfiguredReasonValue };

export interface VerificationCountryProfile {
  country: string;
  sources: Partial<
    Record<typeof VerificationCheckKindValue, VerificationSource>
  >;
  /**
   * Statements count as overdue when the newest one ends more than this many
   * months ago (filing deadline plus a grace period).
   */
  statementOverdueMonths: number;
}

/** Results older than this are shown as due for a recheck. */
export const VERIFICATION_STALE_DAYS = 30;

export const VERIFICATION_CHECK_ORDER: readonly (typeof VerificationCheckKindValue)[] =
  [
    VerificationCheckKind.VIES,
    VerificationCheckKind.VAT_REGISTRATION,
    VerificationCheckKind.BANK_ACCOUNT,
    VerificationCheckKind.LEGAL_ENTITY,
    VerificationCheckKind.FINANCIAL_STATEMENTS,
    VerificationCheckKind.TAX_DEBTOR,
    VerificationCheckKind.INSOLVENCY,
  ];

const PROFILES: Record<string, VerificationCountryProfile> = {
  SK: {
    country: "SK",
    statementOverdueMonths: 24,
    sources: {
      // The national VAT payer and bank account lists are only served by the
      // Financial Administration open-data API with a registered key (and a
      // non-commercial licence on the account list): not connected.
      [VerificationCheckKind.VAT_REGISTRATION]: {
        reason: VerificationNotConfiguredReason.KEY_REQUIRED,
      },
      [VerificationCheckKind.BANK_ACCOUNT]: {
        reason: VerificationNotConfiguredReason.KEY_REQUIRED,
      },
      [VerificationCheckKind.LEGAL_ENTITY]: {
        provider: VerificationProvider.SK_RPO,
      },
      [VerificationCheckKind.FINANCIAL_STATEMENTS]: {
        provider: VerificationProvider.SK_RUZ,
      },
      [VerificationCheckKind.TAX_DEBTOR]: {
        provider: VerificationProvider.SK_FS_DEBTORS,
      },
      [VerificationCheckKind.INSOLVENCY]: {
        reason: VerificationNotConfiguredReason.NO_FREE_SOURCE,
      },
    },
  },
  CZ: {
    country: "CZ",
    statementOverdueMonths: 24,
    sources: {
      [VerificationCheckKind.VAT_REGISTRATION]: {
        provider: VerificationProvider.CZ_ADIS,
      },
      [VerificationCheckKind.BANK_ACCOUNT]: {
        provider: VerificationProvider.CZ_ADIS,
      },
      [VerificationCheckKind.LEGAL_ENTITY]: {
        provider: VerificationProvider.CZ_ARES,
      },
      [VerificationCheckKind.FINANCIAL_STATEMENTS]: {
        reason: VerificationNotConfiguredReason.NO_FREE_SOURCE,
      },
      [VerificationCheckKind.TAX_DEBTOR]: {
        reason: VerificationNotConfiguredReason.NO_FREE_SOURCE,
      },
      [VerificationCheckKind.INSOLVENCY]: {
        provider: VerificationProvider.CZ_ISIR,
      },
    },
  },
};

const DEFAULT_STATEMENT_OVERDUE_MONTHS = 24;

/** Country of a contact: its address country, else its VAT id prefix. */
export function partnerVerificationCountry(
  country: string | null | undefined,
  vatNumber: string | null | undefined,
): string | null {
  const explicit = country?.trim().toUpperCase();
  if (explicit && /^[A-Z]{2}$/.test(explicit)) {
    return explicit;
  }
  return vatIdCountry(vatNumber);
}

export function resolveVerificationProfile(
  country: string | null,
): VerificationCountryProfile {
  const known = country ? PROFILES[country] : undefined;
  return (
    known ?? {
      country: country ?? "",
      statementOverdueMonths: DEFAULT_STATEMENT_OVERDUE_MONTHS,
      sources: {},
    }
  );
}

/**
 * Source for one check. VIES applies to every EU member state; everything
 * else comes from the country profile.
 */
export function resolveVerificationSource(
  country: string | null,
  vatCountry: string | null,
  kind: typeof VerificationCheckKindValue,
): VerificationSource {
  if (kind === VerificationCheckKind.VIES) {
    return isEuCountry(vatCountry ?? country)
      ? { provider: VerificationProvider.EU_VIES }
      : { reason: VerificationNotConfiguredReason.COUNTRY };
  }
  const source = resolveVerificationProfile(country).sources[kind];
  return source ?? { reason: VerificationNotConfiguredReason.COUNTRY };
}

export function isStaleVerification(
  checkedAt: Date,
  now: Date,
  staleDays: number = VERIFICATION_STALE_DAYS,
): boolean {
  return now.getTime() - checkedAt.getTime() > staleDays * 86_400_000;
}

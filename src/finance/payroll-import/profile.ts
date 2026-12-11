/**
 * Payroll country profile.
 *
 * One entry per country for which suggested payroll account codes are
 * available. Everything country-specific (account codes, review state) lives
 * here, never in the parser or the repositories. Countries without an entry
 * get an explicit "not configured for this country" state: no suggested
 * mapping and no GL posting, never a wrong default.
 *
 * DRAFT: the suggested codes mirror the published statutory chart of accounts
 * for the country, but the mapping of statutory contributions has not been
 * signed off by a payroll accountant. It is always shown as a draft that needs
 * accountant review (accountant sign-off pending).
 */

import { getCountryProfile } from "@/tax/compliance/profiles";

import type { PayrollLegKey } from "./enum";

export type PayrollSuggestedCodes = Record<PayrollLegKey, string | null>;

export interface PayrollCountryProfile {
  id: string;
  country: string;
  /** Always a draft until an accountant signs the mapping off. */
  review: "DRAFT_NEEDS_ACCOUNTANT_REVIEW";
  /** Synthetic chart account code suggested per payroll GL leg. */
  suggestedAccountCodes: PayrollSuggestedCodes;
}

/**
 * Slovak double-entry chart (MF SR 23054/2002-92 Appendix 1): 521 wages,
 * 524 statutory social insurance expense, 331 employees, 336 social and
 * health insurance settlement, 342 other direct taxes, 333 other liabilities
 * to employees. Draft, needs accountant review.
 */
const SK_PAYROLL_PROFILE: PayrollCountryProfile = {
  id: "SK_PAYROLL_DRAFT_2026",
  country: "SK",
  review: "DRAFT_NEEDS_ACCOUNTANT_REVIEW",
  suggestedAccountCodes: {
    GROSS_WAGE_EXPENSE: "521",
    EMPLOYER_SOCIAL_EXPENSE: "524",
    EMPLOYER_HEALTH_EXPENSE: "524",
    NET_WAGES_PAYABLE: "331",
    INCOME_TAX_PAYABLE: "342",
    SOCIAL_FUND_PAYABLE: "336",
    HEALTH_FUND_PAYABLE: "336",
    OTHER_DEDUCTIONS_PAYABLE: "333",
  },
};

const PAYROLL_PROFILES: readonly PayrollCountryProfile[] = [SK_PAYROLL_PROFILE];

/** Resolve the payroll profile of a company country, undefined when none. */
export function getPayrollProfile(
  country: string | null | undefined,
): PayrollCountryProfile | undefined {
  const resolved = getCountryProfile(country).country;
  return PAYROLL_PROFILES.find((profile) => profile.country === resolved);
}

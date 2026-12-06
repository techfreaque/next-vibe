import {
  type CountryProfile,
  getCountryProfile,
} from "@/tax/compliance/profiles";

import { TaxVerification, type TaxVerificationValues } from "./enum";

interface AssetTaxVerification {
  countryProfile: CountryProfile["country"];
  taxVerification: (typeof TaxVerificationValues)[number];
}

// Verification reference, not a calculator: Slovak Income Tax Act 595/2003
// §§ 22–29, 47 and Annex 1, consolidated text effective 1 January 2026.
// https://www.slov-lex.sk/ezbierky/pravne-predpisy/SK/ZZ/2003/595/20260101
// Future calculation needs evidence of the classification, eligibility, tax-only
// cost basis, applicable tax periods and legislation across the asset's tax life.
export function getAssetTaxVerification(
  companyCountry: string | null,
): AssetTaxVerification {
  const profile = getCountryProfile(companyCountry);
  return {
    countryProfile: profile.country,
    taxVerification:
      profile.country === "SK"
        ? TaxVerification.NEEDS_VERIFICATION
        : TaxVerification.UNAVAILABLE,
  };
}

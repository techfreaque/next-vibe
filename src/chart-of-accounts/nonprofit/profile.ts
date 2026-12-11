/**
 * Country profiles for non-profit statements.
 *
 * Each profile lists the activity spheres the country's rules separate
 * (first = where untagged bookings go), which spheres are usually taxable,
 * an optional gross-receipts threshold, and the legal basis. Every profile is
 * a DRAFT for accountant review: the statements built from it are working
 * papers, never certified or filing-ready. Countries without a profile get a
 * generic mission / trading split. Client-safe (pure data).
 */

import { NonprofitSphere, type NonprofitSphereType } from "./enum";

export interface NonprofitThreshold {
  sphere: NonprofitSphereType;
  /** Gross receipts per calendar year, decimal string in `currency`. */
  grossReceipts: string;
  currency: string;
  legalBasis: string;
}

export interface NonprofitProfile {
  country: string;
  spheres: readonly NonprofitSphereType[];
  taxableSpheres: readonly NonprofitSphereType[];
  threshold: NonprofitThreshold | null;
  legalBasis: readonly string[];
  /** True for the generic fallback. */
  generic: boolean;
}

const PROFILES: readonly NonprofitProfile[] = [
  {
    country: "SK",
    spheres: [NonprofitSphere.MAIN, NonprofitSphere.BUSINESS],
    taxableSpheres: [NonprofitSphere.BUSINESS],
    threshold: null,
    legalBasis: [
      "SK Act 431/2002 Coll. on accounting",
      "SK Act 595/2003 Coll. (income tax) § 12 (3)",
      "SK Measure MF/24975/2010-74 (single-entry non-profit accounting)",
    ],
    generic: false,
  },
  {
    country: "CZ",
    spheres: [NonprofitSphere.MAIN, NonprofitSphere.BUSINESS],
    taxableSpheres: [NonprofitSphere.BUSINESS],
    threshold: null,
    legalBasis: [
      "CZ Act 563/1991 Coll. on accounting",
      "CZ Decree 504/2002 Coll. (non-profit accounting units)",
    ],
    generic: false,
  },
  {
    country: "DE",
    spheres: [
      NonprofitSphere.IDEAL,
      NonprofitSphere.ASSET_MANAGEMENT,
      NonprofitSphere.PURPOSE_OPERATION,
      NonprofitSphere.COMMERCIAL,
    ],
    taxableSpheres: [NonprofitSphere.COMMERCIAL],
    threshold: {
      sphere: NonprofitSphere.COMMERCIAL,
      grossReceipts: "45000",
      currency: "EUR",
      legalBasis: "DE AO § 64 (3)",
    },
    legalBasis: ["DE AO §§ 14, 64, 65"],
    generic: false,
  },
  {
    country: "AT",
    spheres: [
      NonprofitSphere.IDEAL,
      NonprofitSphere.ASSET_MANAGEMENT,
      NonprofitSphere.PURPOSE_OPERATION,
      NonprofitSphere.COMMERCIAL,
    ],
    taxableSpheres: [NonprofitSphere.COMMERCIAL],
    threshold: null,
    legalBasis: ["AT BAO §§ 34-47", "AT Vereinsgesetz 2002 §§ 21, 22"],
    generic: false,
  },
  {
    country: "PL",
    spheres: [
      NonprofitSphere.STATUTORY_UNPAID,
      NonprofitSphere.STATUTORY_PAID,
      NonprofitSphere.BUSINESS,
    ],
    taxableSpheres: [NonprofitSphere.BUSINESS],
    threshold: null,
    legalBasis: [
      "PL Accounting Act of 29 September 1994, Annex 6",
      "PL Act of 24 April 2003 on public benefit activity and volunteering",
    ],
    generic: false,
  },
];

const GENERIC: NonprofitProfile = {
  country: "XX",
  spheres: [NonprofitSphere.MISSION, NonprofitSphere.TRADING],
  taxableSpheres: [NonprofitSphere.TRADING],
  threshold: null,
  legalBasis: [],
  generic: true,
};

export function getNonprofitProfile(country: string | null): NonprofitProfile {
  const code = country?.trim().toUpperCase();
  return PROFILES.find((profile) => profile.country === code) ?? GENERIC;
}

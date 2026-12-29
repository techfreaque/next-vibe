/**
 * Example payloads shared by the verification definitions (placeholder ids,
 * the VIES test-service identity, no real business).
 */

import {
  VerificationCheckKind,
  VerificationNotConfiguredReason,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import type { VerificationResultDto } from "./schema";

export const EXAMPLE_COMPANY_ID = "00000000-0000-4000-8000-000000000001";
export const EXAMPLE_PARTNER_ID = "00000000-0000-4000-8000-000000000020";

export const EXAMPLE_RESULTS: VerificationResultDto[] = [
  {
    id: "00000000-0000-4000-8000-000000000030",
    partnerId: EXAMPLE_PARTNER_ID,
    partnerName: "Example Supplies s.r.o.",
    country: "CZ",
    checkKind: VerificationCheckKind.VIES,
    provider: VerificationProvider.EU_VIES,
    status: VerificationStatus.VERIFIED,
    subject: "CZ12345678",
    checkedAt: "2026-12-11T09:00:00.000Z",
    sourceDate: "2026-12-11",
    stale: false,
    details: {
      registryName: "Example Supplies s.r.o.",
      registryAddress: "Example Street 1, 110 00 Praha",
      consultationNumber: "WAPIAAAAX0000001",
      nameMatches: true,
      attribution: "European Commission, VIES",
    },
  },
  {
    id: "00000000-0000-4000-8000-000000000031",
    partnerId: EXAMPLE_PARTNER_ID,
    partnerName: "Example Supplies s.r.o.",
    country: "CZ",
    checkKind: VerificationCheckKind.BANK_ACCOUNT,
    provider: VerificationProvider.CZ_ADIS,
    status: VerificationStatus.WARNING,
    subject: "CZ12345678",
    checkedAt: "2026-12-11T09:00:00.000Z",
    sourceDate: "2026-12-11",
    stale: false,
    details: {
      publishedIbans: ["CZ6508000000192000145399"],
      partnerIban: "CZ4907100000000000123457",
      unreliablePayer: false,
      warnings: ["unpublishedIban"],
      attribution: "Ministry of Finance of the Czech Republic, ADIS",
    },
  },
  {
    id: null,
    partnerId: EXAMPLE_PARTNER_ID,
    partnerName: "Example Supplies s.r.o.",
    country: "CZ",
    checkKind: VerificationCheckKind.TAX_DEBTOR,
    provider: VerificationProvider.NONE,
    status: VerificationStatus.NOT_CONFIGURED,
    subject: null,
    checkedAt: "2026-12-11T09:00:00.000Z",
    sourceDate: null,
    stale: false,
    details: {
      notConfiguredReason: VerificationNotConfiguredReason.NO_FREE_SOURCE,
    },
  },
];

/** The saved results as list rows, with the finding in words. */
export const EXAMPLE_LIST_ITEMS = EXAMPLE_RESULTS.flatMap((item) =>
  item.id === null
    ? []
    : [
        {
          ...item,
          id: item.id,
          finding: item.details.warnings?.length
            ? "The bank account is not on the published list."
            : null,
        },
      ],
);

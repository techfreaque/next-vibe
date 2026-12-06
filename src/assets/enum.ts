import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: AssetStatus, options: AssetStatusOptions } =
  createEnumOptions(scopedTranslation, {
    ACQUIRED: "status.acquired",
    COMMISSIONED: "status.commissioned",
    RETIRED: "status.retired",
  });

export const AssetStatusDB = [
  AssetStatus.ACQUIRED,
  AssetStatus.COMMISSIONED,
  AssetStatus.RETIRED,
] as const;

export const { enum: TaxVerification, options: TaxVerificationOptions } =
  createEnumOptions(scopedTranslation, {
    NEEDS_VERIFICATION: "tax.needsVerification",
    UNAVAILABLE: "tax.unavailable",
  });

export const TaxVerificationValues = [
  TaxVerification.NEEDS_VERIFICATION,
  TaxVerification.UNAVAILABLE,
] as const;

export const BOOK_POLICY = "daily-straight-line-v1";

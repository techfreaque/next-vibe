import { RetentionReview, type RetentionReviewValue } from "./enum";

// Reviewed Slovak source version for 2026. A company's country and bill date
// cannot establish the VAT category or all applicable extensions.
const slovakAccounting2026 = {
  id: "SK-431-2002-section-35-2026",
  country: "SK",
  from: "2026-06-01",
  through: "2026-12-31",
  act: "431/2002 Z. z. § 35 ods. 3 písm. c); §§ 35–36",
  url: "https://static.slov-lex.sk/static/SK/ZZ/2002/431/20260601.print.html",
  years: 10,
};

export const SK_VAT_INVOICE_REVIEW_URL =
  "https://www.slov-lex.sk/ezbierky-fe/pravne-predpisy/SK/ZZ/2004/222/?ucinnost=29.09.2026";

export function archiveRetention({
  country,
  documentDate,
  accountingYear,
  accountingDocument,
}: {
  country: string | null;
  documentDate: string;
  accountingYear: number;
  accountingDocument: boolean;
}): {
  profile: string | null;
  act: string | null;
  sourceUrl: string | null;
  minimumThrough: string | null;
  reviewReason: typeof RetentionReviewValue;
} {
  const profile = slovakAccounting2026;
  const pending = {
    profile: null,
    act: null,
    sourceUrl: null,
    minimumThrough: null,
  };
  if (country !== profile.country) {
    return { ...pending, reviewReason: RetentionReview.JURISDICTION };
  }
  if (documentDate < profile.from || documentDate > profile.through) {
    return { ...pending, reviewReason: RetentionReview.DATE };
  }
  if (!accountingDocument) {
    return { ...pending, reviewReason: RetentionReview.CATEGORY };
  }
  return {
    profile: profile.id,
    act: profile.act,
    sourceUrl: profile.url,
    minimumThrough: `${accountingYear + profile.years}-12-31`,
    reviewReason: RetentionReview.EXTENSIONS,
  };
}

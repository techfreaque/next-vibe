import {
  type CountryProfile,
  getCountryProfile,
} from "@/tax/compliance/profiles";

// Tax periods beginning 1 January 2025. The 2026 personal brackets and
// corporate €11,520 minimum do not apply to this calendar-year adapter.
// Income Tax Act 595/2003, §§ 6, 11, 15, 17, 30, 34, 42, 46b, 47, 52zzzi.
export const incomeTaxAct =
  "https://www.slov-lex.sk/ezbierky-fe/pravne-predpisy/SK/ZZ/2003/595/?ucinnost=04.12.2025";
// Tax Administration Act 563/2009, § 16 (original, pre-deadline correction,
// and post-deadline supplementary return are distinct).
export const taxProcedureAct =
  "https://www.slov-lex.sk/ezbierky-fe/pravne-predpisy/SK/ZZ/2009/563/20260901";

export const corporate2025Faq =
  "https://www.financnasprava.sk/sk/aktualne-dan-clo/faq/dan-z-prijmov/dan-z-prijmov-po";
export const personal2025LossExample =
  "https://podpora.financnasprava.sk/532074-Odpo%C4%8Det-da%C5%88ovej-straty-zo-z%C3%A1kladu-dane-za-rok-2025";

export const incomeReturnForms = {
  DPPOv25: {
    form: "https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.622.html",
    instructions:
      "https://pfseform.financnasprava.sk/Formulare/Poucenia/DPPOv25-poucenie.pdf",
    schema:
      "https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.622.sk.xsd",
    sha256: "e5de8a8c6d2995fea4f5227d8f361d7432c81c553efb294130e0e22b973e0c38",
  },
  DPFOBv25: {
    form: "https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.621.html",
    instructions:
      "https://pfseform.financnasprava.sk/Formulare/Poucenia/DPFOBv25-poucenie.pdf",
    schema:
      "https://pfseform.financnasprava.sk/Formulare/eFormVzor/DP/form.621.sk.xsd",
    // Repository text files use LF. The authority serves this form with CRLF.
    sourceSha256:
      "186afaa311e107f727ea5169d9a277ad58f8f1c256ceacc90b15b565afa13c7c",
    sha256: "d914c4effe5d8cc1edbd929fb495f9d743d784dcfda9bf9cd33954adfca58531",
  },
};

const sk2025 = {
  year: 2025,
  currency: "EUR",
  // § 15(b), DPPO r.550/560. Upper bounds are inclusive. Values are cents.
  // https://www.financnasprava.sk/sk/aktualne-dan-clo/faq/dan-z-prijmov/dan-z-prijmov-po/_1
  corporateRates: {
    smallThrough: BigInt(10_000_000),
    standardThrough: BigInt(500_000_000),
    small: BigInt(10),
    standard: BigInt(21),
    large: BigInt(24),
  },
  // § 46b(2)-(3), DPPO r.810. The >€500,000 band was open in 2025.
  // https://podpora.financnasprava.sk/062318-V%C5%A1eobecne-o-minim%C3%A1lnej-dani
  minimumTax: [
    { through: BigInt(5_000_000), cents: BigInt(34_000) },
    { through: BigInt(25_000_000), cents: BigInt(96_000) },
    { through: BigInt(50_000_000), cents: BigInt(192_000) },
  ],
  minimumTaxTop: BigInt(384_000),
  // § 15(a), DPFOB r.94-96. § 6(1)-(2) has its own rate base.
  // https://podpora.financnasprava.sk/353281-Sadzba-dane-z-pr%C3%ADjmov-fyzickej-osoby-za-rok-2025
  personalRates: {
    reducedThrough: BigInt(10_000_000),
    bracketThrough: BigInt(4_844_143),
    reduced: BigInt(15),
    standard: BigInt(19),
    higher: BigInt(25),
  },
  // § 6(10), DPFOB section VI, Table 1. Paid eligible insurance is separate.
  // https://www.financnasprava.sk/sk/podnikatelia/dane/dan-z-prijmov/fyzicke-osoby/informovanie-dan-prijem-fo
  flatExpense: { percent: BigInt(60), cap: BigInt(2_000_000) },
  // § 30. This adapter deliberately covers only ordinary full-year loss
  // deductions for taxpayers claiming them under the ordinary 2025 rules.
  lossAge: 5,
  ordinaryLossPercent: BigInt(50),
};

// Official DPPOv25 instructions, appendix 1. This worksheet covers ordinary
// legal entities here. The other codes can require different schedules or
// partner allocations. CompanyType B2B/B2C does not establish a legal form.
export const ordinaryLegalFormCodes: ReadonlySet<string> = new Set([
  "112",
  "121",
  "123",
  "124",
  "125",
  "205",
]);

export function incomeReturnProfile(
  country: string | null,
  year: number,
): {
  profile: CountryProfile;
  statutory: SlovakIncomeProfile | null;
} {
  const profile = getCountryProfile(country);
  return {
    profile,
    statutory: profile.country === "SK" && year === sk2025.year ? sk2025 : null,
  };
}

export type SlovakIncomeProfile = typeof sk2025;

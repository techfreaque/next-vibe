import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { EU_STANDARD_VAT_BPS } from "@/tax/international/shared/country-rules";
import { buildAtUva } from "@/tax/vat-return/at-uva";
import { buildElsterXml } from "@/tax/vat-return/de-elster";
import type { VatReturnResponseOutput } from "@/tax/vat-return/definition";
import { VatXmlValidation } from "@/tax/vat-return/enum";
import {
  buildGenericVatReturn,
  summarizeVatRows,
} from "@/tax/vat-return/generic-vat";
import { scopedTranslation } from "@/tax/vat-return/i18n";
import {
  buildSkDphReturn,
  type SalesWithoutVat,
  type VatReportRow,
} from "@/tax/vat-return/sk-dph";

import type { SamplePlace } from "./place";

/** The number the German tax offices publish for trials. */
const SAMPLE_TAX_NUMBER = "9198011310010";

const ONLY_TAXED_SALES: SalesWithoutVat = {
  euGoods: 0,
  exports: 0,
  otherExempt: 0,
  euServicesReverseCharge: 0,
  taxableAbroad: 0,
};

function cents(value: number): number {
  return Math.round(value * 100) / 100;
}

/** The return of one month, worked out by the builders of the product. */
export function sampleVatReturn(
  locale: CountryLanguage,
  { country, profile, currency }: SamplePlace,
  { companyId, companyName }: { companyId: string; companyName: string },
  { from, to }: { from: string; to: string },
  { sales, purchases }: { sales: number; purchases: number },
): VatReturnResponseOutput {
  const ownRate =
    profile.vatRates.find(({ isDefault }) => isDefault)?.rate ?? 0;
  const euRate = country ? EU_STANDARD_VAT_BPS[country] : undefined;
  const rate = euRate === undefined ? ownRate : euRate / 10_000;
  const rows: VatReportRow[] = [
    {
      direction: "sales",
      rate,
      taxableAmount: sales,
      taxAmount: cents(sales * rate),
    },
    {
      direction: "purchases",
      rate,
      taxableAmount: purchases,
      taxAmount: cents(purchases * rate),
    },
  ];
  const headline = summarizeVatRows(rows);
  const returnPeriod = to.slice(0, 7);
  const shared = {
    returnCompanyId: companyId,
    returnCompanyName: companyName,
    country: country ?? profile.country,
    currency,
    smallBusinessExempt: false,
    returnPeriod,
    periodFrom: from,
    periodTo: to,
    sections: [],
    warnings: [],
    headline,
    reconciliation: {
      profileAvailable: true,
      checked: 11,
      affected: 0,
      findings: [],
      totals: [],
    },
    kvXml: "",
    xmlValidation: VatXmlValidation.NO_XML,
    kvFileName: "",
    exportCsv: "",
    exportCsvFileName: "",
  };
  const month = { year: Number(to.slice(0, 4)), month: Number(to.slice(5, 7)) };
  switch (profile.vatReturn) {
    case "DE_USTVA":
      return {
        ...shared,
        filingFormat: "DE_USTVA",
        lines: [
          {
            line: "Kz 81",
            key: "deKz81",
            rate: rate * 100,
            base: sales,
            amount: headline.outputVat,
          },
          { line: "Kz 66", key: "deKz66", amount: headline.inputVat },
          {
            line: "Kz 83",
            key: "deKz83",
            amount: headline.netDue,
            isTotal: true,
          },
        ],
        kvXml: buildElsterXml({
          sender: {
            name: companyName,
            street: null,
            postalCode: null,
            city: null,
            phone: null,
            email: null,
          },
          taxNumber: SAMPLE_TAX_NUMBER,
          year: month.year,
          period: to.slice(5, 7),
          fields: {
            81: { value: sales, cents: false },
            66: { value: headline.inputVat, cents: true },
            83: { value: headline.netDue, cents: true },
          },
        }),
        kvFileName: `UStVA-${returnPeriod}.xml`,
        xmlValidation: VatXmlValidation.PORTAL_UPLOAD,
      };
    case "AT_UVA":
      return {
        ...shared,
        filingFormat: "AT_UVA",
        lines: buildAtUva(
          rows,
          ONLY_TAXED_SALES,
          { companyName, taxId: null, vatId: null },
          month,
          returnPeriod,
        ).lines,
      };
    case "SK_DPH": {
      const { t } = scopedTranslation.scopedT(locale);
      return {
        ...shared,
        filingFormat: "SK_DPH",
        lines: buildSkDphReturn(rows, ONLY_TAXED_SALES).lines.map(
          ({ line, amount }) => ({
            line,
            label: t(`lines.${line}`),
            amount,
            isTotal: line === "r17" || line === "r32" || line === "r33",
          }),
        ),
      };
    }
    default:
      return {
        ...shared,
        filingFormat: "GENERIC_VAT",
        lines: buildGenericVatReturn(
          rows,
          ONLY_TAXED_SALES,
          shared.country,
          currency,
          returnPeriod,
        ).lines,
      };
  }
}

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";

import { buildAtUva } from "@/tax/vat-return/at-uva";
import { buildDeUstva } from "@/tax/vat-return/de-ustva";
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
import { cents } from "./pricing";

/** The number the German tax offices publish for trials. */
const SAMPLE_TAX_NUMBER = "9198011310010";

const ONLY_TAXED_SALES: SalesWithoutVat = {
  euGoods: 0,
  exports: 0,
  otherExempt: 0,
  euServicesReverseCharge: 0,
  taxableAbroad: 0,
};

/** The return of one month, worked out by the builders of the product. */
export function sampleVatReturn(
  locale: CountryLanguage,
  { country, profile, currency, rate }: SamplePlace,
  { companyId, companyName }: { companyId: string; companyName: string },
  { from, to }: { from: string; to: string },
  { sales, purchases }: { sales: number; purchases: number },
): VatReturnResponseOutput {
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
  const untaxed: SalesWithoutVat =
    rate === 0 ? { ...ONLY_TAXED_SALES, otherExempt: sales } : ONLY_TAXED_SALES;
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
    case "DE_USTVA": {
      const filing = buildDeUstva(
        rows,
        ONLY_TAXED_SALES,
        {
          companyName,
          steuernummer: SAMPLE_TAX_NUMBER,
          vatId: null,
          street: null,
          postalCode: null,
          city: null,
          region: null,
          phone: null,
          email: null,
        },
        month,
        returnPeriod,
      );
      return {
        ...shared,
        filingFormat: "DE_USTVA",
        lines: filing.lines,
        exportCsv: filing.csv,
        exportCsvFileName: filing.csvFileName,
        kvXml: filing.elsterXml,
        kvFileName: filing.elsterFileName,
        xmlValidation: VatXmlValidation.PORTAL_UPLOAD,
      };
    }
    case "AT_UVA": {
      const filing = buildAtUva(
        rows,
        ONLY_TAXED_SALES,
        { companyName, taxId: null, vatId: null },
        month,
        returnPeriod,
      );
      return {
        ...shared,
        filingFormat: "AT_UVA",
        lines: filing.lines,
        exportCsv: filing.csv,
        exportCsvFileName: filing.csvFileName,
      };
    }
    case "SK_DPH": {
      const { t } = scopedTranslation.scopedT(locale);
      const { lines } = buildSkDphReturn(rows, ONLY_TAXED_SALES);
      return {
        ...shared,
        filingFormat: "SK_DPH",
        lines: lines.map(({ line, amount }) => ({
          line,
          label: t(`lines.${line}`),
          amount,
          isTotal: line === "r17" || line === "r32" || line === "r33",
        })),
        exportCsv: [
          "line;meaning;amount",
          ...lines.map(
            ({ line, amount }) =>
              `${line};"${t(`lines.${line}`)}";${amount.toFixed(2)}`,
          ),
        ].join("\n"),
        exportCsvFileName: `DPH_${returnPeriod}.csv`,
      };
    }
    default: {
      const filing = buildGenericVatReturn(
        rows,
        untaxed,
        shared.country,
        currency,
        returnPeriod,
      );
      return {
        ...shared,
        filingFormat: "GENERIC_VAT",
        lines: filing.lines,
        exportCsv: filing.csv,
        exportCsvFileName: filing.csvFileName,
      };
    }
  }
}

import taxAdviser from "@/chart-of-accounts/datev/definition";
import handover from "@/chart-of-accounts/datev/export/definition";
import handoverSettings from "@/chart-of-accounts/datev/settings/definition";
import profitLoss from "@/chart-of-accounts/reports/profit-loss/definition";
import vatReturn from "@/tax/vat-return/definition";

import type { SampleCompany } from "../company";
import { ONLY_IN_PROGRAM, sampleAnswer, toLookAt } from "./answer";
import { dayOf, newId } from "./tasks";

/** The sample has one whole month of books: the last one. */
function isLastMonth(
  { ledger: { month } }: SampleCompany,
  { dateFrom, dateTo }: { dateFrom?: Date | string; dateTo?: Date | string },
): boolean {
  return (
    (dayOf(dateFrom) ?? month.from) === month.from &&
    (dayOf(dateTo) ?? month.to) === month.to
  );
}

function base64(bytes: Uint8Array): string {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

/** The return is finished with the file for the tax office, not with a list. */
export function fileSaved(company: SampleCompany, filename: string): void {
  if (filename === company.records.tax?.kvFileName) {
    company.finish("vatReturn");
  }
}

export const reportAnswers = [
  // One finished month each: another month is not in the sample.
  toLookAt(sampleAnswer(profitLoss.GET, ({ records }) => records.reports)),
  toLookAt(
    sampleAnswer(vatReturn.GET, ({ records: { tax } }, { data: { period } }) =>
      !period || period === tax?.returnPeriod ? tax : ONLY_IN_PROGRAM,
    ),
  ),

  sampleAnswer(taxAdviser.GET, (company, { data }) =>
    isLastMonth(company, data) ? company.records.taxAdviser : ONLY_IN_PROGRAM,
  ),

  sampleAnswer(handoverSettings.POST, ({ records, change }, { data }) => {
    const { taxAdviser: page } = records;
    if (!page) {
      return undefined;
    }
    const { settings } = page;
    change({
      taxAdviser: {
        ...page,
        settings: {
          consultantNumber: data.consultantNumber ?? settings.consultantNumber,
          clientNumber: data.clientNumber ?? settings.clientNumber,
          accountLength: data.accountLength ?? settings.accountLength,
        },
      },
    });
    return { saved: true };
  }),

  // The file is a real one, and the browser makes it.
  sampleAnswer(handover.POST, async (company, { data }) => {
    const { taxAdviser: page } = company.records;
    const { consultantNumber, clientNumber, accountLength } =
      page?.settings ?? {};
    if (!page || !isLastMonth(company, data)) {
      return ONLY_IN_PROGRAM;
    }
    const { sampleHandover } = await import("../handover");
    const { filename, bytes, counts } = sampleHandover(company, {
      consultantNumber: consultantNumber ?? 1001,
      clientNumber: clientNumber ?? 1,
      length: accountLength ?? 4,
    });
    company.change({
      taxAdviser: {
        ...page,
        handovers: [
          {
            id: newId(),
            dateFrom: page.fromOut,
            dateTo: page.toOut,
            filename,
            bookingCount: counts.bookingCount,
            documentCount: counts.documentCount,
            createdAt: new Date().toISOString(),
          },
          ...page.handovers,
        ],
      },
    });
    company.finish("handover");
    return { filename, ...counts, contents: base64(bytes) };
  }),
];

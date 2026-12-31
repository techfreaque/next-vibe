/** Tax figures repeat the report and the return, for the right period. */
import { beforeEach, expect, it, mock } from "bun:test";
import {
  ErrorResponseTypes,
  fail,
  success,
} from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import { scopedTranslation } from "../i18n";
import { TaxReportDirection } from "../report/enum";
import type { TaxReportRequestOutput } from "../report/definition";
import type { VatReturnRequestOutput } from "../vat-return/definition";
import type { TaxFiguresRequestOutput } from "./definition";

const COMPANY = crypto.randomUUID();
const denied = fail({
  message: scopedTranslation
    .scopedT("en-US")
    .t("report.errors.forbidden.title"),
  errorType: ErrorResponseTypes.FORBIDDEN,
});
let mayFile = true;
let asked: { report?: TaxReportRequestOutput; period?: string } = {};

void mock.module("@/companies/repository", () => ({
  CompanyAuthRepository: {
    openCompany: () => Promise.resolve(success({ companyId: COMPANY })),
  },
}));
void mock.module("../report/repository", () => ({
  TaxReportRepository: {
    getReport: (data: TaxReportRequestOutput) => {
      asked.report = data;
      const total = (direction: string, taxableAmount: number, taxAmount: number) => ({
        direction,
        rate: 0.2,
        taxableAmount,
        taxAmount,
      });
      const totals = [
        total(TaxReportDirection.SALES, 1000, 200),
        total(TaxReportDirection.POS_SALES, 100, 20),
        total(TaxReportDirection.CREDIT_NOTES, -50, -10),
        total(TaxReportDirection.PURCHASES, 300, 60),
        total(TaxReportDirection.NON_DEDUCTIBLE, 500, 100),
      ];
      return Promise.resolve(
        success({ reportCurrency: "EUR", rows: totals, totals }),
      );
    },
  },
}));
void mock.module("../vat-return/repository", () => ({
  VatReturnRepository: {
    prepare: (data: VatReturnRequestOutput) => {
      asked.period = data.period;
      return Promise.resolve(
        mayFile && data.period !== "2026"
          ? success({
              headline: { outputVat: 210, inputVat: 60, netDue: 150 },
              currency: "EUR",
              periodFrom: "2026-10-01",
              periodTo: "2026-12-31",
            })
          : denied,
      );
    },
  },
}));

beforeEach(() => {
  mayFile = true;
  asked = {};
});

async function read(
  figures?: TaxFiguresRequestOutput["figures"],
  range = { from: new Date("2026-10-01"), to: new Date("2027-01-01") },
  currency?: TaxFiguresRequestOutput["currency"],
) {
  const { TaxFiguresRepository } = await import("./repository");
  const answer = await TaxFiguresRepository.read(
    crypto.randomUUID(),
    {
      companyId: COMPANY,
      figures,
      range,
      currency,
    },
    createEndpointLogger(false, "en-US"),
    "en-US",
  );
  if (!answer.success) {
    expect.unreachable(answer.message);
  }
  return answer.data;
}

it("shows the return of the quarter and the totals of the report", async () => {
  const data = await read();
  expect(asked.period).toBe("2026-Q4");
  expect(asked.report?.dateTo?.toISOString().slice(0, 10)).toBe("2026-12-31");
  expect(
    [
      data.vatDue,
      data.salesTax,
      data.taxableSales,
      data.purchaseTax,
      data.taxablePurchases,
    ].map((figure) => figure?.current.value),
  ).toEqual([150, 210, 1050, 60, 300]);
  expect(data.taxByRate?.rows).toHaveLength(5);
});

it("keeps the other figures for a member who may not file returns", async () => {
  mayFile = false;
  const data = await read();
  expect(data.vatDue).toBeUndefined();
  expect(data.salesTax?.current.value).toBe(210);
});

it("reads only what a dashboard asks for", async () => {
  const data = await read(["vatDue"]);
  expect(data.vatDue?.current.value).toBe(150);
  expect(asked.report).toBeUndefined();
});

it("shows the last month when a company cannot file the whole year", async () => {
  const data = await read(undefined, {
    from: new Date("2026-01-01"),
    to: new Date("2027-01-01"),
  });
  expect(asked.period).toMatch(/^\d{4}-\d{2}$/);
  expect(data.vatDue?.current.value).toBe(150);
  expect(data.salesTax?.current.value).toBe(210);
});

it("reads the currency the report shows and keeps it in the link", async () => {
  const data = await read(["salesTax"], undefined, "USD");
  expect(asked.report?.currency).toBe("USD");
  expect(data.salesTax?.link?.data).toMatchObject({ currency: "USD" });
});

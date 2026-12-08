import { expect, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { toIntlLocale } from "next-vibe/core/i18n/core/language-utils";
import { createEndpointLogger } from "next-vibe/logger/server";

import balanceSheet from "@/chart-of-accounts/reports/balance-sheet/definition";
import profitLoss from "@/chart-of-accounts/reports/profit-loss/definition";
import taxReport from "@/chart-of-accounts/reports/tax-report/definition";
import trialBalance from "@/chart-of-accounts/reports/trial-balance/definition";

import { buildKey } from "../../hooks/query-key-builder";

import {
  decodeDrillBinding,
  encodeDrillBinding,
} from "../../../core/definition/ui-binding";
import { scopedTranslation as reportTranslation } from "./i18n";
import {
  buildLedgerBinding,
  exactReportUnits,
  previousReportScope,
  type ReportAccount,
  type ReportScope,
} from "./model";

const scope: ReportScope = {
  kind: "profit-loss",
  companyId: "company-a",
  companyName: "Fixture company",
  currency: "EUR",
  from: "2026-12-01",
  through: "2026-12-03",
};

const account: ReportAccount = {
  id: "account-a",
  code: "4000",
  name: "Fixture sales",
  creditNormal: true,
  balance: 95.0051,
};

test("a ledger read binds the exact company, account, booked currency and UTC interval", () => {
  const binding = buildLedgerBinding(
    {
      ...scope,
      originalCurrency: "EUR",
      periodId: "period-a",
    },
    account,
  );
  expect(binding).toMatchObject({
    target: {
      method: "GET",
      path: ["chart-of-accounts", "ledger", "[accountId]"],
    },
    scope: { kind: "company", companyId: "company-a" },
    record: { recordOf: "account", id: "account-a" },
    population: {
      id: "chart-of-accounts.profit-loss.posted-lines",
      grain: "journalLine",
      timeBasis: "journalDate",
    },
    timezone: "UTC",
    currency: "EUR",
    interval: {
      from: "2026-12-01T00:00:00.000Z",
      to: "2026-12-04T00:00:00.000Z",
    },
    filters: [
      { column: "periodId", operator: "equals", value: "period-a" },
      { column: "originalCurrency", operator: "equals", value: "EUR" },
    ],
  });
  expect(binding && decodeDrillBinding(encodeDrillBinding(binding))).toEqual(
    binding,
  );
});

test("balance-sheet and trial-balance read all movements before the as-of cutoff", () => {
  for (const kind of ["balance-sheet", "trial-balance"] as const) {
    expect(
      buildLedgerBinding({ ...scope, kind, from: undefined }, account),
    ).toMatchObject({
      interval: null,
      filters: [
        {
          column: "journalDate",
          operator: "lt",
          value: "2026-12-04T00:00:00.000Z",
        },
      ],
    });
  }
  expect(
    buildLedgerBinding({ ...scope, from: "2026-12-04" }, account),
  ).toBeNull();
  expect(
    buildLedgerBinding({ ...scope, from: "2026-02-29" }, account),
  ).toBeNull();
});

test("the comparison uses matching days and leaves a bound fiscal-period filter alone", () => {
  expect(
    previousReportScope(scope, new Date("2026-12-03T08:00:00Z")),
  ).toMatchObject({
    from: "2026-11-01",
    through: "2026-11-03",
  });
  expect(
    previousReportScope(scope, new Date("2026-12-04T08:00:00Z")),
  ).toMatchObject({
    from: "2025-12-01",
    through: "2025-12-03",
  });
  expect(previousReportScope({ ...scope, periodId: "period-a" })).toBeNull();
});

test("signed four-decimal amounts reconcile without floating point addition", () => {
  const invoice = exactReportUnits(100.0052);
  const refund = exactReportUnits(-5.0001);
  expect(
    invoice !== null &&
      refund !== null &&
      invoice + refund === exactReportUnits(account.balance),
  ).toBe(true);
  expect(exactReportUnits(0.00001)).toBeNull();
  expect(exactReportUnits(Number.MAX_SAFE_INTEGER)).toBeNull();
});

test("every company report reads and caches the selected books separately", () => {
  const logger = createEndpointLogger(false, "en-US");
  const companyId = "6578470a-e66c-4f39-abe6-41f0c63cba6f";
  const otherCompanyId = "5efffe21-3def-4993-9c33-d7036a340d2f";
  for (const { GET } of [balanceSheet, profitLoss, trialBalance, taxReport]) {
    const endpoint: CreateApiEndpointAny = GET;
    const current = buildKey("query", endpoint, undefined, logger, { companyId });
    const switched = buildKey("query", endpoint, undefined, logger, { companyId: otherCompanyId });
    expect(current).toContain(companyId);
    expect(switched).toContain(otherCompanyId);
    expect(current).not.toBe(switched);
  }
});

test("report labels keep GuV/Bilanz in German only and pluralize account counts per locale", () => {
  const nonGerman: CountryLanguage[] = [
    "en-US",
    "pl-PL",
    "fr-FR",
    "it-IT",
    "es-ES",
    "sk-SK",
    "hi-IN",
    "pt-BR",
    "id-ID",
  ];
  for (const locale of nonGerman) {
    const { t } = reportTranslation.scopedT(locale);
    expect(t("tabProfitLoss")).not.toContain("GuV");
    expect(t("tabBalanceSheet")).not.toContain("Bilanz");
  }
  const { t: deT } = reportTranslation.scopedT("de-DE");
  expect(deT("tabProfitLoss")).toContain("GuV");
  expect(deT("tabBalanceSheet")).toContain("Bilanz");

  const formatCount = (locale: CountryLanguage, count: number): string => {
    const { t } = reportTranslation.scopedT(locale);
    const intlLocale = toIntlLocale(locale);
    const formatted = new Intl.NumberFormat(intlLocale).format(count);
    switch (new Intl.PluralRules(intlLocale).select(count)) {
      case "one":
        return t("accountCountHint.one", { count: formatted });
      case "few":
        return t("accountCountHint.few", { count: formatted });
      case "many":
        return t("accountCountHint.many", { count: formatted });
      default:
        return t("accountCountHint.other", { count: formatted });
    }
  };

  expect(formatCount("en-US", 1)).toBe("1 account");
  expect(formatCount("en-US", 2)).toBe("2 accounts");
  expect(formatCount("de-DE", 1)).toBe("1 Konto");
  expect(formatCount("de-DE", 2)).toBe("2 Konten");
  expect(formatCount("pl-PL", 1)).toBe("1 konto");
  expect(formatCount("pl-PL", 2)).toBe("2 konta");
  expect(formatCount("pl-PL", 5)).toBe("5 kont");
  expect(formatCount("sk-SK", 1)).toBe("1 účet");
  expect(formatCount("sk-SK", 2)).toBe("2 účty");
  expect(formatCount("sk-SK", 5)).toBe("5 účtov");
});

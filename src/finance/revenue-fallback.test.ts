import { expect, mock, test } from "bun:test";
import { drizzle } from "drizzle-orm/node-postgres";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import type { EndpointLogger } from "next-vibe/logger/types";
import { Client, type QueryConfig } from "pg";

import { PaymentProvider } from "@/payment/enum";

import { FinanceSource, IngestScope, SourceRunStatus } from "./enum";
import { scopedTranslation } from "./i18n";

let rejectLocalLedger = false;
const client = Object.assign(new Client(), {
  async query({ text }: QueryConfig, params: readonly string[]) {
    if (
      rejectLocalLedger &&
      text.includes('"payment_transactions"') &&
      params.includes(PaymentProvider.NOWPAYMENTS)
    ) {
      return Promise.reject(new Error("fixture local ledger unavailable"));
    }
    return { rows: [] };
  },
});
const db = drizzle(client);
mock.module("next-vibe/database", () => ({
  db,
  runOnLongRunningPool: <T>(read: () => Promise<T>): Promise<T> => read(),
}));

test("NOWPayments records a failed configured load and whether its local fallback recovered", async () => {
  const { defaultFinanceDeps, FinanceRepository } =
    await import("./repository");
  const error = mock<EndpointLogger["error"]>();
  const logger: EndpointLogger = {
    error,
    info: mock(),
    warn: mock(),
    debug: mock(),
    vibe: mock(),
    isDebugEnabled: false,
  };
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const ingest = async () => {
    const result = await FinanceRepository.ingest(
      { scope: IngestScope.REVENUE, dryRun: true, windowDays: 1 },
      undefined,
      logger,
      t,
      defaultLocale,
    );
    if (!result.success) {
      return expect.unreachable(result.message);
    }
    return result.data.sources.find(
      (source) => source.source === FinanceSource.NOWPAYMENTS,
    );
  };
  const originalDeps = FinanceRepository.deps;
  FinanceRepository.deps = {
    ...defaultFinanceDeps,
    now: () => new Date("2031-02-01T12:00:00.000Z"),
    stripePort: () => null,
    nowPaymentsPort: () => null,
  };
  try {
    expect(await ingest()).toMatchObject({
      status: SourceRunStatus.OK,
      fallback: true,
    });
    expect(error).not.toHaveBeenCalled();

    FinanceRepository.deps.nowPaymentsPort = () => ({
      load: () =>
        Promise.reject(
          new DOMException("fixture provider payload", "TimeoutError"),
        ),
    });
    expect(await ingest()).toMatchObject({
      status: SourceRunStatus.OK,
      fallback: true,
    });
    rejectLocalLedger = true;
    expect(await ingest()).toMatchObject({ status: SourceRunStatus.FAILED });
    expect(error.mock.calls).toEqual(
      [true, false].map((recovered) => [
        "[Finance] NOWPayments revenue load failed",
        {
          source: FinanceSource.NOWPAYMENTS,
          fallback: "local-ipn-ledger",
          recovered,
          timedOut: true,
        },
      ]),
    );
  } finally {
    FinanceRepository.deps = originalDeps;
    rejectLocalLedger = false;
  }
});

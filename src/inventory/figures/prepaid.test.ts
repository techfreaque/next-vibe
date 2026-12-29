/** Prepaid balances: the report's numbers, the largest first, or nothing. */
import { expect, it, mock } from "bun:test";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

const report = {
  currency: "EUR",
  walletValue: 62.5,
  lowCount: 1,
  wallets: [
    { source: "a", label: "Small", value: 2.5, status: "low" },
    { source: "b", label: "Large", value: 60, status: "ok" },
    { source: "c", label: "Uncounted", value: null, status: "unknown" },
  ],
};
let answer = report;
void mock.module("../digital-stock/repository", () => ({
  DigitalStockRepository: {
    getDigitalStock: () => Promise.resolve(success(answer)),
  },
}));

async function read() {
  const { readPrepaid } = await import("./prepaid");
  const { scopedTranslation } = await import("./i18n");
  const figures = await readPrepaid(
    {
      companyId: crypto.randomUUID(),
      userId: crypto.randomUUID(),
      t: scopedTranslation.scopedT(defaultLocale).t,
    },
    createEndpointLogger(false, defaultLocale),
    defaultLocale,
  );
  return figures.success ? figures.data : expect.unreachable(figures.message);
}

it("shows what is left with each supplier and marks who runs low", async () => {
  answer = report;
  const { prepaidValue, prepaidLow, prepaidBalances } = await read();
  expect(prepaidValue).toMatchObject({
    current: { value: 62.5 },
    unit: { currency: "EUR" },
  });
  expect(prepaidLow?.current.value).toBe(1);
  expect(
    prepaidBalances?.rows.map(({ cells, tone }) => [
      cells["supplier"],
      cells["value"],
      tone,
    ]),
  ).toEqual([
    ["Large", 60, undefined],
    ["Small", 2.5, "warning"],
    ["Uncounted", null, undefined],
  ]);
});

it("leaves the figures out for a company without such balances", async () => {
  answer = { ...report, wallets: [] };
  expect(await read()).toEqual({});
});

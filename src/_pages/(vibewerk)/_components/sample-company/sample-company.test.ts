import { afterAll, beforeAll, expect, mock, test } from "bun:test";
import type { CreateApiEndpointAny } from "next-vibe/core/definition/endpoint-base";
import type { ResponseType } from "next-vibe/core/route/response.schema";
import { createEndpointLogger } from "next-vibe/logger/server";

import candidates from "@/finance/bank/candidates/definition";
import followup from "@/finance/bank/followup/definition";
import bank from "@/finance/bank/list/definition";
import split from "@/finance/bank/split/definition";
import invoice from "@/payment/invoice/[invoiceId]/get/definition";
import { InvoiceStatus } from "@/payment/enum";

import { createSampleCompany, type SampleCompany } from "./company";

const logger = createEndpointLogger(false, "de-DE");
const originalFetch = globalThis.fetch;
const sent = mock(() => Promise.reject(new Error("asked the server")));

beforeAll(() => {
  globalThis.fetch = Object.assign(sent, {
    preconnect: originalFetch.preconnect,
  });
});
afterAll(() => {
  globalThis.fetch = originalFetch;
  expect(sent).not.toHaveBeenCalled();
});

/** One call of the app, the way its screens make it. */
async function ask<T extends CreateApiEndpointAny>(
  company: SampleCompany,
  endpoint: T,
  data: T["types"]["RequestOutput"],
  urlPathParams?: T["types"]["UrlVariablesOutput"],
): Promise<T["types"]["ResponseOutput"]> {
  const { callApi } =
    await import("next-vibe/unified-ui/hooks/call-api");
  const response: ResponseType<T["types"]["ResponseOutput"]> = await callApi(
    endpoint,
    logger,
    company.user,
    company.locale,
    data,
    urlPathParams,
  );
  if (!response.success) {
    expect.unreachable(response.message);
  }
  // What a screen gets has to be what the server could have sent.
  expect(endpoint.responseSchema.safeParse(response.data).error).toBeUndefined();
  return response.data;
}

test("the money of a customer pays its invoice, and undoing opens it again", async () => {
  const company = createSampleCompany("trade", "de-DE");
  const { companyId } = company;
  const finished: string[] = [];
  company.onFinish((job) => finished.push(job));

  const open = await ask(company, bank.GET, { companyId, page: 1 });
  expect(open.lines).toHaveLength(1);
  const [line] = open.lines;
  const lineId = line?.id ?? "";
  const { documentCandidates } = await ask(company, candidates.GET, {
    companyId,
    lineId,
  });
  const [best] = documentCandidates ?? [];
  expect(best?.reasons).toEqual(["amount", "counterparty", "reference"]);
  const invoiceId = best?.id ?? "";

  await ask(company, split.POST, {
    companyId,
    lineId,
    confirm: true,
    allocations: [
      { targetType: "invoice", targetId: invoiceId, amount: line?.amount ?? "" },
    ],
  });
  const paid = await ask(company, invoice.GET, {}, { invoiceId });
  expect(paid).toMatchObject({ status: InvoiceStatus.PAID, amountDue: 0 });
  expect(
    paid.receipts.reduce((sum, { amount }) => sum + amount, 0),
  ).toBe(Number(paid.amount));
  expect(finished).toEqual(["payment"]);
  expect((await ask(company, bank.GET, { companyId, page: 1 })).total).toBe(0);

  await ask(company, followup.POST, {
    companyId,
    lineId,
    action: "release",
    confirm: true,
  });
  const again = await ask(company, invoice.GET, {}, { invoiceId });
  expect(again).toMatchObject({ status: InvoiceStatus.OPEN, amountDue: 1380 });
  expect(finished).toEqual(["payment"]);
});

import { describe, expect, it, mock, spyOn } from "bun:test";
import { mkdir, mkdtemp, rename, writeFile } from "node:fs/promises";
import { basename, join } from "node:path";
import { generateKeyPairSync, verify } from "node:crypto";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { createEndpointLogger } from "next-vibe/logger/server";

import { readBankSigningKey } from "../env";
import { readFeedBalance } from "../repository";
import {
  createEnableBankingAdapter,
  enableBankingBalance,
  enableBankingPage,
} from "./adapter";
import { applicationAccess } from "./application";
import { createEnableBankingTransport } from "./http";

const pair=generateKeyPairSync("rsa",{modulusLength:2048});
const pem=pair.privateKey.export({type:"pkcs8",format:"pem"}).toString();
const app="27c89fa6-4dfb-4fca-83c2-2697ea2910bc";
const range={from:"2026-01-01",to:"2026-01-10"};
describe("Enable Banking read access",()=>{
  it("uses inline and base64 RSA keys and refuses bad signing material",()=>{
    for(const key of [pem,pem.replaceAll("\n","\\n"),Buffer.from(pem).toString("base64")]) {
      expect(readBankSigningKey(key,undefined) === pem.trim()).toBe(true);
    }
    expect(readBankSigningKey("invalid secret",undefined)).toBeNull();
    expect(readBankSigningKey(undefined,import.meta.filename)).toBeNull();
  });
  it("loads a signing key from a self-hosted PEM file", async () => {
    await mkdir(".tmp", { recursive: true });
    const directory = await mkdtemp(".tmp/synthetic-bank-key-");
    const archive = ".tmp/todelete/bank-signing-key-test";
    try {
      const path = join(directory, "synthetic.pem");
      await writeFile(path, pem, { mode: 0o600 });
      expect(readBankSigningKey(undefined, path) === pem.trim()).toBe(true);
    } finally {
      await mkdir(archive, { recursive: true });
      await rename(directory, join(archive, basename(directory)));
    }
  });
  it("reads app status with a signed JWT, follows no redirects and never guesses session identifiers",async()=>{
    const paths:string[]=[];
    const signed=createEnableBankingTransport(app,pem,async(url,init)=>{
      paths.push(url.pathname);
      expect(url.origin).toBe("https://api.enablebanking.com");
      expect(init.redirect).toBe("error");
      const token=new Headers(init.headers).get("authorization")?.slice(7).split(".") ?? [];
      expect(token.length).toBe(3);
      expect(verify("RSA-SHA256",Buffer.from(token.slice(0,2).join(".")),pair.publicKey,Buffer.from(token[2] ?? "","base64url"))).toBe(true);
      return Response.json({active:true,services:["AIS"],environment:"PRODUCTION"});
    });
    expect(await applicationAccess(signed)).toBe("active");
    expect((await signed("https://example.org/application",{method:"GET"})).status).toBe(400);
    expect((await signed("/payments",{method:"POST"})).status).toBe(400);
    expect((await signed("/sessions", {method:"GET"})).status).toBe(400);
    expect((await signed("/application", {method:"DELETE"})).status).toBe(400);
    expect(paths).toEqual(["/application"]);
    expect(await applicationAccess(async()=>Response.json({active:false,services:["AIS"]}))).toBe("inactive");
    expect(await applicationAccess(async()=>Response.json({services:["AIS"]}))).toBe("unavailable");
  });
  it("reads booked movements across FX without treating pending rows or unstable IDs as bank evidence",async()=>{
    const cash={amount:"10.24",currency:"EUR"};
    const txn={status:"BOOK",credit_debit_indicator:"DBIT",booking_date:"2026-01-05",transaction_amount:cash,
      transaction_id:"unstable",exchange_rate:{instructed_amount:{amount:"12.00",currency:"USD"}},
      creditor:{name:"Fixture supplier"},creditor_account:{iban:"DE00000000000000000000"}};
    const adapter=createEnableBankingAdapter(app,pem,app,async(url,init)=>{
      expect(url.pathname).toBe(`/accounts/${app}/transactions`);
      expect(url.searchParams.get("transaction_status")).toBe("BOOK");
      expect(url.searchParams.get("date_to")).toBe(range.to);
      expect(init.method).toBe("GET");
      return Response.json({transactions:[txn,{...txn,status:"PDNG"}]});
    });
    const result=await adapter.readPage(range,null);
    expect(result.success).toBe(true);
    if(!result.success) return;
    expect(result.data.rows.length).toBe(1);
    expect(result.data.rows[0]?.transactionId).toBeUndefined();
    expect(result.data.rows[0]?.amount).toBe("-10.2400");
    expect(result.data.rows[0]?.nativeAmount).toBe("-12.0000");
    expect(result.data.rows[0]?.counterparty).toBe("Fixture supplier");
  });
  it("ends a window on an empty continuation key and names the check that rejects a page", async () => {
    const cash = { amount: "10.24", currency: "EUR" };
    const txn = { status: "BOOK" as const, credit_debit_indicator: "CRDT" as const, booking_date: "2026-01-05", transaction_amount: cash };
    const ended = enableBankingPage({ transactions: [txn], continuation_key: "" });
    expect(ended.success && ended.data.next).toBeNull();
    expect(enableBankingPage({ transactions: [txn, { ...txn, booking_date: null }] })).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "booking-date", row: 1 },
    });
    expect(enableBankingPage({ transactions: [{ ...txn, transaction_amount: { ...cash, amount: "n/a" } }] })).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "booked-amount", row: 0, amountShape: "unparsable" },
    });
    expect(enableBankingPage({ transactions: [{ ...txn, transaction_amount: { ...cash, amount: "1.23456" } }] })).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "booked-amount", row: 0, amountShape: "too-many-decimals" },
    });
    // gbsWiZlXhRmXUrKU: a booked zero movement moves no money and no longer fails the window
    const zero = enableBankingPage({
      transactions: [txn, { ...txn, transaction_amount: { ...cash, amount: "0.00" } }, txn],
    });
    expect(zero.success && zero.data.rows.length).toBe(2);
    const adapter = createEnableBankingAdapter(app, pem, app, async () =>
      Response.json({ transactions: [{ ...txn, booking_date: "2026-01-05T00:00:00Z" }] }),
    );
    const result = await adapter.readPage(range, null);
    expect(result).toEqual({
      success: false,
      reason: "invalidResponse",
      evidence: { check: "page-schema", issues: "transactions.0.booking_date:invalid_format" },
    });
  });
  it("reads the booked account balance and reports provider refusals without guessing",async()=>{
    const paths:string[]=[];
    let status=200;
    const adapter=createEnableBankingAdapter(app,pem,app,async(url,init)=>{
      paths.push(url.pathname);
      expect(init.method).toBe("GET");
      return status===200
        ? Response.json({balances:[
            {name:"Available",balance_amount:{amount:"5000.00",currency:"EUR"},balance_type:"CLAV",reference_date:"2026-01-10"},
            {name:"Booked",balance_amount:{amount:"1234.56",currency:"EUR"},balance_type:"ITBD",last_change_date_time:"2026-01-10T09:30:00Z"},
            {name:"Overdraft",balance_amount:{amount:"12.00",currency:"EUR"},balance_type:"CLBD",credit_debit_indicator:"DBIT",reference_date:"2026-01-09"},
          ]}, { headers: { "x-request-id": "balance-receipt" } })
        : new Response(null,{status});
    });
    expect(await adapter.readBalance?.("EUR","2026-01-10")).toEqual({success:true,data:{day:"2026-01-09",amount:"-12.0000",currency:"EUR",type:"CLBD"}, observedTypes: ["CLAV", "CLBD", "ITBD"], providerRequestId: "balance-receipt"});
    expect(paths).toEqual([`/accounts/${app}/balances`]);
    expect(await adapter.readBalance?.("USD","2026-01-10")).toEqual({
      success:false, reason:"invalidResponse",
      observedTypes: ["CLAV", "CLBD", "ITBD"],
      providerRequestId: "balance-receipt",
      evidence: {kind:"no-eligible-balance", returned:3, inCurrency:0,inCurrencyTypes:[],invalidBookedAmounts:0},
    });
    status=429;
    expect(await adapter.readBalance?.("EUR","2026-01-10")).toEqual({success:false,reason:"rateLimit"});
    status=401;
    expect(await adapter.readBalance?.("EUR","2026-01-10")).toEqual({success:false,reason:"consent"});
    expect(enableBankingBalance({balances:[{balance_amount:{amount:"7",currency:"EUR"},balance_type:"ITBD"}]},null,"2026-01-10")).toEqual({success:true,data:{day:"2026-01-10",amount:"7.0000",currency:"EUR",type:"ITBD"},observedTypes:["ITBD"]});
  });

  it("explains an unusable balance without logging bank account or balance values", async () => {
    const adapter = createEnableBankingAdapter(app, pem, app, async () =>
      Response.json(
        { balances: [
          { balance_type: "CLAV", balance_amount: { amount: "12.34", currency: "EUR" } },
          { balance_type: "CLBD", balance_amount: { amount: "invalid", currency: "EUR" } },
          { balance_type: "private-label", balance_amount: { amount: "5", currency: "EUR" } },
        ] },
        { headers: { "x-request-id": "support-receipt" } },
      ),
    );
    expect(await adapter.readBalance?.("EUR", "2026-01-10")).toEqual({
      success: false,
      reason: "invalidResponse",
      providerRequestId: "support-receipt",
      observedTypes: ["CLAV", "CLBD", "unknown"],
      evidence: {
        kind: "no-eligible-balance",
        returned: 3,
        inCurrency: 3,
        inCurrencyTypes: ["CLAV", "CLBD", "unknown"],
        invalidBookedAmounts: 1,
      },
    });
  });

  it("treats available-only PSD2 balance responses as unsupported without fabricating a booked balance or raising sync errors", async () => {
    try {
      const availableOnlyAdapter = createEnableBankingAdapter(
        app,
        pem,
        app,
        async () =>
          Response.json(
            {
              balances: [
                {
                  balance_type: "ITAV",
                  balance_amount: { amount: "420.50", currency: "EUR" },
                },
                {
                  balance_type: "ITAV",
                  balance_amount: { amount: "420.50", currency: "EUR" },
                },
              ],
            },
            { headers: { "x-request-id": "itav-only-receipt" } },
          ),
      );
      expect(
        await availableOnlyAdapter.readBalance?.("EUR", "2026-01-10"),
      ).toEqual({
        success: false,
        reason: "bookedBalanceUnsupported",
        providerRequestId: "itav-only-receipt",
        observedTypes: ["ITAV"],
        evidence: {
          kind: "available-only-balances",
          returned: 2,
          inCurrency: 2,
          inCurrencyTypes: ["ITAV"],
        },
      });

      // A malformed available amount still surfaces as invalidResponse.
      expect(
        enableBankingBalance(
          {
            balances: [
              {
                balance_type: "ITAV",
                balance_amount: { amount: "not-a-number", currency: "EUR" },
              },
            ],
          },
          "EUR",
          "2026-01-10",
        ),
      ).toEqual({
        success: false,
        reason: "invalidResponse",
        observedTypes: ["ITAV"],
        evidence: {
          kind: "no-eligible-balance",
          returned: 1,
          inCurrency: 1,
          inCurrencyTypes: ["ITAV"],
          invalidBookedAmounts: 0,
        },
      });

      const logger = createEndpointLogger(false, defaultLocale);
      const info = spyOn(logger, "info").mockImplementation(() => undefined);
      const error = spyOn(logger, "error").mockImplementation(() => undefined);
      const feed = {
        institution: { name: "Fixture Bank", country: "DE" },
        currency: "EUR",
      };
      await readFeedBalance(
        availableOnlyAdapter,
        "00000000-0000-0000-0000-000000000000",
        feed,
        "2026-01-10",
        new Date("2026-01-10T06:52:00Z"),
        logger,
      );
      expect(error).not.toHaveBeenCalled();
      expect(info).toHaveBeenCalledWith(
        "[EnableBanking] Bank returned only available balances; booked balance unavailable",
        expect.objectContaining({
          reason: "bookedBalanceUnsupported",
          providerRequestId: "itav-only-receipt",
        }),
      );

      // Real upstream errors still log logger.error.
      const failingAdapter = createEnableBankingAdapter(
        app,
        pem,
        app,
        async () => new Response(null, { status: 503 }),
      );
      await readFeedBalance(
        failingAdapter,
        "00000000-0000-0000-0000-000000000000",
        feed,
        "2026-01-10",
        new Date("2026-01-10T06:52:00Z"),
        logger,
      );
      expect(error).toHaveBeenCalledWith(
        "Bank feed sync could not read the account balance",
        expect.objectContaining({ reason: "unavailable" }),
      );
    } finally {
      mock.restore();
    }
  });
});

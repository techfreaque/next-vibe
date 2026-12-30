import "server-only";

import { createPrivateKey, sign } from "node:crypto";
import { setTimeout as sleep } from "node:timers/promises";

import { z } from "zod";

import type { BankFeedResult } from "../adapter";

const origin = "https://revx.revolut.com";
const transactionPath = "/api/1.0/transactions";
const dayMillis = 86_400_000;
const maxRange = 30 * dayMillis;
const maxPages = 32;
/** A year of details passes the provider's request limit several times. */
const maxWaits = 20;
const maxWaitMillis = 60_000;

const transactionId = z.guid();
const millis = z.number().int().min(0).max(8_640_000_000_000_000);
const decimal = z.string().regex(/^-?\d+(?:\.\d+)?$/u);
const currency = z.string().min(1);
const status = z.enum([
  "pending",
  "completed",
  "cancelled",
  "failed",
  "reverted",
]);
const type = z.enum([
  "buy",
  "sell",
  "receive",
  "send",
  "stake",
  "un_stake",
  "reward",
]);
const account = z.object({
  // The live API answers "external_crypto" where its spec says "external_crypto_wallet".
  type: z.string().min(1),
  display_name: z.string().optional(),
  crypto_address: z.string().optional(),
});
const leg = z.object({
  amount: decimal,
  currency,
  account: account.optional(),
  fee: decimal.optional(),
  fee_currency: currency.optional(),
});
export const transactionSchema = z.object({
  id: transactionId,
  status,
  type,
  created_date: millis,
  processed_date: millis.optional(),
  source: leg.optional(),
  destination: leg.optional(),
  description: z.string().optional(),
  crypto_transaction_hash: z.string().optional(),
  network: z.string().optional(),
});

const euroCandle = z.object({
  data: z.array(z.object({ start: millis, close: decimal })),
});

const transactionPage = z.object({
  data: z.array(transactionSchema).max(1900),
  metadata: z.object({
    timestamp: millis,
    // The last page carries an empty cursor.
    next_cursor: z.string().nullish(),
  }),
});

export type RevolutXTransaction = z.infer<typeof transactionSchema>;
type TransactionList = BankFeedResult<RevolutXTransaction[]>;

export interface RevolutXClient {
  readTransactions(start: number, end: number): Promise<TransactionList>;
  readTransaction(id: string): Promise<BankFeedResult<RevolutXTransaction>>;
  readDailyEurClose(
    asset: string,
    utcDay: string,
  ): Promise<BankFeedResult<string>>;
}

export function createRevolutXClient(
  apiKey: string,
  signingKeyBase64: string,
  transport: (
    url: URL,
    init: RequestInit,
  ) => Promise<Response> = globalThis.fetch,
): RevolutXClient | null {
  try {
    const key = createPrivateKey({
      key: Buffer.from(signingKeyBase64, "base64"),
      format: "der",
      type: "pkcs8",
    });
    if (
      key.asymmetricKeyType !== "ed25519" ||
      !/^[a-z0-9]{64}$/iu.test(apiKey)
    ) {
      return null;
    }

    let waits = 0;

    async function read<T>(
      path: string,
      schema: z.ZodType<T>,
      query = new URLSearchParams(),
      authenticated = true,
    ): Promise<BankFeedResult<T>> {
      try {
        const url = new URL(path, origin);
        url.search = query.toString();
        const request = (): Promise<Response> => {
          const timestamp = Date.now().toString();
          const message = Buffer.from(
            `${timestamp}GET${url.pathname}${url.search.slice(1)}`,
          );
          return transport(url, {
            method: "GET",
            redirect: "error",
            signal: AbortSignal.timeout(15_000),
            headers: authenticated
              ? {
                  "X-Revx-API-Key": apiKey,
                  "X-Revx-Timestamp": timestamp,
                  "X-Revx-Signature": sign(null, message, key).toString(
                    "base64",
                  ),
                }
              : undefined,
          });
        };
        let response = await request();
        while (response.status === 429 && waits < maxWaits) {
          // Revolut X gives this delay in milliseconds, not in seconds.
          const delay = Number(
            response.headers.get("Retry-After") || Number.NaN,
          );
          if (!(delay >= 0 && delay <= maxWaitMillis)) {
            break;
          }
          waits++;
          await sleep(delay);
          response = await request();
        }
        if (response.status === 401 || response.status === 403) {
          return { success: false, reason: "consent" };
        }
        if (response.status === 429) {
          return { success: false, reason: "rateLimit" };
        }
        if (!response.ok) {
          return { success: false, reason: "unavailable" };
        }
        const parsed = schema.safeParse(
          await response.json().catch(() => undefined),
        );
        return parsed.success
          ? { success: true, data: parsed.data }
          : { success: false, reason: "invalidResponse" };
      } catch {
        return { success: false, reason: "unavailable" };
      }
    }

    return {
      async readTransactions(
        start: number,
        end: number,
      ): Promise<TransactionList> {
        if (
          !millis.safeParse(start).success ||
          !millis.safeParse(end).success ||
          end < start
        ) {
          return { success: false, reason: "invalidResponse" };
        }
        if (end - start > maxRange) {
          return { success: false, reason: "windowTooLarge" };
        }
        const records = new Map<string, RevolutXTransaction>();
        const cursors = new Set<string>();
        const query = new URLSearchParams({
          start_date: start.toString(),
          end_date: end.toString(),
          statuses: "completed",
        });
        for (let page = 0; page < maxPages; page++) {
          const result = await read(transactionPath, transactionPage, query);
          if (!result.success) {
            return result;
          }
          for (const row of result.data.data) {
            if (row.status === "completed") {
              records.set(row.id, row);
            }
          }
          const cursor = result.data.metadata.next_cursor;
          if (!cursor) {
            return { success: true, data: [...records.values()] };
          }
          if (cursors.has(cursor)) {
            return {
              success: false,
              reason: "invalidResponse",
              evidence: { check: "cursor-repeat", page },
            };
          }
          cursors.add(cursor);
          query.set("cursor", cursor);
        }
        return { success: false, reason: "windowTooLarge" };
      },

      /** Public UTC daily close. Use as valuation evidence when there is no actual EUR leg. */
      async readDailyEurClose(
        asset: string,
        utcDay: string,
      ): Promise<BankFeedResult<string>> {
        if (
          !/^[A-Z0-9]{1,16}$/u.test(asset) ||
          !z.iso.date().safeParse(utcDay).success
        ) {
          return { success: false, reason: "invalidResponse" };
        }
        const start = Date.parse(utcDay);
        if (start + dayMillis > Date.now()) {
          return { success: false, reason: "invalidResponse" };
        }
        const result = await read(
          `/api/1.0/public/candles/${asset}-EUR`,
          euroCandle,
          new URLSearchParams({
            interval: "1440",
            since: start.toString(),
            until: (start + dayMillis - 1).toString(),
          }),
          false,
        );
        if (!result.success) {
          return result;
        }
        const candle = result.data.data.find(
          ({ start: opened }) => opened === start,
        );
        const close = Number(candle?.close);
        return candle && Number.isFinite(close) && close > 0
          ? { success: true, data: candle.close }
          : { success: false, reason: "unavailable" };
      },

      async readTransaction(
        id: string,
      ): Promise<BankFeedResult<RevolutXTransaction>> {
        if (!transactionId.safeParse(id).success) {
          return { success: false, reason: "invalidResponse" };
        }
        const result = await read(
          `${transactionPath}/${id}`,
          transactionSchema,
        );
        if (result.success && result.data.id !== id) {
          return { success: false, reason: "invalidResponse" };
        }
        return result;
      },
    };
  } catch {
    return null;
  }
}

import "server-only";

import type { JwtPayloadType } from "next-vibe/identity/auth/types";
import type { EndpointLogger } from "next-vibe/logger/types";
import { requestReceiptRedisConnection } from "next-vibe/realtime/server/request-receipts";
import { z } from "zod";

import { isHostedFetch } from "./hosted-policy";

export const SCRAPPEY_API_URL = "https://publisher.scrappey.com/api/v1";
export const SCRAPINGBEE_API_URL = "https://app.scrapingbee.com/api/v1";
// Redis expires these keys in its background expiry cycle, including idle keys.
const RETENTION_MS = 30 * 24 * 60 * 60 * 1000;
const REQUEST_ID = /^[a-z\d._:-]{1,128}$/i;
export function scrappeySessionAvailability(
  sessionId: string | undefined,
): "absent" | "returned" | "malformed" {
  if (sessionId === undefined) {
    return "absent";
  }
  return REQUEST_ID.test(sessionId) ? "returned" : "malformed";
}

const storageSchema = z.object({
  ownerType: z.enum(["user", "lead"]),
  ownerId: z.uuid(),
  requestedAt: z.number().int(),
});
type Receipt = z.infer<typeof storageSchema>;

const PROVIDERS = [
  {
    name: "scrappey",
    api: SCRAPPEY_API_URL,
    requestIdHeader: "x-request-id",
  },
  {
    name: "scrapingbee",
    api: SCRAPINGBEE_API_URL,
    requestIdHeader: "spb-request-id",
  },
] as const;
type Provider = (typeof PROVIDERS)[number]["name"];
/**
 * How far our read of a Scrappey answer got, for a call that left no
 * identifier: an unread or undecoded body has no session to find (prod
 * 2026-12-19 Hzv3qRDTYX3_bPWC: 200 answers with no header, session or ray).
 */
export type ScrappeyBodyEvidence = {
  bodyRead: "complete" | "deadline" | "stream-error";
  bodyChars: number | null;
  decode: "inline" | "worker" | "skipped";
  envelope: "decoded" | "invalid-json" | "none";
  bodyStatus: string | null;
  hasStatusObject: boolean;
  hasPage: boolean;
};

const pendingScrappeyReceipts = new WeakMap<
  Response,
  (
    sessionId: string | undefined,
    body: ScrappeyBodyEvidence | undefined,
  ) => Promise<void>
>();

function receiptKey(provider: Provider, requestId: string): string {
  return `fetch-provider-receipt:${provider}:${requestId}`;
}

/** Scrappey creates a temporary session per call and may omit tracing headers. */
export async function recordScrappeySessionReceipt(
  response: Response,
  sessionId: string | undefined,
  body?: ScrappeyBodyEvidence,
): Promise<void> {
  const recordSession = pendingScrappeyReceipts.get(response);
  pendingScrappeyReceipts.delete(response);
  await recordSession?.(sessionId, body);
}

/** Internal lookup when a provider supplies its request identifier. */
export async function findFetchProviderReceipt(
  provider: Provider,
  requestId: string,
): Promise<Receipt | null> {
  const connection = requestReceiptRedisConnection();
  if (!connection || !REQUEST_ID.test(requestId)) {
    return null;
  }
  try {
    const value = await (await connection).get(receiptKey(provider, requestId));
    return value
      ? (storageSchema.safeParse(JSON.parse(value)).data ?? null)
      : null;
  } catch {
    return null;
  }
}

export function withFetchProviderReceipts(
  fetchImpl: typeof globalThis.fetch,
  user: JwtPayloadType | undefined,
  logger: EndpointLogger,
  incognito: boolean,
): typeof globalThis.fetch {
  if (!isHostedFetch() || !user) {
    return fetchImpl;
  }
  const recordableOwner =
    user.isPublic || incognito
      ? { ownerType: "lead", ownerId: user.leadId }
      : { ownerType: "user", ownerId: user.id };
  return Object.assign(
    async (
      input: string | URL | Request,
      init?: RequestInit,
    ): Promise<Response> => {
      const address =
        typeof input === "string"
          ? input
          : input instanceof URL
            ? input.href
            : input.url;
      const api = URL.parse(address);
      const provider =
        api &&
        PROVIDERS.find(
          ({ api: endpoint }) => api.origin + api.pathname === endpoint,
        );
      const supplierCall =
        provider?.name === "scrappey"
          ? init?.method === "POST"
          : provider?.name === "scrapingbee" &&
            new Headers(init?.headers).has("authorization");
      if (!provider || !supplierCall) {
        return fetchImpl(input, init);
      }
      const connection = requestReceiptRedisConnection();
      if (!connection) {
        return new Response(null, { status: 503 });
      }
      const requestedAt = Date.now();
      const response = await fetchImpl(input, init);
      const requestId = response.headers.get(provider.requestIdHeader);
      const saveReceipt = async (
        id: string | null | undefined,
        scrappeySession?: ReturnType<typeof scrappeySessionAvailability>,
        scrappeyBody?: ScrappeyBodyEvidence,
      ): Promise<void> => {
        if (!id || !REQUEST_ID.test(id)) {
          // Which identifiers the answer carried (prod 2026-12-18
          // MPw93Ibbt7cNxVMY: a Scrappey call left none to bill against).
          logger.warn("Fetch provider returned no request identifier", {
            provider: provider.name,
            upstreamStatus: response.status,
            requestIdHeader: requestId === null ? "absent" : "malformed",
            ...(scrappeySession && { scrappeySession }),
            ...(scrappeyBody && { scrappeyBody }),
            edgeRayHeader: response.headers.has("cf-ray"),
          });
          return;
        }
        try {
          const redis = await connection;
          const value = JSON.stringify({ ...recordableOwner, requestedAt });
          await redis.set(
            receiptKey(provider.name, id),
            value,
            "PXAT",
            requestedAt + RETENTION_MS,
            "NX",
          );
        } catch {
          logger.error("Fetch provider receipt could not be stored", {
            provider: provider.name,
          });
        }
      };
      if (
        (!requestId || !REQUEST_ID.test(requestId)) &&
        provider.name === "scrappey"
      ) {
        pendingScrappeyReceipts.set(response, (sessionId, body) => {
          const availability = scrappeySessionAvailability(sessionId);
          return saveReceipt(
            availability === "returned"
              ? sessionId
              : response.headers.get("cf-ray"),
            availability,
            body,
          );
        });
      } else {
        await saveReceipt(requestId);
      }
      return response;
    },
    { preconnect: fetchImpl.preconnect },
  );
}

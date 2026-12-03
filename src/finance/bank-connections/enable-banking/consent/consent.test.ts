import { expect, test } from "bun:test";

import connect from "../connect/definition";
import { authorizeConsent, consentLimit, exchangeConsent } from "./client";
import {
  createConsentState,
  decryptConsentValue,
  encryptConsentValue,
  verifyConsentState,
} from "./crypto";

test("verifies a signed state and authenticates stored credential scope", () => {
  const secret = Buffer.alloc(32, 14);
  const token = createConsentState(secret);
  expect(verifyConsentState(token.state, secret)).toBe(token.digest);
  expect(verifyConsentState(`${token.state}.`, secret)).toBeUndefined();
  expect(verifyConsentState(token.state, Buffer.alloc(32, 15))).toBeUndefined();
  const corrupted = `${token.state.startsWith("A") ? "Z" : "A"}${token.state.slice(1)}`;
  expect(verifyConsentState(corrupted, secret)).toBeUndefined();

  const binding = [
    "account",
    "company-fixture",
    "consent-fixture",
    "account-fixture",
  ];
  const plaintext = "synthetic-bank-account-ref";
  const encrypted = encryptConsentValue(plaintext, binding, secret);
  expect(encrypted.includes(plaintext)).toBe(false);
  expect(encryptConsentValue(plaintext, binding, secret)).not.toBe(encrypted);
  expect(decryptConsentValue(encrypted, binding, secret)).toBe(plaintext);
  expect(
    decryptConsentValue(encrypted, [...binding, "different"], secret),
  ).toBeUndefined();
});

const bank = { country: "DE", name: "Revolut" };
const state = "fixture-state";
const callbackUrl =
  "http://localhost:3000/api/en-GLOBAL/finance/bank-connections/enable-banking/callback";
const requestedUntil = new Date("2027-03-01T00:00:00.000Z");
const authorization = {
  bank,
  psu: "personal" as const,
  state,
  requestedUntil,
  callbackUrl,
};

test("uses only expected authorization paths and returns the reported consent cap", async () => {
  const calls: string[] = [];
  const request = async (
    path: string,
    init: RequestInit,
  ): Promise<Response> => {
    calls.push(path);
    if (path.startsWith("/aspsps?")) {
      expect(init.method).toBe("GET");
      return Response.json({
        aspsps: [
          {
            ...bank,
            maximum_consent_validity: 7_776_000,
            psu_types: ["personal"],
          },
        ],
      });
    }
    expect(init.method).toBe("POST");
    if (path === "/auth") {
      expect(
        typeof init.body === "string" ? JSON.parse(init.body) : undefined,
      ).toEqual({
        access: { valid_until: requestedUntil.toISOString() },
        aspsp: bank,
        psu_type: "personal",
        state,
        redirect_url: callbackUrl,
      });
      return Response.json({
        url: "https://tilisy.enablebanking.com/ais/start?sessionid=synthetic",
      });
    }
    expect(
      typeof init.body === "string" ? JSON.parse(init.body) : undefined,
    ).toEqual({
      code: "fixture-code",
    });
    return Response.json({
      session_id: "11111111-1111-4111-8111-111111111111",
      accounts: [
        { uid: "22222222-2222-4222-8222-222222222222", currency: "EUR" },
      ],
      aspsp: bank,
      access: { valid_until: requestedUntil.toISOString() },
      psu_type: "personal",
    });
  };
  expect(await consentLimit(request, bank, "personal")).toEqual({
    status: "ready",
    seconds: 7_776_000,
  });
  expect(await authorizeConsent(request, authorization)).toEqual({
    status: "ready",
    url: "https://tilisy.enablebanking.com/ais/start?sessionid=synthetic",
  });
  expect(
    (await exchangeConsent(request, "fixture-code"))?.accounts,
  ).toHaveLength(1);
  expect(calls).toEqual([
    "/aspsps?country=DE&psu_type=personal",
    "/auth",
    "/sessions",
  ]);
});

test.each([
  "https://auth.enablebanking.com/ais/start?sessionid=synthetic",
  "https://tilisy.enablebanking.com/ais/start?sessionid=synthetic",
])("the client and endpoint accept %s", async (url) => {
  const request = async (): Promise<Response> => Response.json({ url });
  expect(await authorizeConsent(request, authorization)).toEqual({
    status: "ready",
    url,
  });
  expect(
    connect.POST.responseSchema.safeParse({
      url,
      authorizedBank: "Revolut",
      authorizedLedgerAccount: "1210 · Bank Revolut",
    }).success,
  ).toBe(true);
});

test.each([
  "http://tilisy.enablebanking.com/ais/start",
  "blob:https://tilisy.enablebanking.com/fixture",
  "https://tilisy.enablebanking.com.example.com/ais/start",
  "https://fake@tilisy.enablebanking.com/ais/start",
  "https://tilisy.enablebanking.com:444/ais/start",
  "https://other.enablebanking.com/ais/start",
])("the client and endpoint reject %s", async (url) => {
  const request = async (): Promise<Response> => Response.json({ url });
  expect(await authorizeConsent(request, authorization)).toEqual({
    status: "invalidAuthorizationResponse",
    upstreamStatus: 200,
  });
  expect(
    connect.POST.responseSchema.safeParse({
      url,
      authorizedBank: "Revolut",
      authorizedLedgerAccount: "1210 · Bank Revolut",
    }).success,
  ).toBe(false);
});

test.each([
  ["REDIRECT_URI_NOT_ALLOWED", "redirectNotRegistered"],
  ["NO_ACCOUNTS_ADDED", "noLinkedAccounts"],
  ["ACCESS_DENIED", "applicationAccessDenied"],
  ["WRONG_ASPSP_PROVIDED", "bankUnavailable"],
  ["WRONG_REQUEST_PARAMETERS", "authorizationRequestRejected"],
] as const)(
  "reports %s without provider message or detail",
  async (upstreamError, status) => {
    const request = async (): Promise<Response> =>
      Response.json(
        {
          error: upstreamError,
          message: "Synthetic private text",
          detail: {
            url: "https://auth.enablebanking.com/?sessionid=synthetic",
          },
        },
        { status: 422 },
      );
    expect(await authorizeConsent(request, authorization)).toEqual({
      status,
      upstreamStatus: 422,
      upstreamError,
    });
  },
);

async function nonJsonFailure(): Promise<Response> {
  return new Response("Synthetic upstream failure", { status: 502 });
}

test("handles a non-JSON upstream failure", async () => {
  expect(await authorizeConsent(nonJsonFailure, authorization)).toEqual({
    status: "unavailable",
    upstreamStatus: 502,
  });
  expect(await consentLimit(nonJsonFailure, bank, "personal")).toEqual({
    status: "directoryUnavailable",
    upstreamStatus: 502,
  });
});

test("German directory entries beyond the first thousand retain their consent limit", async () => {
  const fixture = {
    ...bank,
    maximum_consent_validity: 86400,
    psu_types: ["personal"],
  };
  const rows: (typeof fixture)[] = [];
  for (let index = 0; index < 1075; index++) {
    rows.push({ ...fixture, name: `Test Bank ${index}` });
  }
  const request = async (): Promise<Response> =>
    Response.json({
      aspsps: [...rows, fixture, { ...fixture, name: "C24" }],
    });
  expect(
    await consentLimit(request, { country: "DE", name: "Revolut" }, "personal"),
  ).toEqual({ status: "ready", seconds: 86400 });
  expect(
    await consentLimit(request, { country: "DE", name: "C24" }, "personal"),
  ).toEqual({ status: "ready", seconds: 86400 });
  expect(
    await consentLimit(request, { country: "DE", name: "C24" }, "business"),
  ).toEqual({ status: "bankUnavailable", upstreamStatus: 200 });
});

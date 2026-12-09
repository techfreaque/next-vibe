import { expect, test } from "bun:test";

import { exchangeConsent, readAccountDescriptor } from "./client";
import { consentAccountLabels } from "./label";

const words = {
  accountType: (code: string): string | undefined =>
    code === "SVGS" ? "Savings account" : undefined,
  accountNumber: (ordinal: number): string => `Account ${ordinal}`,
};
const validUntil = "2027-06-01T00:00:00.000Z";
// Synthetic IBANs with valid structure; not real accounts.
const mainIban = "DE00 1234 5678 9000 0011 11";
const pocketIban = "DE00123456789000002222";

type FixtureAccount = Record<
  string,
  string | { iban: string } | { identification: string; scheme_name: string }[]
>;

function sessionWith(accounts: FixtureAccount[]) {
  return async (): Promise<Response> =>
    Response.json({
      session_id: "11111111-1111-4111-8111-111111111111",
      aspsp: { name: "C24", country: "DE" },
      psu_type: "personal",
      access: { valid_until: validUntil },
      accounts,
    });
}

test("two accounts of one bank with different products get distinct labels", async () => {
  const exchanged = await exchangeConsent(
    sessionWith([
      {
        uid: "22222222-2222-4222-8222-222222222222",
        currency: "EUR",
        account_id: { iban: mainIban },
        identification_hash: "hash-main",
        name: "Synthetic Holder",
        product: "Smartkonto",
        cash_account_type: "CACC",
        usage: "PRIV",
      },
      {
        uid: "33333333-3333-4333-8333-333333333333",
        currency: "EUR",
        all_account_ids: [{ identification: pocketIban, scheme_name: "IBAN" }],
        identification_hash: "hash-pocket",
        product: "Pocket",
        cash_account_type: "SVGS",
      },
    ]),
    "code",
  );
  if (exchanged.status !== "ready") {
    throw new Error(exchanged.status);
  }
  expect(exchanged.duplicateAccounts).toBe(0);
  const [main, pocket] = exchanged.session.accounts;
  expect(main?.descriptor).toEqual({
    name: "Synthetic Holder",
    product: "Smartkonto",
    cashAccountType: "CACC",
    usage: "PRIV",
    ibanTail: "1111",
  });
  expect(pocket?.descriptor.ibanTail).toBe("2222");
  // Descriptors never leak into the identifiers that get encrypted.
  expect(main && "product" in main).toBe(false);

  const labels = consentAccountLabels(
    exchanged.session.accounts.map((account, index) => ({
      id: account.uid,
      consentId: "consent",
      bank: "C24",
      ordinal: index + 1,
      currency: account.currency ?? null,
      descriptor: account.descriptor,
    })),
    words,
  );
  expect([...labels.values()]).toEqual([
    "C24 · Smartkonto · •• 1111",
    "C24 · Pocket · •• 2222",
  ]);
});

test("the same account listed twice is stored once", async () => {
  const byHash = await exchangeConsent(
    sessionWith([
      {
        uid: "22222222-2222-4222-8222-222222222222",
        currency: "EUR",
        identification_hash: "hash-main",
      },
      {
        uid: "33333333-3333-4333-8333-333333333333",
        currency: "EUR",
        identification_hash: "hash-main",
      },
    ]),
    "code",
  );
  expect(byHash.status === "ready" && byHash.session.accounts.length).toBe(1);
  expect(byHash.status === "ready" && byHash.duplicateAccounts).toBe(1);

  const byIban = await exchangeConsent(
    sessionWith([
      {
        uid: "22222222-2222-4222-8222-222222222222",
        account_id: { iban: mainIban },
      },
      {
        uid: "33333333-3333-4333-8333-333333333333",
        all_account_ids: [
          { identification: mainIban.replaceAll(" ", ""), scheme_name: "IBAN" },
        ],
      },
      // No identifier at all: never merged with anything.
      { uid: "44444444-4444-4444-8444-444444444444" },
    ]),
    "code",
  );
  expect(
    byIban.status === "ready" && byIban.session.accounts.map(({ uid }) => uid),
  ).toEqual([
    "22222222-2222-4222-8222-222222222222",
    "44444444-4444-4444-8444-444444444444",
  ]);
});

test("accounts without descriptors fall back to currency, then position", () => {
  const empty = {
    name: null,
    product: null,
    cashAccountType: null,
    usage: null,
    ibanTail: null,
  };
  const account = (id: string, ordinal: number, currency: string | null) => ({
    id,
    consentId: "consent",
    bank: "C24",
    ordinal,
    currency,
    descriptor: empty,
  });
  expect([
    ...consentAccountLabels(
      [account("a", 1, "EUR"), account("b", 2, "USD")],
      words,
    ).values(),
  ]).toEqual(["C24 · EUR", "C24 · USD"]);
  expect([
    ...consentAccountLabels(
      [account("a", 1, "EUR"), account("b", 2, "EUR")],
      words,
    ).values(),
  ]).toEqual(["C24 · Account 1", "C24 · Account 2"]);
  expect([
    ...consentAccountLabels(
      [
        account("a", 1, "EUR"),
        { ...account("b", 2, "EUR"), descriptor: { ...empty, cashAccountType: "SVGS" } },
      ],
      words,
    ).values(),
  ]).toEqual(["C24", "C24 · Savings account"]);
  expect([...consentAccountLabels([account("a", 1, "EUR")], words).values()]).toEqual(
    ["C24"],
  );
});

test("reads descriptors from the account details endpoint", async () => {
  const paths: string[] = [];
  const request = async (path: string): Promise<Response> => {
    paths.push(path);
    return Response.json({
      account_id: { iban: pocketIban },
      product: "Pocket",
      usage: "not-a-code",
    });
  };
  expect(
    await readAccountDescriptor(request, "33333333-3333-4333-8333-333333333333"),
  ).toEqual({
    status: "ready",
    descriptor: {
      name: null,
      product: "Pocket",
      cashAccountType: null,
      usage: null,
      ibanTail: "2222",
    },
  });
  expect(paths).toEqual([
    "/accounts/33333333-3333-4333-8333-333333333333/details",
  ]);
  expect(
    await readAccountDescriptor(
      async () => new Response(null, { status: 404 }),
      "33333333-3333-4333-8333-333333333333",
    ),
  ).toEqual({ status: "unavailable", upstreamStatus: 404 });
});

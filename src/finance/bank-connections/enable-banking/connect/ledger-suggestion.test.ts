import { describe, expect, it } from "bun:test";

import { nextLedgerCode, suggestLedgerAccount } from "./ledger-suggestion";

const accounts = [
  { id: "revolut", name: "Bank Revolut" },
  { id: "c24", name: "C24 Bank" },
  { id: "cash", name: "Cash" },
];

describe("suggestLedgerAccount", () => {
  it("finds the ledger account that names the bank in any word order", () => {
    expect(suggestLedgerAccount(accounts, "Revolut")).toBe("revolut");
    expect(suggestLedgerAccount(accounts, "C24 Bank")).toBe("c24");
    expect(suggestLedgerAccount(accounts, "Bank C24")).toBe("c24");
  });

  it("suggests nothing when no account or several accounts fit", () => {
    expect(suggestLedgerAccount(accounts, "N26")).toBeUndefined();
    expect(suggestLedgerAccount(accounts, "Bank")).toBeUndefined();
    expect(
      suggestLedgerAccount(
        [...accounts, { id: "revolut-2", name: "Revolut Business" }],
        "Revolut",
      ),
    ).toBeUndefined();
  });

  it("never matches a word inside a longer word", () => {
    expect(
      suggestLedgerAccount([{ id: "ing", name: "Bank Ingolstadt" }], "ING"),
    ).toBeUndefined();
  });
});

describe("nextLedgerCode", () => {
  it("continues after the highest numeric code", () => {
    expect(nextLedgerCode(["1200", "1210", "B-1"])).toBe("1211");
  });

  it("starts at 1200 in a fresh chart", () => {
    expect(nextLedgerCode([])).toBe("1200");
  });
});

import { describe, expect, it } from "bun:test";

import { brokenFixedInput } from "./fixed-input";

const fixed = { ticketId: "T-1", status: null, messageUids: ["7"] };

describe("brokenFixedInput", () => {
  it("allows the fixed values, with other fields free", () => {
    expect(
      brokenFixedInput(fixed, {
        ticketId: "T-1",
        messageUids: ["7"],
        body: "Hello",
      }),
    ).toStrictEqual([]);
  });

  it("refuses another record, a filled empty field and a missing value", () => {
    expect(
      brokenFixedInput(fixed, { ticketId: "T-2", status: "closed" }),
    ).toStrictEqual([
      'ticketId="T-1"',
      "status=(leave out)",
      'messageUids=["7"]',
    ]);
  });

  it("refuses a longer list", () => {
    expect(
      brokenFixedInput({ messageUids: ["7"] }, { messageUids: ["7", "8"] }),
    ).toStrictEqual(['messageUids=["7"]']);
  });
});

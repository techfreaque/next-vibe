import { describe, expect, it } from "bun:test";

import { checkInput, inputKindOf } from "./input-kind";

describe("input kinds", () => {
  it("reads the kind and the country field from the field name", () => {
    expect(inputKindOf("invoicePostalCode")).toEqual({
      kind: "postcode",
      countryField: "invoiceCountry",
    });
    expect(inputKindOf("fields.vatNumber")).toEqual({
      kind: "vatId",
      countryField: "fields.country",
    });
    expect(inputKindOf("bankIban")?.kind).toBe("iban");
    expect(inputKindOf("hasPhoneNumbers")).toBeUndefined();
    expect(inputKindOf("emailCode")).toBeUndefined();
  });

  it("calls only the impossible an error", () => {
    expect(checkInput("iban", "DE89370400440532013001", "DE")?.level).toBe(
      "error",
    );
    expect(checkInput("phone", "abc", "DE")?.level).toBe("error");
    expect(checkInput("email", "anna@", "DE")?.level).toBe("error");
  });

  it("only hints where a value may be right somewhere", () => {
    expect(checkInput("postcode", "abcde", "DE")?.level).toBe("hint");
    expect(checkInput("vatId", "123", "DE")?.key).toBe("vatNoPrefix");
    expect(checkInput("phone", "0800 FLOWERS 1", "US")?.level).toBe("hint");
  });

  it("accepts what is valid, and what it cannot know", () => {
    expect(checkInput("iban", "de89 3704 0044 0532 0130 00", "DE")).toBe(
      undefined,
    );
    expect(checkInput("postcode", "00-950", "PL")).toBe(undefined);
    expect(checkInput("postcode", "abcde", "KE")).toBe(undefined);
    expect(checkInput("vatId", "CHE-123.456.789 MWST", "CH")).toBe(undefined);
    expect(checkInput("vatId", "123456789", "US")).toBe(undefined);
    expect(checkInput("vatId", "DE 123 456 789", "DE")).toBe(undefined);
    expect(checkInput("phone", "(030) 12-34/56", "DE")).toBe(undefined);
  });
});

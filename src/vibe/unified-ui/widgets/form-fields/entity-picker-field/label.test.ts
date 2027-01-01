import { describe, expect, it } from "bun:test";

import {
  findRowById,
  pickedRowLabel,
  pickerButtonLabel,
  pickerFieldLabel,
} from "./label";

it("never says ID on a picker", () => {
  expect(pickerFieldLabel("Company ID")).toBe("Company");
  expect(pickerFieldLabel("Company Id")).toBe("Company");
  expect(pickerFieldLabel("Produkt-ID")).toBe("Produkt");
  expect(pickerFieldLabel("Lager‑ID")).toBe("Lager");
  expect(pickerFieldLabel("Customer")).toBe("Customer");
  expect(pickerFieldLabel("ID")).toBe("ID");
});

it("writes the label in sentence case inside the button", () => {
  expect(pickerButtonLabel("Company", "en-US")).toBe("company");
  expect(pickerButtonLabel("VAT rate", "en-US")).toBe("VAT rate");
  expect(pickerButtonLabel("Unternehmen", "de-DE")).toBe("Unternehmen");
  expect(pickerButtonLabel("Spoločnosť", "sk-SK")).toBe("spoločnosť");
});

describe("the name of a record in the answer of a list", () => {
  const answer = {
    page: 1,
    users: [
      { id: "a", privateName: "Ada", email: "ada@example.com" },
      { id: "b", title: "Ben" },
    ],
  };

  it("is found by id, wherever the rows are", () => {
    expect(pickedRowLabel(findRowById(answer, "a") ?? null, "email")).toBe(
      "ada@example.com",
    );
    expect(pickedRowLabel(findRowById(answer, "b") ?? null, "email")).toBe(
      "Ben",
    );
  });

  it("is not made up for an id the list does not hold", () => {
    expect(findRowById(answer, "c")).toBeUndefined();
  });
});

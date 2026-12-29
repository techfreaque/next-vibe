import { expect, it } from "bun:test";

import { readableEntryText } from "./entry-text";

it("says in the reader's language what the system booked", () => {
  expect(readableEntryText("AP payment: Kontor GmbH", "de-DE")).toBe(
    "Zahlung an Lieferant: Kontor GmbH",
  );
  expect(readableEntryText("AR invoice reversal: INV-7", "en-GLOBAL")).toBe(
    "Invoice cancelled: INV-7",
  );
  expect(readableEntryText("VAT receivable", "de-DE")).toBe(
    "Abziehbare Umsatzsteuer",
  );
});

it("hides record ids, also inside an undone entry", () => {
  const id = "208c4bb4-3370-47a4-856c-eb1e57d6ccc3";
  expect(readableEntryText(`AR payment: ${id}`, "en-GLOBAL")).toBe(
    "Customer payment",
  );
  expect(
    readableEntryText(`Reversal of JE-2026-0002: AR payment: ${id}`, "de-DE"),
  ).toBe("Rückgängig gemacht: Kundenzahlung");
  expect(
    readableEntryText("Storno zu JE-2026-0002: Parken", "de-DE"),
  ).toBe("Rückgängig gemacht: Parken");
});

it("hides the key of an imported bank line", () => {
  expect(readableEntryText("Bank split hash:ac47c4c4431dcd35", "de-DE")).toBe(
    "Bankumsatz gebucht",
  );
});

it("leaves a text a person typed alone", () => {
  expect(readableEntryText("Gehälter 10/2026", "en-GLOBAL")).toBe(
    "Gehälter 10/2026",
  );
});

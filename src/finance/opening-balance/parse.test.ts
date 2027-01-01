import { describe, expect, it } from "vitest";

import { parseCents, parseIsoDay, parseItemType, parseTable } from "./parse";

describe("Opening balance tables with German column names", () => {
  it("reads an open item list as a German program writes it", () => {
    const rows = parseTable(
      [
        "Belegart;Kunde;Rechnungsnummer;Rechnungsdatum;Fällig am;Offener Betrag;Währung",
        "Ausgangsrechnung;Muster GmbH;RE-1001;3.12.2026;17.12.2026;1.190,00 €;EUR",
      ].join("\n"),
    );
    const values = rows?.[0]?.values;
    expect(parseItemType(values?.get("type"))).toBe("INVOICE");
    expect(values?.get("partnerName")).toBe("Muster GmbH");
    expect(values?.get("documentNumber")).toBe("RE-1001");
    expect(parseIsoDay(values?.get("issueDate"))?.toISOString()).toBe(
      "2026-12-03T00:00:00.000Z",
    );
    expect(parseCents(values?.get("openAmount"))).toBe(119_000);
    expect(parseItemType("Eingangsrechnung")).toBe("BILL");
    expect(parseIsoDay("31.02.2026")).toBeNull();
  });

  it("reads Konto, Soll and Haben", () => {
    const values = parseTable("Konto;Soll;Haben\n1200;500,00;")?.[0]?.values;
    expect(values?.get("accountCode")).toBe("1200");
    expect(parseCents(values?.get("debit"))).toBe(50_000);
    expect(parseCents(values?.get("credit"))).toBe(0);
  });
});

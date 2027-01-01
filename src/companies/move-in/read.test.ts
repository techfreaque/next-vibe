import { describe, expect, test } from "bun:test";

import { utils, write } from "xlsx";

import { readAmount, readMoveInTable, readTaxRate } from "./read";

// The heading of the sevdesk contact template, as downloaded.
const SEVDESK =
  "Kunden-Nr.;Anrede;Titel;Nachname;Vorname;Organisation;Namenszusatz;Position;Kategorie;IBAN;BIC;Umsatzsteuer-ID;Strasse;PLZ;Ort;Land;Adress-Kategorie;Telefon;Telefon-Kategorie;Mobil;Fax;E-Mail;E-Mail-Kategorie;Webseite;Webseiten-Kategorie;Beschreibung;Geburtstag;Tags;Debitoren/Kreditoren-Nr.;Leitweg-ID / Leitwegsnummer";

describe("reading a file from another program", () => {
  test("takes over a sevdesk contact export", () => {
    const row =
      '1001;;;;;"Stadt Musterhausen; Bauamt";;;Kunde;;;;Rathausplatz 1;50667;Köln;Deutschland;;;;;;bau@example.org;;;;;;;;04011000-12345-03';
    const table = readMoveInTable(
      new TextEncoder().encode(`${SEVDESK}\r\n${row}\r\n`),
    );
    expect(table?.source).toBe("sevdesk");
    expect(table?.rows[0]).toEqual({
      line: 2,
      values: {
        number: "1001",
        company: "Stadt Musterhausen; Bauamt",
        category: "Kunde",
        street: "Rathausplatz 1",
        postalCode: "50667",
        city: "Köln",
        country: "Deutschland",
        email: "bau@example.org",
        reference: "04011000-12345-03",
      },
    });
  });

  test("reads a Lexware supplier file in the Windows code page", () => {
    const text =
      "Lieferantennummer;Firmenname;Straße (Rechnungsadresse);PLZ (Rechnungsadresse)\n70001;Müller & Söhne;Weg 2;01067\n";
    const bytes = Uint8Array.from(text, (char) => char.codePointAt(0) ?? 0);
    const table = readMoveInTable(bytes);
    expect(table?.source).toBe("lexoffice");
    expect(table?.suppliers).toBe(true);
    expect(table?.rows[0]?.values.company).toBe("Müller & Söhne");
    expect(table?.rows[0]?.values.postalCode).toBe("01067");
  });

  test("reads Excel and names the columns it leaves out", () => {
    const book = utils.book_new();
    utils.book_append_sheet(
      book,
      utils.aoa_to_sheet([
        ["Art.-Nr.", "Name", "Bestand", "Steuersatz", "Verkaufspreis"],
        ["A-1", "Kabel", "5", "19", "1.234,50"],
      ]),
      "Artikel",
    );
    const table = readMoveInTable(
      new Uint8Array(write(book, { type: "array", bookType: "xlsx" })),
    );
    expect(table?.ignored).toEqual(["Bestand"]);
    expect(table?.rows[0]?.values).toEqual({
      number: "A-1",
      name: "Kabel",
      taxRate: "19",
      price: "1.234,50",
    });
  });

  test("refuses a file without a known heading", () => {
    expect(readMoveInTable(new TextEncoder().encode("a;b\n1;2\n"))).toBeNull();
  });

  test("reads amounts and rates as people write them", () => {
    expect(readAmount("1.234,50 €")).toBe(1234.5);
    expect(readAmount("1234.50")).toBe(1234.5);
    expect(readAmount("zwölf")).toBeNull();
    expect(readTaxRate("USt 19%")).toBe(0.19);
    expect(readTaxRate("0.07")).toBe(0.07);
  });
});

import { describe, expect, test } from "bun:test";

import { ACCOUNT_NAMES, BOOKINGS, PARTNERS } from "./columns";
import {
  extfAmount,
  extfDocumentNumber,
  extfString,
  type ExtfHeader,
  extfText,
  readExtf,
  windows1252,
  writeExtf,
} from "./extf";

const header: ExtfHeader = {
  consultantNumber: 29_098,
  clientNumber: 55_003,
  yearStart: "2024-01-01",
  accountLength: 4,
  chart: "03",
  createdAt: new Date("2024-01-30T14:01:40.439Z"),
  batch: { from: "2024-01-01", to: "2024-08-31", name: "Buchungsstapel" },
};

describe("DATEV format", () => {
  test("has the official number of columns", () => {
    expect(BOOKINGS.columns).toHaveLength(125);
    expect(PARTNERS.columns).toHaveLength(254);
    expect(ACCOUNT_NAMES.columns).toHaveLength(4);
  });

  test("writes the header of DATEV's sample file", () => {
    const [line] = extfString(writeExtf(BOOKINGS, header, [])).split("\r\n");
    // Sample file, without the initials of its author.
    expect(line).toBe(
      '"EXTF";700;21;"Buchungsstapel";13;20240130140140439;;"RE";"";"";29098;55003;20240101;4;20240101;20240831;"Buchungsstapel";"";1;0;0;"EUR";;"";;;"03";;;"";""',
    );
  });

  test("quotes text, leaves numbers plain and ends every line with CRLF", () => {
    const bytes = writeExtf(BOOKINGS, header, [
      new Map([
        [1, extfAmount(5)],
        [2, "S"],
        [7, "4400"],
        [14, 'Müller "Süd" €'],
      ]),
    ]);
    const lines = new TextDecoder("windows-1252").decode(bytes).split("\r\n");
    expect(lines).toHaveLength(4);
    expect(lines[3]).toBe("");
    expect(lines[2]?.startsWith('0,05;"S";"";;;"";4400;;"";;"";"";;"Müller ""Süd"" €";;')).toBe(true);
    expect(lines[2]?.split(";")).toHaveLength(125);
  });

  test("reads back what it writes", () => {
    const file = readExtf(
      writeExtf(BOOKINGS, header, [new Map([[14, 'a;"b"']])]),
    );
    expect(file).toMatchObject({ category: 21, version: 13 });
    expect(file?.columns).toEqual([...BOOKINGS.columns]);
    expect(file?.rows[0]?.fields[13]).toBe('a;"b"');
    expect(readExtf(Buffer.from("Datum;Betrag\n1;2"))).toBeNull();
  });

  test("cleans values to what the fields allow", () => {
    expect(extfDocumentNumber(" RE 2027/0001. ü ")).toBe("RE-2027/0001-u");
    expect(extfText("a\tb\n  c", 4)).toBe("a b");
    expect([...windows1252("Ł–ő漢")]).toEqual([0x4c, 0x96, 0x6f, 0x3f]);
  });
});

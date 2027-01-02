/**
 * Record lines after public descriptions of the format: the version 4 price
 * line (flace.de) and version 5 article and graduated price lines (the sample
 * file of github.com/dak12dak/Datanorm-AZ). No customer data.
 */

import { describe, expect, it } from "bun:test";

import {
  applyDiscounts,
  type DatanormFile,
  decodeDatanorm,
  readDatanorm,
} from "./datanorm";

const file = (name: string, ...lines: string[]): DatanormFile => ({
  name,
  bytes: new TextEncoder().encode(lines.join("\r\n")),
});
const HEADER_4 = `V 111119${"Datenservice DATANORM 4.0".padEnd(115)}04EUR`;

describe("DATANORM", () => {
  it("reads version 4 articles, texts, groups and discounts", async () => {
    const read = await readDatanorm([
      file(
        "DATANORM.001",
        HEADER_4,
        "A;N;12345678;00;Kupferrohr 15x1mm;Stangen 5 m;1;2;M;35000;RG01;010;T1;",
        "T;N;T1;;1;;Blankes Rohr;2;;nach EN 1057;",
        "B;N;12345678;KUPFER;;;;;;4012345678901;;;;;;;",
        "A;L;999;00;;;1;0;ST;1;;;;",
      ),
      file("DATANORM.RAB", "R;;RG01;1;4050;Rohre;"),
      file("DATANORM.WRG", "S;;010;Rohre;0101;Kupfer;"),
    ]);
    expect(read?.version).toBe(4);
    expect(read?.currency).toBe("EUR");
    expect(read?.unreadable).toEqual([]);
    expect(read?.articles.get("12345678")).toMatchObject({
      name: "Kupferrohr 15x1mm Stangen 5 m",
      unit: "M",
      price: { kind: "list", per: 100, amount: 350 },
      discountGroup: "RG01",
      group: "010",
    });
    expect(read?.texts.get("T1")).toBe("Blankes Rohr\nnach EN 1057");
    expect(read?.discountGroups.get("RG01")).toEqual({
      kind: "percent",
      value: 40.5,
    });
    expect(read?.groups.get("010")).toBe("Rohre");
    expect(read?.deleted).toEqual(new Set(["999"]));
  });

  it("reads a DATPREIS line with three articles", async () => {
    const read = await readDatanorm([
      file(
        "DATPREIS.001",
        HEADER_4,
        "P;A;TREV;2;199;;;;;;;TREVNS10;1;870;1;5450;;;;;EV10;1;2010;1;4050;;;;;",
      ),
    ]);
    expect(read?.prices.get("TREV")).toMatchObject({
      kind: "net",
      amount: 1.99,
    });
    const ev = read?.prices.get("EV10");
    expect(ev?.amount).toBe(20.1);
    expect(applyDiscounts(ev?.amount ?? 0, ev?.discounts ?? [])).toBeCloseTo(
      11.96,
      2,
    );
    expect(read?.prices.size).toBe(3);
  });

  it("reads version 5 articles with graduated prices", async () => {
    const read = await readDatanorm([
      file(
        "DATANORM.001",
        "V;050;A;20250415;EUR;;;;;;;;;;;",
        "A;N;2TOP;OMEGA UDOs 330 TopGrip Dachbahn;1,5m x 30 m;MTK;2;1;894;001;Dac;Dachbahnen;;;;;;;9120090200379;;0;;0;;;;;;;",
        "Z;N;2TOP;01;1;Staffelpr. 45 bis 899;Staffelpr. 45 bis 899;1;+;2;1;626;;1;45;899;",
        "X;something else",
      ),
    ]);
    expect(read?.version).toBe(5);
    expect(read?.articles.get("2TOP")).toMatchObject({
      unit: "MTK",
      price: { kind: "net", per: 1, amount: 8.94 },
      discountGroup: "001",
      group: "Dac",
    });
    expect(read?.articles.get("2TOP")?.ean).toBe("9120090200379");
    expect(read?.tiers.get("2TOP")).toEqual([{ minQuantity: 45, price: 6.26 }]);
    expect(read?.unreadable).toEqual(["DATANORM.001:4"]);
  });

  it("tells code page 850, 437, Windows and UTF-8 apart", () => {
    // "Kühlöl Größe" in each of them; 437 and 850 share the German letters.
    const dos = [
      0x4b, 0x81, 0x68, 0x6c, 0x94, 0x6c, 0x20, 0x47, 0x72, 0x94, 0xe1, 0x65,
    ];
    const windows = [
      0x4b, 0xfc, 0x68, 0x6c, 0xf6, 0x6c, 0x20, 0x47, 0x72, 0xf6, 0xdf, 0x65,
    ];
    const text = "Kühlöl Größe";
    expect(decodeDatanorm(new Uint8Array(dos))).toEqual({
      text,
      charset: "dos",
    });
    expect(decodeDatanorm(new Uint8Array(windows))).toEqual({
      text,
      charset: "windows1252",
    });
    for (const utf of [text, `\uFEFF${text}`]) {
      expect(decodeDatanorm(new TextEncoder().encode(utf))).toEqual({
        text,
        charset: "utf8",
      });
    }
    expect(decodeDatanorm(new TextEncoder().encode("Rohr")).charset).toBeNull();
    // Diameter and degree signs of Windows, Ø and ° of the DOS code pages.
    expect(
      decodeDatanorm(new Uint8Array([0xd8, 0x31, 0x35, 0x20, 0xb0])).text,
    ).toBe("Ø15 °");
    expect(decodeDatanorm(new Uint8Array([0x9d, 0x81, 0xf8])).text).toBe("Øü°");
  });

  it("reads the EAN and a changed article number", async () => {
    const read = await readDatanorm([
      file(
        "DATANORM.001",
        HEADER_4,
        "A;N;111;00;Rohr;;1;0;M;100;;;;",
        "B;N;111;ROHR;;;;;;4012345678901;;;;;;;",
        "A;X;900;901;;",
        "B;X;12345;54321;;",
        "A;X;777;;",
      ),
    ]);
    expect(read?.articles.get("111")?.ean).toBe("4012345678901");
    expect([...(read?.renumbered ?? [])]).toEqual([
      ["901", "900"],
      ["54321", "12345"],
    ]);
    expect(read?.unreadable).toEqual(["DATANORM.001:6"]);
  });

  it("refuses other files", async () => {
    expect(
      await readDatanorm([file("a.csv", "Artikel,Preis", "1,2")]),
    ).toBeNull();
  });
});

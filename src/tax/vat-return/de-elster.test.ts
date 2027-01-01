import { describe, expect, it } from "bun:test";

import { buildElsterXml, elsterTaxNumber } from "./de-elster";

describe("file for Mein ELSTER", () => {
  // One number per state: the way its tax offices print it, the shared form.
  it.each([
    ["93815/08152", "Baden-Württemberg", "2893081508152"],
    ["181/815/08155", "Bayern", "9181081508155"],
    ["21/815/08150", "Berlin", "1121081508150"],
    ["048/815/08155", "Brandenburg", "3048081508155"],
    ["75 815 08152", "Bremen", "2475081508152"],
    ["02/815/08156", "Hamburg", "2202081508156"],
    ["013 815 08153", "Hessen", "2613081508153"],
    ["079/815/08151", "Mecklenburg-Vorpommern", "4079081508151"],
    ["24/815/08151", "Niedersachsen", "2324081508151"],
    ["133/8150/8159", "Nordrhein-Westfalen", "5133081508159"],
    ["22/815/08154", "Rheinland-Pfalz", "2722081508154"],
    ["010/815/08182", "Saarland", "1010081508182"],
    ["201/123/12340", "Sachsen", "3201012312340"],
    ["101/815/08154", "Sachsen-Anhalt", "3101081508154"],
    ["29/815/08158", "Schleswig-Holstein", "2129081508158"],
    ["151/815/08156", "DE-TH", "4151081508156"],
  ])("reads %s from %s", (printed, state, shared) => {
    expect(elsterTaxNumber(printed, state)).toBe(shared);
    expect(elsterTaxNumber(shared, null)).toBe(shared);
  });

  it("refuses a number that does not fit its state", () => {
    expect(elsterTaxNumber("21/815/08150", "Bayern")).toBeNull();
    expect(elsterTaxNumber("21/815/08150", null)).toBeNull();
    expect(elsterTaxNumber("12345", "Berlin")).toBeNull();
  });

  it("writes only what the schema takes, the total also at zero", () => {
    const xml = buildElsterXml(
      {
        sender: {
          name: 'Müller & "Søn" Łódź GmbH',
          street: "Eine sehr lange Straße in München 123",
          postalCode: "80331",
          city: null,
          phone: null,
          email: null,
        },
        taxNumber: "9181081508155",
        year: 2026,
        period: "41",
        fields: {
          86: { value: 0, cents: false },
          83: { value: 0, cents: true },
          81: { value: -1000, cents: false },
        },
      },
      new Date("2026-04-10T10:00:00Z"),
    );
    expect(xml).toMatch(/^[\n -~]*$/u);
    expect(xml).toContain("<Name>M&#252;ller &#38; \"S&#248;n\" L&#243;dz GmbH</Name>");
    expect(xml).toContain("<Strasse>Eine sehr lange Stra&#223;e in M&#252;nc</Strasse>");
    expect(xml).not.toContain("<Ort>");
    expect(xml).not.toContain("<Kz86>");
    expect(xml.indexOf("<Kz81>-1000</Kz81>")).toBeLessThan(
      xml.indexOf("<Kz83>0.00</Kz83>"),
    );
  });
});

/**
 * What a typed IBAN, VAT id, postcode, phone number or e-mail address has to
 * look like. One check per kind, shared by every form: the field name says the
 * kind. "error" is impossible everywhere, "hint" may be right somewhere and
 * never keeps anybody from saving.
 */

import { isValidIban, normalizeIban } from "../../../../core/utils/iban";

export type InputKind = "iban" | "vatId" | "postcode" | "phone" | "email";

export interface InputProblem {
  level: "error" | "hint";
  key:
    | "ibanWrong"
    | "emailWrong"
    | "phoneNoNumber"
    | "phoneOdd"
    | "postcodeOdd"
    | "vatWrong"
    | "vatOdd"
    | "vatNoPrefix";
  example: string;
  /** ISO code of the country the example is from. */
  country?: string;
}

const NAMES: readonly (readonly [InputKind, RegExp])[] = [
  ["iban", /iban$/i],
  ["vatId", /vat(number|id)$/i],
  ["postcode", /(postalcode|postcode|zipcode)$/i],
  ["phone", /phone$/i],
  ["email", /email(to)?$/i],
];

/** The kind a field name stands for, and the field that holds its country. */
export function inputKindOf(
  fieldName: string,
): { kind: InputKind; countryField: string } | undefined {
  const path = fieldName.split(".");
  const name = path.pop() ?? "";
  for (const [kind, pattern] of NAMES) {
    const match = pattern.exec(name);
    if (match) {
      // "invoicePostalCode" belongs to "invoiceCountry".
      const owner = name.slice(0, match.index);
      const country = owner ? `${owner}Country` : "country";
      return { kind, countryField: [...path, country].join(".") };
    }
  }
  return undefined;
}

/** Postcode shape and example; a country that is not listed is not checked. */
const POSTCODES: Readonly<Record<string, readonly [RegExp, string]>> = {
  AT: [/^\d{4}$/, "1010"],
  AU: [/^\d{4}$/, "2000"],
  BE: [/^\d{4}$/, "1000"],
  BG: [/^\d{4}$/, "1000"],
  BR: [/^\d{5}-?\d{3}$/, "01310-100"],
  CA: [/^[A-Z]\d[A-Z] ?\d[A-Z]\d$/, "K1A 0B1"],
  CH: [/^\d{4}$/, "8001"],
  CZ: [/^\d{3} ?\d{2}$/, "110 00"],
  DE: [/^\d{5}$/, "10115"],
  DK: [/^\d{4}$/, "2100"],
  ES: [/^\d{5}$/, "28001"],
  FI: [/^\d{5}$/, "00100"],
  FR: [/^\d{5}$/, "75001"],
  GB: [/^[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}$/, "SW1A 1AA"],
  HU: [/^\d{4}$/, "1051"],
  ID: [/^\d{5}$/, "10110"],
  IN: [/^\d{3} ?\d{3}$/, "110001"],
  IT: [/^\d{5}$/, "00118"],
  LU: [/^(L-)?\d{4}$/, "1009"],
  NL: [/^\d{4} ?[A-Z]{2}$/, "1012 AB"],
  NO: [/^\d{4}$/, "0150"],
  PL: [/^\d{2}-\d{3}$/, "00-950"],
  PT: [/^\d{4}-\d{3}$/, "1000-001"],
  RO: [/^\d{6}$/, "010011"],
  SE: [/^\d{3} ?\d{2}$/, "111 20"],
  SI: [/^(SI-)?\d{4}$/, "1000"],
  SK: [/^\d{3} ?\d{2}$/, "811 01"],
  US: [/^\d{5}(-\d{4})?$/, "10001"],
};

/** EU VAT id shapes (VIES), Greece writes EL. */
const VAT_IDS: Readonly<Record<string, readonly [RegExp, string]>> = {
  AT: [/^ATU\d{8}$/, "ATU12345678"],
  BE: [/^BE[01]\d{9}$/, "BE0123456789"],
  BG: [/^BG\d{9,10}$/, "BG123456789"],
  CY: [/^CY\d{8}[A-Z]$/, "CY12345678X"],
  CZ: [/^CZ\d{8,10}$/, "CZ12345678"],
  DE: [/^DE\d{9}$/, "DE123456789"],
  DK: [/^DK\d{8}$/, "DK12345678"],
  EE: [/^EE\d{9}$/, "EE123456789"],
  EL: [/^EL\d{9}$/, "EL123456789"],
  ES: [/^ES[A-Z\d]\d{7}[A-Z\d]$/, "ESX1234567X"],
  FI: [/^FI\d{8}$/, "FI12345678"],
  FR: [/^FR[A-Z\d]{2}\d{9}$/, "FR12345678901"],
  HR: [/^HR\d{11}$/, "HR12345678901"],
  HU: [/^HU\d{8}$/, "HU12345678"],
  IE: [/^IE[A-Z\d+*]{8,9}$/, "IE1234567FA"],
  IT: [/^IT\d{11}$/, "IT12345678901"],
  LT: [/^LT(\d{9}|\d{12})$/, "LT123456789"],
  LU: [/^LU\d{8}$/, "LU12345678"],
  LV: [/^LV\d{11}$/, "LV12345678901"],
  MT: [/^MT\d{8}$/, "MT12345678"],
  NL: [/^NL[A-Z\d+*]{10}\d{2}$/, "NL123456789B01"],
  PL: [/^PL\d{10}$/, "PL1234567890"],
  PT: [/^PT\d{9}$/, "PT123456789"],
  RO: [/^RO\d{2,10}$/, "RO1234567890"],
  SE: [/^SE\d{12}$/, "SE123456789001"],
  SI: [/^SI\d{8}$/, "SI12345678"],
  SK: [/^SK\d{10}$/, "SK1234567890"],
};

const PHONE_EXAMPLES: Readonly<Record<string, string>> = {
  AT: "+43 1 2345678",
  CH: "+41 44 123 45 67",
  DE: "+49 30 1234567",
  ES: "+34 912 345 678",
  FR: "+33 1 23 45 67 89",
  GB: "+44 20 7946 0958",
  IN: "+91 98765 43210",
  IT: "+39 06 1234 5678",
  PL: "+48 22 123 45 67",
  PT: "+351 21 123 4567",
  SK: "+421 2 1234 5678",
  US: "+1 212 555 0100",
};

export function checkInput(
  kind: InputKind,
  value: string,
  country: string | undefined,
): InputProblem | undefined {
  const text = value.trim();
  if (!text) {
    return undefined;
  }
  const home = country && /^[A-Z]{2}$/.test(country) ? country : undefined;
  switch (kind) {
    case "iban":
      return isValidIban(text)
        ? undefined
        : {
            level: "error",
            key: "ibanWrong",
            example: normalizeIban(text).startsWith("AT")
              ? "AT61 1904 3002 3457 3201"
              : "DE89 3704 0044 0532 0130 00",
          };
    case "email":
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)
        ? undefined
        : { level: "error", key: "emailWrong", example: "name@example.com" };
    case "phone": {
      const example = PHONE_EXAMPLES[home ?? ""] ?? "+49 30 1234567";
      const digits = text.replaceAll(/\D/g, "").length;
      if (digits === 0) {
        return { level: "error", key: "phoneNoNumber", example };
      }
      return digits >= 3 && digits <= 17 && /^\+?[\d\s()./-]+$/.test(text)
        ? undefined
        : { level: "hint", key: "phoneOdd", example };
    }
    case "postcode": {
      const rule = home ? POSTCODES[home] : undefined;
      return !rule || rule[0].test(text.toUpperCase())
        ? undefined
        : {
            level: "hint",
            key: "postcodeOdd",
            example: rule[1],
            country: home,
          };
    }
    case "vatId": {
      const id = text.replaceAll(/[\s.-]/g, "").toUpperCase();
      const prefix = id.slice(0, 2);
      const rule = Object.hasOwn(VAT_IDS, prefix) ? VAT_IDS[prefix] : undefined;
      const owner = prefix === "EL" ? "GR" : prefix;
      if (rule) {
        if (rule[0].test(id)) {
          return undefined;
        }
        return {
          level: /^[A-Z]{2}[\dA-Z+*]{2,13}$/.test(id) ? "hint" : "error",
          key: /^[A-Z]{2}[\dA-Z+*]{2,13}$/.test(id) ? "vatOdd" : "vatWrong",
          example: rule[1],
          country: owner,
        };
      }
      // Outside the EU a tax number may look like anything.
      const local = home ? VAT_IDS[home === "GR" ? "EL" : home] : undefined;
      return local && !/^[A-Z]{2}/.test(id)
        ? { level: "hint", key: "vatNoPrefix", example: local[1] }
        : undefined;
    }
  }
  return undefined;
}

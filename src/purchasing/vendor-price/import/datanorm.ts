/**
 * Reads the files a German wholesaler sends: DATANORM 4 and 5, fields
 * separated by semicolons. Articles (A, B), texts (T), graduated prices (Z),
 * price changes (P, DATPREIS), discount groups (R, .RAB) and product groups
 * (S, .WRG). Every price comes out for one unit.
 */

/** Code page 850 from 0x80 on, the character set of the format. */
const CP850 =
  "ÇüéâäàåçêëèïîìÄÅÉæÆôöòûùÿÖÜø£Ø×ƒáíóúñÑªº¿®¬½¼¡«»░▒▓│┤ÁÂÀ©╣║╗╝¢¥┐└┴┬├─┼ãÃ╚╔╩╦╠═╬¤ðÐÊËÈıÍÎÏ┘┌█▄¦Ì▀ÓßÔÒõÕµþÞÚÛÙýÝ¯´­±‗¾¶§÷¸°¨·¹³²■ ";

export type DatanormCharset = "utf8" | "windows1252" | "dos";

/** German letters and common signs: the bytes that give a character set away. */
const DOS_BYTES = new Set([
  0x81, 0x82, 0x84, 0x85, 0x87, 0x88, 0x89, 0x8a, 0x8e, 0x90, 0x94, 0x99, 0x9a,
  0x9d, 0xe1, 0xe6, 0xfd,
]);
const WINDOWS_BYTES = new Set([
  0x80, 0xa7, 0xb0, 0xb2, 0xb3, 0xb5, 0xc4, 0xd6, 0xd7, 0xd8, 0xdc, 0xdf, 0xe0,
  0xe4, 0xe7, 0xe8, 0xe9, 0xf6, 0xfc,
]);

/** Null as the character set: plain ASCII, which all of them read alike. */
export function decodeDatanorm(bytes: Uint8Array): {
  text: string;
  charset: DatanormCharset | null;
} {
  try {
    // Some programs write version 5 as UTF-8.
    const text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
    return {
      text,
      charset: bytes.some((byte) => byte >= 0x80) ? "utf8" : null,
    };
  } catch {
    let dos = 0;
    let windows = 0;
    for (const byte of bytes) {
      if (byte >= 0x80) {
        dos += DOS_BYTES.has(byte) ? 1 : 0;
        windows += WINDOWS_BYTES.has(byte) ? 1 : 0;
      }
    }
    // The format prescribes the DOS code page, so it wins a tie.
    if (windows > dos) {
      return {
        text: new TextDecoder("windows-1252").decode(bytes),
        charset: "windows1252",
      };
    }
    const text = Buffer.from(bytes)
      .toString("latin1")
      .replace(
        /[\u0080-\u00FF]/g,
        (char) => CP850[char.charCodeAt(0) - 128] ?? "?",
      );
    return { text, charset: "dos" };
  }
}

/** Price indicator of a record: 1 is the list price, 2 what the buyer pays. */
export type PriceKind = "list" | "net";

export interface Discount {
  /** Percent off, a factor, or a percentage on top. */
  kind: "percent" | "factor" | "surcharge";
  value: number;
}

export interface DatanormPrice {
  kind: PriceKind;
  /** As written in the file, in whole currency units; null when empty. */
  amount: number | null;
  /** How many units the amount is for; null where the record does not say. */
  per: number | null;
  discounts: Discount[];
}

export interface DatanormArticle {
  number: string;
  name: string;
  unit: string;
  price: DatanormPrice;
  discountGroup: string;
  group: string;
  subGroup: string;
  textKey: string;
  /** Empty where the files name none. */
  ean: string;
}

export interface DatanormTier {
  minQuantity: number;
  /** Net price for one unit. */
  price: number;
}

export interface Datanorm {
  version: 4 | 5;
  /** ISO code from the header, when a file has one. */
  currency: string | null;
  articles: Map<string, DatanormArticle>;
  /** DATPREIS lines, newer than the price on the article. */
  prices: Map<string, DatanormPrice>;
  tiers: Map<string, DatanormTier[]>;
  deleted: Set<string>;
  discountGroups: Map<string, Discount>;
  /** Names by "group" and "group|subGroup". */
  groups: Map<string, string>;
  texts: Map<string, string>;
  /** Old article number by the new one. */
  renumbered: Map<string, string>;
  /** Character sets of the files that hold more than plain ASCII. */
  charsets: Set<DatanormCharset>;
  /** "file:line" of records that could not be read. */
  unreadable: string[];
}

export interface DatanormFile {
  name: string;
  bytes: Uint8Array;
}

/** Price unit codes of version 4. */
const PRICE_UNITS: Readonly<Record<string, number>> = {
  "0": 1,
  "1": 10,
  "2": 100,
  "3": 1000,
};

const cents = (value: string | undefined): number | null => {
  const text = value?.trim() ?? "";
  return /^\d+$/.test(text) && Number(text) > 0 ? Number(text) / 100 : null;
};

const priceKind = (value: string | undefined): PriceKind | null =>
  value === "1" ? "list" : value === "2" ? "net" : null;

/** 1 percent (two decimals), 2 factor (three), 3 surcharge (two). */
function discount(
  code: string | undefined,
  value: string | undefined,
): Discount | null {
  const number = Number(value?.trim() || Number.NaN);
  if (!Number.isFinite(number) || number <= 0) {
    return null;
  }
  if (code === "1") {
    return number <= 10_000 ? { kind: "percent", value: number / 100 } : null;
  }
  if (code === "2") {
    return { kind: "factor", value: number / 1000 };
  }
  return code === "3" ? { kind: "surcharge", value: number / 100 } : null;
}

export function applyDiscounts(
  amount: number,
  discounts: readonly Discount[],
): number {
  return discounts.reduce(
    (price, { kind, value }) =>
      kind === "factor"
        ? price * value
        : price * (1 + (kind === "surcharge" ? value : -value) / 100),
    amount,
  );
}

const joined = (...parts: (string | undefined)[]): string =>
  parts
    .map((part) => part?.trim() ?? "")
    .filter(Boolean)
    .join(" ");

/** The header: fixed columns in version 4, fields in version 5. */
function header(
  line: string,
): { version: 4 | 5; currency: string | null } | null {
  if (line.startsWith("V;")) {
    const fields = line.split(";");
    const currency = fields[4]?.trim() ?? "";
    return fields[1]?.startsWith("05")
      ? { version: 5, currency: /^[A-Z]{3}$/.test(currency) ? currency : null }
      : null;
  }
  const match = /04\s*([A-Z]{3})?\s*$/.exec(line);
  return match ? { version: 4, currency: match[1] ?? null } : null;
}

/** A GTIN of 8, 12, 13 or 14 digits; anything else in the field is ignored. */
const ean = (value: string | undefined): string => {
  const text = value?.trim() ?? "";
  return /^(\d{8}|\d{12,14})$/.test(text) && Number(text) > 0 ? text : "";
};

function articleRecord(
  fields: string[],
  version: 4 | 5,
): DatanormArticle | null {
  const number = fields[2]?.trim() ?? "";
  if (!number) {
    return null;
  }
  if (version === 4) {
    const kind = priceKind(fields[6]);
    const per = PRICE_UNITS[fields[7]?.trim() || "0"];
    return kind && per
      ? {
          number,
          name: joined(fields[4], fields[5]),
          unit: fields[8]?.trim() ?? "",
          price: { kind, per, amount: cents(fields[9]), discounts: [] },
          discountGroup: fields[10]?.trim() ?? "",
          group: fields[11]?.trim() ?? "",
          subGroup: "",
          textKey: fields[12]?.trim() ?? "",
          ean: "",
        }
      : null;
  }
  const kind = priceKind(fields[6]);
  const per = Number(fields[7]?.trim() || "1");
  return kind && Number.isInteger(per) && per > 0
    ? {
        number,
        name: joined(fields[3], fields[4]),
        unit: fields[5]?.trim() ?? "",
        price: { kind, per, amount: cents(fields[8]), discounts: [] },
        discountGroup: fields[9]?.trim() ?? "",
        group: fields[10]?.trim() ?? "",
        subGroup: fields[11]?.trim() ?? "",
        textKey: "",
        ean: ean(fields[18]),
      }
    : null;
}

/** "P;A;" then up to three articles of nine fields each. */
function priceRecord(fields: string[], into: Datanorm): boolean {
  let read = 0;
  for (let at = 2; at < fields.length; at += 9) {
    const number = fields[at]?.trim() ?? "";
    if (!number) {
      break;
    }
    const kind = priceKind(fields[at + 1]);
    const amount = cents(fields[at + 2]);
    if (!kind || amount === null) {
      return false;
    }
    into.prices.set(number, {
      kind,
      amount,
      per: null,
      discounts: [0, 2, 4].flatMap(
        (offset) =>
          discount(fields[at + 3 + offset], fields[at + 4 + offset]) ?? [],
      ),
    });
    read += 1;
  }
  return read > 0;
}

/** Graduated net price of version 5: from a quantity on. */
function tierRecord(fields: string[], into: Datanorm): boolean {
  const number = fields[2]?.trim() ?? "";
  const amount = cents(fields[11]);
  const per = Number(fields[10]?.trim() || "1");
  const minQuantity = Number(fields[14]);
  if (
    // Other Z records are surcharges this reader does not take over.
    fields[7] !== "1" ||
    priceKind(fields[9]) !== "net" ||
    !number ||
    amount === null ||
    !(per > 0) ||
    !(minQuantity > 1)
  ) {
    return false;
  }
  const tiers = into.tiers.get(number) ?? [];
  tiers.push({ minQuantity, price: amount / per });
  into.tiers.set(number, tiers);
  return true;
}

function record(line: string, result: Datanorm): boolean {
  const fields = line.split(";");
  const type = fields[0];
  if (type === "A" || type === "B") {
    const number = fields[2]?.trim() ?? "";
    if (fields[1] === "L") {
      result.deleted.add(number);
      return Boolean(number);
    }
    // A new article number: old and new number ("A;X" or "B;X").
    if (fields[1] === "X") {
      const next = fields[3]?.trim() ?? "";
      // "00" is the text marker of an article line, not a number.
      if (!number || !next || next === "00" || next === number) {
        return false;
      }
      result.renumbered.set(next, number);
      return true;
    }
    if (type === "B") {
      // The second half of a version 4 article carries the EAN.
      const article = result.articles.get(number);
      if (article && result.version === 4) {
        article.ean = ean(fields[9]);
      }
      return true;
    }
    const article = articleRecord(fields, result.version);
    if (article) {
      result.articles.set(article.number, article);
    }
    return article !== null;
  }
  if (type === "P") {
    return priceRecord(fields, result);
  }
  if (type === "Z") {
    return tierRecord(fields, result);
  }
  if (type === "R") {
    const group = fields[2]?.trim() ?? "";
    const value = discount(fields[3], fields[4]);
    if (group && value) {
      result.discountGroups.set(group, value);
    }
    return Boolean(group);
  }
  if (type === "S") {
    const group = fields[2]?.trim() ?? "";
    const groupName = fields[3]?.trim() ?? "";
    const subGroup = fields[4]?.trim() ?? "";
    const subName = fields[5]?.trim() ?? "";
    if (group && groupName) {
      result.groups.set(group, groupName);
    }
    if (group && subGroup && subName) {
      result.groups.set(`${group}|${subGroup}`, subName);
    }
    return Boolean(group);
  }
  if (type === "T") {
    const key = fields[2]?.trim() ?? "";
    const text = [fields[6], fields[9]]
      .map((part) => part?.trim() ?? "")
      .filter(Boolean)
      .join("\n");
    if (key && text) {
      const before = result.texts.get(key);
      result.texts.set(key, before ? `${before}\n${text}` : text);
    }
    return true;
  }
  // Records without anything to take over: customer, control, end and others.
  return /^[CDEGJK]$/.test(type ?? "");
}

/** A whole catalogue is read in slices, so other requests are served. */
const LINES_PER_TURN = 20_000;

/** All files of one delivery read together. Null: none of them is DATANORM. */
export async function readDatanorm(
  files: readonly DatanormFile[],
): Promise<Datanorm | null> {
  const parts = files.map(({ name, bytes }) => {
    const { text, charset } = decodeDatanorm(bytes);
    const lines = text.split(/\r?\n/);
    return { name, lines, charset, head: header(lines[0] ?? "") };
  });
  const head = parts.find((part) => part.head)?.head;
  const known = parts.some((part) =>
    part.lines.some((line) => /^[ABPRSTZ];/.test(line)),
  );
  if (!known) {
    return null;
  }
  const result: Datanorm = {
    version: head?.version ?? 4,
    currency: head?.currency ?? null,
    articles: new Map(),
    prices: new Map(),
    tiers: new Map(),
    deleted: new Set(),
    discountGroups: new Map(),
    groups: new Map(),
    texts: new Map(),
    renumbered: new Map(),
    charsets: new Set(parts.flatMap(({ charset }) => charset ?? [])),
    unreadable: [],
  };
  for (const part of parts) {
    for (const [index, line] of part.lines.entries()) {
      if (index % LINES_PER_TURN === LINES_PER_TURN - 1) {
        await new Promise((resolve) => {
          setImmediate(resolve);
        });
      }
      // The header, the DOS end of file mark and empty lines.
      if (
        (index === 0 && part.head) ||
        line.replaceAll("\u001A", "").trim() === ""
      ) {
        continue;
      }
      if (!record(line, result)) {
        result.unreadable.push(`${part.name}:${index + 1}`);
      }
    }
  }
  return result;
}

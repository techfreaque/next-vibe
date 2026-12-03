import { expect, test } from "bun:test";

import { senseTableCsv } from "./csv";

const metadataRecord = /^\uFEFF"# sense-table-metadata (.*)"\r\n/;

test("keeps canonical column IDs, raw typed values, and a deterministic metadata record", () => {
  const columns = [
    "dimension",
    "paid",
    "amount",
    "detail",
    "exact",
    "toString",
  ];
  const rows = [
    {
      key: "group:null",
      cells: {
        dimension: null,
        paid: false,
        amount: -1.25,
        detail: 'Zürich, "Nord"\nपुणे',
        exact: "-123456789012345678.00100",
      },
    },
  ];
  const metadata = {
    timezone: "UTC",
    scope: '@company, "record"\nnext',
    currency: "EUR",
  };
  const csv = senseTableCsv(columns, rows, metadata);
  const preamble = csv.match(metadataRecord)?.[1];

  expect(preamble?.replaceAll('""', '"')).toBe(
    JSON.stringify({
      currency: metadata.currency,
      scope: metadata.scope,
      timezone: metadata.timezone,
    }),
  );
  expect(csv.replace(metadataRecord, "")).toBe(
    'dimension,paid,amount,detail,exact,toString\r\n,false,-1.25,"Zürich, ""Nord""\nपुणे",-123456789012345678.00100,\r\n',
  );
});

test("neutralizes formula-like strings even behind whitespace and control characters", () => {
  const values = [
    "=SUM(A1)",
    "  +1+2",
    "\t-1+2",
    "\u00A0@SUM(A1)",
    "\u200B＝1+2",
    "\r=1+2",
    "\nvalue",
    'a,b"c',
    "x,=4",
  ];
  const csv = senseTableCsv(
    ["  =header"],
    values.map((value, index) => ({
      key: String(index),
      cells: { "  =header": value },
    })),
    {},
  );

  expect(csv.replace(metadataRecord, "")).toBe(
    '\'  =header\r\n\'=SUM(A1)\r\n\'  +1+2\r\n\'\t-1+2\r\n\'\u00A0@SUM(A1)\r\n\'\u200B＝1+2\r\n"\'\r=1+2"\r\n"\'\nvalue"\r\n"a,b""c"\r\n"x,=4"\r\n',
  );
});

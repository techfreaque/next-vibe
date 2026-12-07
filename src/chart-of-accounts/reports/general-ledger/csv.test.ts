import { expect, test } from "bun:test";

import { buildGeneralLedgerCsv } from "./csv";

test("writes opening, posting and closing rows per account", () => {
  const csv = buildGeneralLedgerCsv({
    companyName: "Demo GmbH",
    fromDate: "2026-02-01",
    toDate: "2026-03-31",
    currency: "EUR",
    headers: {
      company: "Company",
      currency: "Currency",
      code: "Account no.",
      account: "Account",
      date: "Date",
      entry: "Entry",
      source: "Source",
      partner: "Partner",
      description: "Description",
      debit: "Debit",
      credit: "Credit",
      balance: "Balance",
    },
    openingLabel: "Opening balance",
    closingLabel: "Closing balance",
    sourceLabel: (type) => (type.endsWith("AR_PAYMENT") ? "Payment" : type),
    accounts: [
      {
        code: "1200",
        name: "Bank",
        openingBalance: 1000,
        debitTotal: 119,
        creditTotal: 50.25,
        closingBalance: 1068.75,
        lines: [
          {
            date: "2026-03-02",
            entryNumber: "JE-1",
            sourceType: "enums.journalSourceType.AR_PAYMENT",
            partner: "=Atelier Nord",
            description: "Payment",
            debit: 119,
            credit: 0,
            runningBalance: 1119,
          },
        ],
      },
    ],
  });
  expect(csv?.filename).toBe(
    "general-ledger-demo-gmbh-eur-2026-02-01-to-2026-03-31.csv",
  );
  const rows = csv?.content.replace("﻿", "").trim().split("\r\n") ?? [];
  expect(rows).toHaveLength(4);
  expect(rows[1]).toBe(
    '"Demo GmbH","EUR","1200","Bank","2026-02-01","","","","Opening balance","","",1000.00',
  );
  expect(rows[2]).toBe(
    '"Demo GmbH","EUR","1200","Bank","2026-03-02","JE-1","Payment","\'=Atelier Nord","Payment",119.00,0.00,1119.00',
  );
  expect(rows[3]).toBe(
    '"Demo GmbH","EUR","1200","Bank","2026-03-31","","","","Closing balance",119.00,50.25,1068.75',
  );
});

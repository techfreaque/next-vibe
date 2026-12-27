import { describe, expect, it } from "vitest";

import { detectStatementCsv, parseStatementFile } from "../statement-file";
import { normalizedStatementRowsSchema } from "../statement-format";
import { keyStatementRows } from "../statement-identity";

describe("bank statement interchange", () => {
  it("recognises the layout of a CSV without asking", () => {
    expect(
      detectStatementCsv(
        "Buchungstag;Betrag;Verwendungszweck\n25.11.2026;-1.250,35;Rechnung 8",
      ),
    ).toEqual({ format: "c24", separator: ";", decimal: "," });
    expect(
      detectStatementCsv(
        "Type,Completed Date,Description,Amount,Fee,Currency,State\nCARD_PAYMENT,2026-11-25 11:04:22,Hosting,-18.90,1.00,EUR,COMPLETED",
      ),
    ).toEqual({ format: "revolut", separator: ",", decimal: "." });
    expect(
      detectStatementCsv("transactionId,date,amount,currency\na-1,2026-11-25,5,EUR")
        .format,
    ).toBe("normalized");
    // An unknown text column is assigned, never dropped without a word.
    const own = "Datum;Text;Betrag\n25.11.2026;Muster INV-5;297,50";
    const layout = detectStatementCsv(own);
    expect(layout).toEqual({
      format: "mapped",
      separator: ";",
      decimal: ",",
      mapping: { date: 0, description: 1, amount: 2 },
      complete: true,
    });
    expect(parseStatementFile(own, layout.format, layout, "EUR")).toMatchObject({
      success: true,
      rows: [{ amount: "297.5000", description: "Muster INV-5" }],
    });
    const keyed =
      "transactionId,date,amount,currency,description\na-1,2026-11-25,5,EUR,Rent";
    const keyedLayout = detectStatementCsv(keyed);
    expect(
      parseStatementFile(keyed, keyedLayout.format, keyedLayout),
    ).toMatchObject({
      success: true,
      rows: [{ transactionId: "a-1", description: "Rent" }],
    });
    expect(detectStatementCsv("When;Movement\n25.11.2026;5,00")).toEqual({
      format: "mapped",
      separator: ";",
      decimal: ",",
    });
  });

  it("reads C24 dates, decimal commas, and values with grouping separators", () => {
    const source =
      "Buchungstag;Wertstellung;Betrag;Verwendungszweck;Zahlungspartner\n25.11.2026;26.11.2026;-1.250,35;Rechnung 8;Lieferant";
    expect(parseStatementFile(source, "c24")).toMatchObject({
      success: true,
      rows: [
        {
          bookedDate: "2026-11-25",
          valueDate: "2026-11-26",
          amount: "-1250.3500",
          currency: "EUR",
          description: "Rechnung 8",
        },
      ],
    });
  });

  it("keeps Revolut personal fees and filters unfinished activity", () => {
    const text =
      "Type,Completed Date,Description,Amount,Fee,Currency,State\nCARD_PAYMENT,2026-11-25 11:04:22,Hosting,-18.90,1.00,EUR,COMPLETED\nTRANSFER,,Unfinished,-5,0,EUR,PENDING";
    expect(parseStatementFile(text, "revolut")).toMatchObject({
      success: true,
      rows: [
        {
          bookedDate: "2026-11-25",
          amount: "-18.9000",
          currency: "EUR",
          feeAmount: "-1.0000",
          feeCurrency: "EUR",
        },
      ],
    });
  });

  it("keeps Revolut Business booked and original amounts separate", () => {
    const raw =
      "ID,Date completed (UTC),Payment currency,Amount,Original currency,Original amount,Fee,State\nABC,2026-11-25 08:24:02,EUR,-45.8012,USD,50.1234,0.2,COMPLETED";
    const result = parseStatementFile(raw, "revolutBusiness");
    expect(result).toMatchObject({
      success: true,
      rows: [
        {
          transactionId: "ABC",
          amount: "-45.8012",
          currency: "EUR",
          nativeAmount: "-50.1234",
          nativeCurrency: "USD",
          feeAmount: "-0.2000",
        },
      ],
    });
    if (result.success) {
      expect(normalizedStatementRowsSchema.safeParse(result.rows).success).toBe(true);
    }
  });

  it("preserves CAMT amounts and rejects XML with declared external entities", () => {
    const xml =
      '<?xml version="1.0"?><Document xmlns="urn:iso:std:iso:20022:tech:xsd:camt.053.001.08"><BkToCstmrStmt><Stmt><Ntry><Amt Ccy="EUR">11.50</Amt><CdtDbtInd>DBIT</CdtDbtInd><Sts><Cd>BOOK</Cd></Sts><BookgDt><Dt>2026-11-25</Dt></BookgDt><AcctSvcrRef>bank-77</AcctSvcrRef><NtryDtls><TxDtls><AmtDtls><InstdAmt><Amt Ccy="USD">14.20</Amt></InstdAmt></AmtDtls><Chrgs><TtlChrgsAndTaxAmt Ccy="EUR">0.50</TtlChrgsAndTaxAmt></Chrgs><RmtInf><Ustrd>Hosting &amp; support</Ustrd></RmtInf></TxDtls></NtryDtls></Ntry></Stmt></BkToCstmrStmt></Document>';
    expect(parseStatementFile(xml, "camt053")).toMatchObject({
      success: true,
      rows: [
        {
          transactionId: "bank-77",
          bookedDate: "2026-11-25",
          amount: "-11.5000",
          nativeAmount: "-14.2000",
          nativeCurrency: "USD",
          feeAmount: "-0.5000",
          description: "Hosting & support",
        },
      ],
    });
    expect(
      parseStatementFile(`<!DOCTYPE Document [<!ENTITY a SYSTEM "ignored">]>${xml}`, "camt053"),
    ).toEqual({ success: false, error: "header" });
  });

  it("reads MT940 book/value date rollover and bank reference", () => {
    const source =
      ":20:STMT1\n:25:1234\n:60F:C261231EUR100,00\n:61:2612310101D25,1234NTRFNONREF//BANK-42\n:86:Stock purchase\n:62F:C270101EUR74,8766";
    expect(parseStatementFile(source, "mt940")).toMatchObject({
      success: true,
      statements: [
        {
          startDate: "2027-01-01",
          endDate: "2027-01-01",
          openingBalance: "100.0000",
          closingBalance: "74.8766",
          currency: "EUR",
        },
      ],
      rows: [
        {
          transactionId: "BANK-42",
          bookedDate: "2027-01-01",
          valueDate: "2026-12-31",
          amount: "-25.1234",
          currency: "EUR",
          description: "Stock purchase",
        },
      ],
    });
  });

  it("uses only booked CAMT balances and accepts exact signed movements", () => {
    const balance = (code: string, value: string, date: string) =>
      `<Bal><Tp><CdOrPrtry><Cd>${code}</Cd></CdOrPrtry></Tp><Amt Ccy="EUR"> ${value} </Amt><CdtDbtInd>DBIT</CdtDbtInd><Dt><Dt>${date}</Dt></Dt></Bal>`;
    const xml = `<Document><BkToCstmrStmt><Stmt>
      <FrToDt><FrDtTm>2026-11-25T00:00:00+01:00</FrDtTm><ToDtTm>2026-11-27T00:00:00+01:00</ToDtTm></FrToDt>
      ${balance("OPBD", "0.1234", "2026-11-24")}
      ${balance("CLBD", "0", "2026-11-26")}
      ${balance("CLAV", "999", "2026-11-26")}
      <Ntry><Amt Ccy="EUR">0.1234</Amt><CdtDbtInd>CRDT</CdtDbtInd><RvslInd>true</RvslInd><Sts>BOOK</Sts><BookgDt><Dt>2026-11-26</Dt></BookgDt><ValDt><Dt>2026-11-27</Dt></ValDt></Ntry>
      <Ntry><Amt Ccy="EUR">100</Amt><CdtDbtInd>CRDT</CdtDbtInd><Sts>PDNG</Sts><BookgDt><Dt>2026-11-26</Dt></BookgDt></Ntry>
      </Stmt></BkToCstmrStmt></Document>`;
    expect(parseStatementFile(xml, "camt053")).toMatchObject({
      success: true,
      statements: [
        {
          startDate: "2026-11-25",
          endDate: "2026-11-26",
          openingBalance: "-0.1234",
          closingBalance: "0.0000",
          currency: "EUR",
        },
      ],
      rows: [{ amount: "0.1234", valueDate: "2026-11-27" }],
    });
    expect(
      parseStatementFile(
        xml.replace("0.1234</Amt><CdtDbtInd>CRDT", "0.1235</Amt><CdtDbtInd>CRDT"),
        "camt053",
      ),
    ).toEqual({ success: false, error: "balanceMismatch" });
    expect(parseStatementFile(xml.replace("25T00", "25T10"), "camt053")).toEqual({
      success: false,
      error: "balanceDetails",
    });
    expect(
      parseStatementFile(
        xml.replace(
          'Ccy="EUR">0.1234</Amt><CdtDbtInd>CRDT',
          'Ccy="USD">0.1234</Amt><CdtDbtInd>CRDT',
        ),
        "camt053",
      ),
    ).toEqual({ success: false, error: "balanceDetails" });
  });

  it("carries MT940 reversals and balances across interim pages", () => {
    const source = [
      ":20:FIXTURE-STMT",
      ":60F:D261124EUR0,10",
      ":61:261125RD0,30NTRFNONREF//REVERSED-DEBIT",
      ":62M:C261125EUR0,20",
      ":60M:C261125EUR0,20",
      ":61:261126RC0,20NTRFNONREF//REVERSED-CREDIT",
      ":62F:C261126EUR0,00",
    ].join("\n");
    const result = parseStatementFile(source, "mt940");
    expect(result).toMatchObject({
      success: true,
      rows: [{ amount: "0.3000" }, { amount: "-0.2000" }],
      statements: [{ openingBalance: "-0.1000", closingBalance: "0.0000" }],
    });
    expect(
      parseStatementFile(source.replace(":60M:C261125EUR0,20", ":60M:C261125EUR0,19"), "mt940"),
    ).toEqual({ success: false, error: "balanceDetails" });
    const partial = parseStatementFile(source.replace(/\n:62F:.+$/u, ""), "mt940");
    expect(partial).toMatchObject({ success: true });
    if (partial.success) {
      expect(partial.statements).toBeUndefined();
    }
  });

  it("uses a stable source ID and refuses indistinguishable no-ID rows", () => {
    const row = {
      bookedDate: "2026-11-25",
      currency: "EUR",
      amount: "-12.0000",
      description: "Hosting",
    };
    const first = keyStatementRows([row]);
    expect(first).toEqual(keyStatementRows([{ ...row, description: "  Hosting  " }]));
    expect(keyStatementRows([row, row])).toEqual({ success: false, index: 1 });
    expect(
      keyStatementRows([
        { ...row, transactionId: "ID-1" },
        { ...row, transactionId: "ID-2" },
      ]),
    ).toMatchObject({ success: true, skipped: 0 });
  });
});

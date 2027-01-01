/**
 * Contact verification: adapter and runner tests on recorded register answers.
 *
 * Every sample keeps the documented response shape of its register, but the
 * identities are placeholders (the VIES test-service numbers 100/200/301,
 * made-up company numbers, the IBAN registry's example accounts). No test
 * makes a live call: the adapters only see the replay transport below.
 */

import { describe, expect, it } from "bun:test";
import { deflateRawSync } from "node:zlib";

import {
  VerificationCheckKind,
  VerificationNotConfiguredReason,
  VerificationProvider,
  VerificationStatus,
} from "./enum";
import { resolveVerificationSource } from "./shared/profile";
import { czAdisAdapter, parseCzAdisAnswer } from "./providers/cz-adis";
import { czAresAdapter } from "./providers/cz-ares";
import { czIsirAdapter } from "./providers/cz-isir";
import { isValidIban } from "next-vibe/core/utils/iban";

import { czechAccountToIban } from "./providers/iban";
import { createSkFsDebtorsAdapter } from "./providers/sk-fs-debtors";
import { skRpoAdapter } from "./providers/sk-rpo";
import { skRuzAdapter } from "./providers/sk-ruz";
import { namesMatch } from "./providers/text";
import type {
  HttpRequest,
  HttpResponse,
  HttpTransport,
  VerificationContext,
  VerificationSubject,
} from "./providers/types";
import { splitVatNumber, viesAdapter } from "./providers/vies";
import { runPartnerChecks } from "./shared/runner";
import { verificationDetailsSchema } from "./shared/schema";

const NOW = new Date("2026-12-11T10:00:00.000Z");

function answer(
  status: number,
  body: string | Uint8Array,
  lastModified: string | null = null,
): HttpResponse {
  return {
    status,
    body: typeof body === "string" ? new TextEncoder().encode(body) : body,
    lastModified,
    networkError: null,
  };
}

/** Replays recorded answers by URL prefix and records every request. */
function replay(routes: Array<[string, HttpResponse]>): {
  transport: HttpTransport;
  requests: HttpRequest[];
} {
  const requests: HttpRequest[] = [];
  const transport: HttpTransport = async (request) => {
    requests.push(request);
    const route = routes.find(([prefix]) => request.url.startsWith(prefix));
    return route
      ? route[1]
      : answer(599, `no recorded answer for ${request.url}`);
  };
  return { transport, requests };
}

function context(transport: HttpTransport): VerificationContext {
  return { transport, now: NOW, statementOverdueMonths: 24 };
}

function subject(
  overrides: Partial<VerificationSubject> = {},
): VerificationSubject {
  return {
    partnerName: "Example Supplies s.r.o.",
    country: "CZ",
    vatNumber: null,
    taxId: null,
    registrationNumber: null,
    iban: null,
    postalCode: null,
    requester: null,
    ...overrides,
  };
}

// ---------------------------------------------------------------------------
// Recorded answers (shapes captured from the live services on 2026-12-11)
// ---------------------------------------------------------------------------

const VIES_VALID = JSON.stringify({
  countryCode: "DE",
  vatNumber: "100",
  requestDate: "2026-12-11T16:59:12.578Z",
  valid: true,
  requestIdentifier: "",
  name: "John Doe",
  address: "123 Main St, Anytown, UK",
});

const VIES_INVALID = JSON.stringify({
  countryCode: "DE",
  vatNumber: "200",
  requestDate: "2026-12-11T16:59:12.676Z",
  valid: false,
  requestIdentifier: "",
  name: "---",
  address: "---",
});

const VIES_MS_UNAVAILABLE = JSON.stringify({
  actionSucceed: false,
  errorWrappers: [{ error: "MS_UNAVAILABLE" }],
});

const ADIS_RELIABLE = `<?xml version="1.0" encoding="utf-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"><soapenv:Header/><soapenv:Body><StatusNespolehlivyPlatceResponse xmlns="http://adis.mfcr.cz/rozhraniCRPDPH/"><status odpovedGenerovana="2026-12-11" statusCode="0" statusText="OK"/><statusPlatceDPH dic="12345678" nespolehlivyPlatce="NE" cisloFu="13"><zverejneneUcty><ucet datumZverejneni="2013-04-01"><standardniUcet predcisli="19" cislo="2000145399" kodBanky="0800"/></ucet><ucet datumZverejneni="2014-02-14"><nestandardniUcet cislo="CZ4907100000000000123457"/></ucet></zverejneneUcty></statusPlatceDPH></StatusNespolehlivyPlatceResponse></soapenv:Body></soapenv:Envelope>`;

const ADIS_UNRELIABLE = ADIS_RELIABLE.replace(
  'nespolehlivyPlatce="NE"',
  'nespolehlivyPlatce="ANO"',
);

const ADIS_NOT_FOUND = `<?xml version="1.0" encoding="utf-8"?><soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/"><soapenv:Header/><soapenv:Body><StatusNespolehlivyPlatceResponse xmlns="http://adis.mfcr.cz/rozhraniCRPDPH/"><status odpovedGenerovana="2026-12-11" statusCode="0" statusText="OK"/><statusPlatceDPH dic="87654321" nespolehlivyPlatce="NENALEZEN"/></StatusNespolehlivyPlatceResponse></soapenv:Body></soapenv:Envelope>`;

const ARES_ACTIVE = JSON.stringify({
  ico: "12345678",
  obchodniJmeno: "Example Supplies s.r.o.",
  sidlo: {
    kodStatu: "CZ",
    textovaAdresa: "Example Street 1, 11000 Praha 1",
  },
  pravniForma: "112",
  datumVzniku: "2015-03-02",
  datumAktualizace: "2026-12-05",
  seznamRegistraci: { stavZdrojeIr: "NEEXISTUJICI" },
});

const ISIR_EMPTY = `<?xml version='1.0' encoding='UTF-8'?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><ns2:getIsirWsCuzkDataResponse xmlns:ns2="http://isirws.cca.cz/types/"><stav><kodChyby>WS2</kodChyby><textChyby>Prázdný výsledek</textChyby><popisChyby>Zadaným kritériím neodpovídají žádné záznamy</popisChyby></stav></ns2:getIsirWsCuzkDataResponse></soap:Body></soap:Envelope>`;

const ISIR_OPEN = `<?xml version='1.0' encoding='UTF-8'?><soap:Envelope xmlns:soap="http://schemas.xmlsoap.org/soap/envelope/"><soap:Body><ns2:getIsirWsCuzkDataResponse xmlns:ns2="http://isirws.cca.cz/types/"><data><ic>12345678</ic><cisloSenatu>45</cisloSenatu><druhVec>INS</druhVec><bcVec>1234</bcVec><rocnik>2026</rocnik><nazevOrganizace>Example Supplies s.r.o.</nazevOrganizace><druhStavKonkursu>KONKURS</druhStavKonkursu><urlDetailRizeni>https://isir.justice.cz/example</urlDetailRizeni><datumPmZahajeniUpadku>2026-10-01</datumPmZahajeniUpadku></data><data><ic>12345678</ic><cisloSenatu>12</cisloSenatu><druhVec>INS</druhVec><bcVec>99</bcVec><rocnik>2019</rocnik><druhStavKonkursu>ODSKRTNUTA</druhStavKonkursu></data><stav><pocetVysledku>2</pocetVysledku><casSynchronizace>2026-12-11T09:00:00</casSynchronizace></stav></ns2:getIsirWsCuzkDataResponse></soap:Body></soap:Envelope>`;

const RPO_FOUND = JSON.stringify({
  results: [
    {
      id: 1000001,
      dbModificationDate: "2025-10-01",
      identifiers: [{ value: "12345679", validFrom: "2010-01-01" }],
      fullNames: [
        { value: "Old Name s.r.o.", validFrom: "2010-01-01", validTo: "2019-12-31" },
        { value: "Example Trade s.r.o.", validFrom: "2020-01-01" },
      ],
      addresses: [
        {
          formatedAddress: "Example Street 2, 81101 Bratislava",
          validFrom: "2010-01-01",
        },
      ],
      establishment: "2010-01-01",
    },
  ],
  license: "CC BY 4.0",
});

const RPO_TERMINATED = JSON.stringify({
  results: [
    {
      id: 1000002,
      fullNames: [{ value: "Example Trade s.r.o.", validFrom: "2010-01-01" }],
      establishment: "2010-01-01",
      termination: "2024-06-30",
    },
  ],
});

const RUZ_IDS = JSON.stringify({ id: [4001], existujeDalsieId: false });
const RUZ_UNIT = JSON.stringify({
  id: 4001,
  idUctovnychZavierok: [7001, 7002, 7003, 7004],
  ico: "12345679",
  nazovUJ: "Example Trade s.r.o.",
  mesto: "Bratislava",
  ulica: "Example Street 2",
  psc: "81101",
  datumZalozenia: "2010-01-01",
  datumPoslednejUpravy: "2026-06-30",
});
const RUZ_STATEMENT_2025 = JSON.stringify({
  id: 7004,
  obdobieOd: "2025-01",
  obdobieDo: "2025-12",
  datumPodania: "2026-03-31",
  typ: "Riadna",
});
const RUZ_STATEMENT_2024 = JSON.stringify({
  id: 7003,
  obdobieOd: "2024-01",
  obdobieDo: "2024-12",
  datumPodania: "2025-03-31",
  typ: "Riadna",
});
const RUZ_STATEMENT_2023 = JSON.stringify({
  id: 7002,
  obdobieOd: "2023-01",
  obdobieDo: "2023-12",
  datumPodania: "2024-03-31",
  typ: "Riadna",
});

const DEBTOR_XML = `<?xml version="1.0" encoding="UTF-8"?>
<ZoznamDanovychDlznikov>
  <DatumAktualizacieZoznamu>31102026</DatumAktualizacieZoznamu>
  <DS_DSDD>
    <ITEM>
      <NAZOV_SUBJEKTU>&quot;EXAMPLE TRADE&quot; spol. s r.o.</NAZOV_SUBJEKTU>
      <CIASTKA>2916.00</CIASTKA>
      <ULICA_CISLO>Example Street 2</ULICA_CISLO>
      <PSC>81101</PSC>
      <OBEC>Bratislava</OBEC>
    </ITEM>
    <ITEM>
      <NAZOV_SUBJEKTU>Another Example a.s.</NAZOV_SUBJEKTU>
      <CIASTKA>300.00</CIASTKA>
      <PSC>04001</PSC>
    </ITEM>
  </DS_DSDD>
</ZoznamDanovychDlznikov>`;

/** Single-entry deflated ZIP, the format of the open-data download. */
function zipOf(name: string, content: string): Uint8Array {
  const data = new TextEncoder().encode(content);
  const compressed = new Uint8Array(deflateRawSync(data));
  const nameBytes = new TextEncoder().encode(name);
  const local = new Uint8Array(30 + nameBytes.length);
  const localView = new DataView(local.buffer);
  localView.setUint32(0, 0x04034b50, true);
  localView.setUint16(8, 8, true);
  localView.setUint32(18, compressed.length, true);
  localView.setUint32(22, data.length, true);
  localView.setUint16(26, nameBytes.length, true);
  local.set(nameBytes, 30);
  const central = new Uint8Array(46 + nameBytes.length);
  const centralView = new DataView(central.buffer);
  centralView.setUint32(0, 0x02014b50, true);
  centralView.setUint16(10, 8, true);
  centralView.setUint32(20, compressed.length, true);
  centralView.setUint32(24, data.length, true);
  centralView.setUint16(28, nameBytes.length, true);
  centralView.setUint32(42, 0, true);
  central.set(nameBytes, 46);
  const end = new Uint8Array(22);
  const endView = new DataView(end.buffer);
  endView.setUint32(0, 0x06054b50, true);
  endView.setUint16(8, 1, true);
  endView.setUint16(10, 1, true);
  endView.setUint32(12, central.length, true);
  endView.setUint32(16, local.length + compressed.length, true);
  const archive = new Uint8Array(
    local.length + compressed.length + central.length + end.length,
  );
  archive.set(local, 0);
  archive.set(compressed, local.length);
  archive.set(central, local.length + compressed.length);
  archive.set(end, local.length + compressed.length + central.length);
  return archive;
}

// ---------------------------------------------------------------------------

describe("identifiers and IBANs", () => {
  it("builds Czech IBANs from domestic accounts", () => {
    expect(czechAccountToIban("19", "2000145399", "0800")).toBe(
      "CZ6508000000192000145399",
    );
    expect(isValidIban("CZ6508000000192000145399")).toBe(true);
    expect(isValidIban("CZ6508000000192000145398")).toBe(false);
    expect(czechAccountToIban(null, "12x", "0800")).toBeNull();
  });

  it("splits VAT numbers for VIES, Greece as EL", () => {
    expect(splitVatNumber("de 100", null)).toEqual({
      countryCode: "DE",
      number: "100",
    });
    expect(splitVatNumber("123456789", "GR")).toEqual({
      countryCode: "EL",
      number: "123456789",
    });
    expect(splitVatNumber(null, "DE")).toBeNull();
  });

  it("compares names without legal forms", () => {
    expect(namesMatch("EXAMPLE TRADE spol. s r.o.", "Example Trade s.r.o.")).toBe(
      true,
    );
    expect(namesMatch("Other Business a.s.", "Example Trade s.r.o.")).toBe(
      false,
    );
  });
});

describe("EU VIES adapter", () => {
  it("maps valid, invalid and member-state outages", async () => {
    const valid = await viesAdapter.run(
      subject({ vatNumber: "DE100", country: "DE" }),
      context(replay([["https://ec.europa.eu/", answer(200, VIES_VALID)]]).transport),
      VerificationCheckKind.VIES,
    );
    expect(valid.status).toBe(VerificationStatus.VERIFIED);
    expect(valid.subject).toBe("DE100");
    expect(valid.sourceDate).toBe("2026-12-11");
    expect(valid.details.registryName).toBe("John Doe");

    const invalid = await viesAdapter.run(
      subject({ vatNumber: "DE200", country: "DE" }),
      context(replay([["https://ec.europa.eu/", answer(200, VIES_INVALID)]]).transport),
      VerificationCheckKind.VIES,
    );
    expect(invalid.status).toBe(VerificationStatus.NOT_REGISTERED);
    expect(invalid.details.registryName).toBeNull();

    const down = await viesAdapter.run(
      subject({ vatNumber: "DE301", country: "DE" }),
      context(
        replay([["https://ec.europa.eu/", answer(200, VIES_MS_UNAVAILABLE)]])
          .transport,
      ),
      VerificationCheckKind.VIES,
    );
    expect(down.status).toBe(VerificationStatus.UNAVAILABLE);
    expect(down.details.errorCode).toBe("MS_UNAVAILABLE");
    expect(down.unexpectedResponse).toBe(false);
  });

  it("sends the own VAT id as requester for a consultation number", async () => {
    const { transport, requests } = replay([
      ["https://ec.europa.eu/", answer(200, VIES_VALID)],
    ]);
    await viesAdapter.run(
      subject({
        vatNumber: "DE100",
        requester: { countryCode: "SK", vatNumber: "1234567890" },
      }),
      context(transport),
      VerificationCheckKind.VIES,
    );
    expect(requests[0]?.body).toContain('"requesterMemberStateCode":"SK"');
    expect(requests[0]?.body).toContain('"vatNumber":"100"');
  });

  it("needs a VAT number", async () => {
    const outcome = await viesAdapter.run(
      subject({ country: null }),
      context(replay([]).transport),
      VerificationCheckKind.VIES,
    );
    expect(outcome.status).toBe(VerificationStatus.MISSING_IDENTIFIER);
  });
});

describe("CZ VAT payer register (ADIS)", () => {
  it("parses published accounts into IBANs", () => {
    const parsed = parseCzAdisAnswer(ADIS_RELIABLE);
    expect(parsed?.reliability).toBe("NE");
    expect(parsed?.publishedIbans).toEqual([
      "CZ4907100000000000123457",
      "CZ6508000000192000145399",
    ]);
  });

  it("verifies a published bank account and flags an unpublished one", async () => {
    const routes: Array<[string, HttpResponse]> = [
      ["https://adisrws.mfcr.cz/", answer(200, ADIS_RELIABLE)],
    ];
    const published = await czAdisAdapter.run(
      subject({
        vatNumber: "CZ12345678",
        iban: "CZ65 0800 0000 1920 0014 5399",
      }),
      context(replay(routes).transport),
      VerificationCheckKind.BANK_ACCOUNT,
    );
    expect(published.status).toBe(VerificationStatus.VERIFIED);
    expect(published.details.partnerIban).toBe("CZ6508000000192000145399");

    const unpublished = await czAdisAdapter.run(
      subject({ vatNumber: "CZ12345678", iban: "DE89370400440532013000" }),
      context(replay(routes).transport),
      VerificationCheckKind.BANK_ACCOUNT,
    );
    expect(unpublished.status).toBe(VerificationStatus.WARNING);
    expect(unpublished.details.warnings).toEqual(["unpublishedIban"]);

    const noIban = await czAdisAdapter.run(
      subject({ vatNumber: "CZ12345678" }),
      context(replay(routes).transport),
      VerificationCheckKind.BANK_ACCOUNT,
    );
    expect(noIban.status).toBe(VerificationStatus.MISSING_IDENTIFIER);
    expect(noIban.details.publishedIbans).toHaveLength(2);
  });

  it("flags an unreliable payer and reports a non-payer", async () => {
    const unreliable = await czAdisAdapter.run(
      subject({ vatNumber: "CZ12345678" }),
      context(
        replay([["https://adisrws.mfcr.cz/", answer(200, ADIS_UNRELIABLE)]])
          .transport,
      ),
      VerificationCheckKind.VAT_REGISTRATION,
    );
    expect(unreliable.status).toBe(VerificationStatus.WARNING);
    expect(unreliable.details.unreliablePayer).toBe(true);

    const missing = await czAdisAdapter.run(
      subject({ vatNumber: "CZ87654321" }),
      context(
        replay([["https://adisrws.mfcr.cz/", answer(200, ADIS_NOT_FOUND)]])
          .transport,
      ),
      VerificationCheckKind.VAT_REGISTRATION,
    );
    expect(missing.status).toBe(VerificationStatus.NOT_REGISTERED);
  });

  it("treats a server error as unavailable, a broken answer as unexpected", async () => {
    const down = await czAdisAdapter.run(
      subject({ vatNumber: "CZ12345678" }),
      context(replay([["https://adisrws.mfcr.cz/", answer(503, "")]]).transport),
      VerificationCheckKind.VAT_REGISTRATION,
    );
    expect(down.status).toBe(VerificationStatus.UNAVAILABLE);
    expect(down.details.errorCode).toBe("HTTP_503");
    expect(down.unexpectedResponse).toBeUndefined();

    const broken = await czAdisAdapter.run(
      subject({ vatNumber: "CZ12345678" }),
      context(
        replay([["https://adisrws.mfcr.cz/", answer(200, "<soap:Envelope/>")]]).transport,
      ),
      VerificationCheckKind.VAT_REGISTRATION,
    );
    expect(broken.status).toBe(VerificationStatus.UNAVAILABLE);
    expect(broken.unexpectedResponse).toBe(true);
  });

  it("treats a maintenance page with status 200 as downtime, not a contract break", async () => {
    const outcome = await skRuzAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      context(
        replay([
          [
            "https://www.registeruz.sk/",
            answer(
              200,
              "<!DOCTYPE html>\n<html><head><title>Stránka je momentálne nedostupná</title></head></html>",
            ),
          ],
        ]).transport,
      ),
      VerificationCheckKind.FINANCIAL_STATEMENTS,
    );
    expect(outcome.status).toBe(VerificationStatus.UNAVAILABLE);
    expect(outcome.details.errorCode).toBe("MAINTENANCE_PAGE_200");
    expect(outcome.unexpectedResponse).toBeUndefined();
  });
});

describe("CZ business and insolvency registers", () => {
  it("reads ARES and treats 404 as not registered", async () => {
    const found = await czAresAdapter.run(
      subject({ registrationNumber: "12345678" }),
      context(replay([["https://ares.gov.cz/", answer(200, ARES_ACTIVE)]]).transport),
      VerificationCheckKind.LEGAL_ENTITY,
    );
    expect(found.status).toBe(VerificationStatus.VERIFIED);
    expect(found.details.registryName).toBe("Example Supplies s.r.o.");
    expect(found.details.registeredSince).toBe("2015-03-02");

    const missing = await czAresAdapter.run(
      subject({ registrationNumber: "1" }),
      context(replay([["https://ares.gov.cz/", answer(404, "{}")]]).transport),
      VerificationCheckKind.LEGAL_ENTITY,
    );
    expect(missing.status).toBe(VerificationStatus.NOT_REGISTERED);
    expect(missing.subject).toBe("00000001");
  });

  it("reads ISIR: no proceedings, and an open one next to a struck-off one", async () => {
    const clean = await czIsirAdapter.run(
      subject({ registrationNumber: "12345678" }),
      context(replay([["https://isir.justice.cz", answer(200, ISIR_EMPTY)]]).transport),
      VerificationCheckKind.INSOLVENCY,
    );
    expect(clean.status).toBe(VerificationStatus.VERIFIED);
    expect(clean.details.activeProceedings).toBe(0);

    const open = await czIsirAdapter.run(
      subject({ registrationNumber: "12345678" }),
      context(replay([["https://isir.justice.cz", answer(200, ISIR_OPEN)]]).transport),
      VerificationCheckKind.INSOLVENCY,
    );
    expect(open.status).toBe(VerificationStatus.WARNING);
    expect(open.details.activeProceedings).toBe(1);
    expect(open.details.proceedings?.[0]?.reference).toBe("45 INS 1234/2026");
    expect(open.details.warnings).toEqual(["activeInsolvency"]);
  });
});

describe("SK registers", () => {
  it("reads the current name from RPO and flags dissolution", async () => {
    const found = await skRpoAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      context(replay([["https://api.statistics.sk/", answer(200, RPO_FOUND)]]).transport),
      VerificationCheckKind.LEGAL_ENTITY,
    );
    expect(found.status).toBe(VerificationStatus.VERIFIED);
    expect(found.details.registryName).toBe("Example Trade s.r.o.");
    expect(found.details.attribution).toContain("CC BY 4.0");

    const gone = await skRpoAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      context(
        replay([["https://api.statistics.sk/", answer(200, RPO_TERMINATED)]])
          .transport,
      ),
      VerificationCheckKind.LEGAL_ENTITY,
    );
    expect(gone.status).toBe(VerificationStatus.WARNING);
    expect(gone.details.terminatedOn).toBe("2024-06-30");

    const none = await skRpoAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      context(
        replay([["https://api.statistics.sk/", answer(200, '{"results":[]}')]])
          .transport,
      ),
      VerificationCheckKind.LEGAL_ENTITY,
    );
    expect(none.status).toBe(VerificationStatus.NOT_REGISTERED);
  });

  it("finds the newest statement in RÚZ and flags missing filings", async () => {
    const base = "https://www.registeruz.sk/cruz-public/api/";
    const routes: Array<[string, HttpResponse]> = [
      [`${base}uctovne-jednotky`, answer(200, RUZ_IDS)],
      [`${base}uctovna-jednotka?id=4001`, answer(200, RUZ_UNIT)],
      [`${base}uctovna-zavierka?id=7004`, answer(200, RUZ_STATEMENT_2025)],
      [`${base}uctovna-zavierka?id=7003`, answer(200, RUZ_STATEMENT_2024)],
      [`${base}uctovna-zavierka?id=7002`, answer(200, RUZ_STATEMENT_2023)],
    ];
    const { transport, requests } = replay(routes);
    const current = await skRuzAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      context(transport),
      VerificationCheckKind.FINANCIAL_STATEMENTS,
    );
    expect(current.status).toBe(VerificationStatus.VERIFIED);
    expect(current.details.lastStatementPeriodEnd).toBe("2025-12-31");
    expect(current.details.lastStatementFiledOn).toBe("2026-03-31");
    expect(current.details.statementCount).toBe(4);
    // Only the three newest statements are fetched.
    expect(requests.some((request) => request.url.endsWith("id=7001"))).toBe(
      false,
    );

    const late = await skRuzAdapter.run(
      subject({ registrationNumber: "12345679", country: "SK" }),
      {
        transport: replay(routes).transport,
        now: new Date("2028-06-01T00:00:00.000Z"),
        statementOverdueMonths: 24,
      },
      VerificationCheckKind.FINANCIAL_STATEMENTS,
    );
    expect(late.status).toBe(VerificationStatus.WARNING);
    expect(late.details.warnings).toEqual(["noRecentStatement"]);
  });

  it("identifies which RÚZ operation returned an unusable success response", async () => {
    const base = "https://www.registeruz.sk/cruz-public/api/";
    const routes: Array<[string, HttpResponse]> = [
      [`${base}uctovne-jednotky`, answer(200, RUZ_IDS)],
      [`${base}uctovna-jednotka?id=4001`, answer(200, RUZ_UNIT)],
      [`${base}uctovna-zavierka?id=7004`, answer(200, RUZ_STATEMENT_2025)],
    ];
    for (const [index, [route]] of routes.entries()) {
      const { transport } = replay([...routes.slice(0, index), [route, answer(200, "{}")]]);
      const result = await skRuzAdapter.run(
        subject({ registrationNumber: "12345679", country: "SK" }),
        context(transport),
        VerificationCheckKind.FINANCIAL_STATEMENTS,
      );
      expect(result).toMatchObject({
        status: VerificationStatus.UNAVAILABLE,
        details: { errorCode: "UNEXPECTED_RESPONSE_200" },
        unexpectedResponse: true,
        unexpectedResponseOperation: new URL(route).pathname.split("/").at(-1),
      });
    }
  });

  function ruzFigureFiling(reportIds: number[]): string {
    return JSON.stringify({
      id: 7003,
      idUJ: 4001,
      typ: "Riadna",
      obdobieOd: "2025-01",
      obdobieDo: "2025-12",
      datumPodania: "2026-03-31",
      idUctovnychVykazov: reportIds,
    });
  }

  function ruzFigureReport() {
    const assets = Array.from({ length: 312 }, () => "");
    const liabilities = Array.from({ length: 134 }, () => "");
    const income = Array.from({ length: 122 }, () => "");
    assets.splice(0, 4, "1200", "300", "900", "800");
    liabilities.splice(0, 4, "900", "800", "410", "390");
    income.splice(0, 2, "620", "590");
    income.splice(120, 2, "-12", "0");
    return {
      id: 8012,
      idUctovnejZavierky: 7003,
      idSablony: 699,
      pristupnostDat: "Verejné",
      obsah: {
        titulnaStrana: {
          ico: "12345679",
          typZavierky: "Riadna",
          obdobieOd: "2025-01",
          obdobieDo: "2025-12",
          predchadzajuceObdobieOd: "2024-01",
          predchadzajuceObdobieDo: "2024-12",
        },
        tabulky: [
          { nazov: { sk: "Výkaz ziskov a strát" }, data: income },
          { nazov: { sk: "Strana aktív" }, data: assets },
          { nazov: { sk: "Strana pasív" }, data: liabilities },
        ],
      },
    };
  }

  function ruzFigureReplay(reportIds: number[], reports: Array<[number, HttpResponse]>) {
    const base = "https://www.registeruz.sk/cruz-public/api/";
    const { transport, requests } = replay([
      [`${base}uctovne-jednotky`, answer(200, RUZ_IDS)],
      [`${base}uctovna-jednotka?id=4001`, answer(200, RUZ_UNIT)],
      [`${base}uctovna-zavierka?id=7004`, answer(200, RUZ_STATEMENT_2024)],
      [`${base}uctovna-zavierka?id=7003`, answer(200, ruzFigureFiling(reportIds))],
      [`${base}uctovna-zavierka?id=7002`, answer(200, RUZ_STATEMENT_2023)],
      ...reports.map(
        ([id, response]): [string, HttpResponse] => [
          `${base}uctovny-vykaz?id=${id}`,
          response,
        ],
      ),
    ]);
    return {
      requests,
      outcome: skRuzAdapter.run(
        subject({ registrationNumber: "12345679", country: "SK" }),
        context(transport),
        VerificationCheckKind.FINANCIAL_STATEMENTS,
      ),
    };
  }

  it("maps RÚZ current net and comparable prior whole euros through the details schema", async () => {
    const { outcome, requests } = ruzFigureReplay(
      [8011, 8012, 8013],
      [
        [8011, answer(200, '{"id":8011,"idSablony":700}')],
        [8012, answer(200, JSON.stringify(ruzFigureReport()))],
      ],
    );
    const { details, status } = await outcome;
    expect(status).toBe(VerificationStatus.VERIFIED);
    expect(details.lastStatementPeriodEnd).toBe("2025-12-31");
    expect(verificationDetailsSchema.parse(details).skRuzStatementFigures).toEqual({
      reportId: 8012,
      currency: "EUR",
      current: {
        periodStart: "2025-01",
        periodEnd: "2025-12",
        totalAssets: 900,
        equity: 410,
        netTurnover: 620,
        profitAfterTax: -12,
      },
      prior: {
        periodStart: "2024-01",
        periodEnd: "2024-12",
        totalAssets: 800,
        equity: 390,
        netTurnover: 590,
        profitAfterTax: 0,
      },
    });
    expect(requests).toHaveLength(7);
    expect(requests.at(-1)?.url.endsWith("/uctovny-vykaz?id=8012")).toBe(true);
  });

  it("omits unaligned RÚZ prior figures and leaves blank or unsafe amounts unavailable", async () => {
    const report = ruzFigureReport();
    report.obsah.titulnaStrana.predchadzajuceObdobieOd = "2024-02";
    const income = report.obsah.tabulky[0]?.data;
    income?.splice(0, 1, "");
    income?.splice(120, 1, "9007199254740993");
    const { outcome } = ruzFigureReplay([8012], [
      [8012, answer(200, JSON.stringify(report))],
    ]);
    const { details } = await outcome;
    expect(details.skRuzStatementFigures).toMatchObject({
      current: { totalAssets: 900, netTurnover: null, profitAfterTax: null },
      prior: null,
    });
  });

  it("keeps RÚZ filing metadata after three unsuccessful report lookups", async () => {
    const report = ruzFigureReport();
    const { outcome, requests } = ruzFigureReplay(
      [8011, 8012, 8012, 8013, 8014],
      [
        [8011, answer(503, "")],
        [8012, answer(200, JSON.stringify({ ...report, idSablony: 700 }))],
        [8013, answer(200, '{"id":8013,"stav":"ZMAZANÉ"}')],
      ],
    );
    const { details, status } = await outcome;
    expect(status).toBe(VerificationStatus.VERIFIED);
    expect(details.lastStatementPeriodEnd).toBe("2025-12-31");
    expect(details.lastStatementFiledOn).toBe("2026-03-31");
    expect(details.skRuzStatementFigures).toBeUndefined();
    expect(requests).toHaveLength(8);
    expect(requests.at(-1)?.url.endsWith("/uctovny-vykaz?id=8013")).toBe(true);
  });

  it("rejects RÚZ reports with a different scale, parent, period, scope or layout", async () => {
    const report = ruzFigureReport();
    const invalidReports = [
      { ...report, mena: "tis. EUR" },
      { ...report, idUctovnejZavierky: 7004 },
      {
        ...report,
        obsah: {
          ...report.obsah,
          titulnaStrana: { ...report.obsah.titulnaStrana, obdobieDo: "2025-11" },
        },
      },
      {
        ...report,
        obsah: {
          ...report.obsah,
          titulnaStrana: { ...report.obsah.titulnaStrana, konsolidovana: true },
        },
      },
      {
        ...report,
        obsah: {
          ...report.obsah,
          tabulky: report.obsah.tabulky.map((table) => ({
            ...table,
            data: table.data.slice(1),
          })),
        },
      },
    ];
    for (const invalid of invalidReports) {
      const { outcome } = ruzFigureReplay([8012], [
        [8012, answer(200, JSON.stringify(invalid))],
      ]);
      const { status, details } = await outcome;
      expect(status).toBe(VerificationStatus.VERIFIED);
      expect(details.skRuzStatementFigures).toBeUndefined();
    }
  });

  it("matches the tax debtor list by name without legal form and postal code", async () => {
    const zip = zipOf("ds_dsdd.xml", DEBTOR_XML);
    const { transport, requests } = replay([
      ["https://report.financnasprava.sk/", answer(200, zip)],
    ]);
    const adapter = createSkFsDebtorsAdapter();
    const listed = await adapter.run(
      subject({
        partnerName: "Example Trade s.r.o.",
        country: "SK",
        postalCode: "811 01",
      }),
      context(transport),
      VerificationCheckKind.TAX_DEBTOR,
    );
    expect(listed.status).toBe(VerificationStatus.WARNING);
    expect(listed.details.debtAmount).toBe(2916);
    expect(listed.sourceDate).toBe("2026-10-31");

    const otherTown = await adapter.run(
      subject({
        partnerName: "Example Trade s.r.o.",
        country: "SK",
        postalCode: "04001",
      }),
      context(transport),
      VerificationCheckKind.TAX_DEBTOR,
    );
    expect(otherTown.status).toBe(VerificationStatus.VERIFIED);
    // The list is downloaded once and reused.
    expect(requests).toHaveLength(1);
  });
});

describe("country profile and runner", () => {
  it("states why a check has no source", () => {
    expect(
      resolveVerificationSource("SK", "SK", VerificationCheckKind.BANK_ACCOUNT),
    ).toEqual({ reason: VerificationNotConfiguredReason.KEY_REQUIRED });
    expect(
      resolveVerificationSource("US", null, VerificationCheckKind.VIES),
    ).toEqual({ reason: VerificationNotConfiguredReason.COUNTRY });
    expect(
      resolveVerificationSource("DE", "DE", VerificationCheckKind.VIES),
    ).toEqual({ provider: VerificationProvider.EU_VIES });
  });

  it("runs every CZ check, shares one ADIS answer and compares names", async () => {
    const { transport } = replay([
      ["https://ec.europa.eu/", answer(200, VIES_VALID)],
      ["https://adisrws.mfcr.cz/", answer(200, ADIS_RELIABLE)],
      ["https://ares.gov.cz/", answer(200, ARES_ACTIVE)],
      ["https://isir.justice.cz", answer(200, ISIR_EMPTY)],
    ]);
    let adisCalls = 0;
    const counting: HttpTransport = async (request) => {
      if (request.url.startsWith("https://adisrws")) {
        adisCalls += 1;
      }
      return await transport(request);
    };
    const results = await runPartnerChecks({
      partner: {
        name: "Example Supplies s.r.o.",
        country: "CZ",
        vatNumber: "CZ12345678",
        taxId: null,
        registrationNumber: "12345678",
        iban: "CZ6508000000192000145399",
        postalCode: "11000",
      },
      company: { vatNumber: "SK2020000004" },
      kinds: null,
      transport: (await import("./providers/http")).memoizedTransport(counting),
      now: NOW,
    });
    const byKind = new Map(results.map((result) => [result.kind, result]));
    expect(results).toHaveLength(7);
    expect(byKind.get(VerificationCheckKind.VIES)?.outcome.details.warnings).toEqual(
      ["nameMismatch"],
    );
    expect(byKind.get(VerificationCheckKind.VAT_REGISTRATION)?.outcome.status).toBe(
      VerificationStatus.VERIFIED,
    );
    expect(byKind.get(VerificationCheckKind.BANK_ACCOUNT)?.outcome.status).toBe(
      VerificationStatus.VERIFIED,
    );
    expect(
      byKind.get(VerificationCheckKind.LEGAL_ENTITY)?.outcome.details.nameMatches,
    ).toBe(true);
    expect(byKind.get(VerificationCheckKind.INSOLVENCY)?.outcome.status).toBe(
      VerificationStatus.VERIFIED,
    );
    const debtor = byKind.get(VerificationCheckKind.TAX_DEBTOR);
    expect(debtor?.ran).toBe(false);
    expect(debtor?.outcome.status).toBe(VerificationStatus.NOT_CONFIGURED);
    expect(debtor?.outcome.details.notConfiguredReason).toBe(
      VerificationNotConfiguredReason.NO_FREE_SOURCE,
    );
    expect(adisCalls).toBe(1);
  });

  it("checks only VIES for a country without a profile", async () => {
    const results = await runPartnerChecks({
      partner: {
        name: "John Doe",
        country: "DE",
        vatNumber: "DE100",
        taxId: null,
        registrationNumber: null,
        iban: null,
        postalCode: null,
      },
      company: { vatNumber: null },
      kinds: null,
      transport: replay([["https://ec.europa.eu/", answer(200, VIES_VALID)]])
        .transport,
      now: NOW,
    });
    expect(results.filter((result) => result.ran)).toHaveLength(1);
    expect(results[0]?.outcome.details.nameMatches).toBe(true);
    expect(
      results
        .filter((result) => !result.ran)
        .every(
          (result) =>
            result.outcome.details.notConfiguredReason ===
            VerificationNotConfiguredReason.COUNTRY,
        ),
    ).toBe(true);
  });
});

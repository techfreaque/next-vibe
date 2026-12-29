/**
 * Czech insolvency register (ISIR, Ministry of Justice) public web service
 * for automated lookups by company number. Free, no key. Lists proceedings
 * with their state and start/end dates; an open one is a warning.
 */

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import type { VerificationProceeding } from "../shared/schema";
import { unavailableOutcome } from "./outcomes";
import {
  bytesToText,
  identifierDigits,
  isoDay,
  xmlBlocks,
  xmlText,
} from "./text";
import type { VerificationAdapter, VerificationOutcome } from "./types";

export const CZ_ISIR_URL =
  "https://isir.justice.cz:8443/isir_cuzk_ws/IsirWsCuzkService";

const ATTRIBUTION = "Ministry of Justice of the Czech Republic, ISIR";

/** Status code ISIR returns when nothing matches the query. */
const ISIR_EMPTY_RESULT = "WS2";

export function czIsirRequestBody(ico: string): string {
  return [
    '<soapenv:Envelope xmlns:soapenv="http://schemas.xmlsoap.org/soap/envelope/" xmlns:typ="http://isirws.cca.cz/types/">',
    "<soapenv:Body><typ:getIsirWsCuzkDataRequest>",
    `<ic>${ico}</ic><maxPocetVysledku>50</maxPocetVysledku>`,
    "</typ:getIsirWsCuzkDataRequest></soapenv:Body></soapenv:Envelope>",
  ].join("");
}

/** Proceeding states that mean the case is over (ISIR state codes). */
const CLOSED_STATES = [
  "VYRIZENA",
  "PRAVOMOCNA",
  "ODSKRTNUTA",
  "ZRUSENO",
  "MYLNY",
] as const;

function normalizeState(state: string): string {
  return state
    .normalize("NFKD")
    .replaceAll(/\p{M}/gu, "")
    .toUpperCase()
    .replaceAll(/[^A-Z]+/gu, "");
}

/** Open = no end date and not in a closed state. */
export function isOpenProceeding(proceeding: VerificationProceeding): boolean {
  if (proceeding.endedOn !== null) {
    return false;
  }
  const state = proceeding.state ? normalizeState(proceeding.state) : "";
  return !CLOSED_STATES.some((closed) => state.startsWith(closed));
}

export interface CzIsirAnswer {
  errorCode: string | null;
  proceedings: VerificationProceeding[];
  syncedOn: string | null;
}

export function parseCzIsirAnswer(xml: string): CzIsirAnswer | null {
  const status = xmlBlocks(xml, "stav")[0];
  if (status === undefined) {
    return null;
  }
  const proceedings = xmlBlocks(xml, "data").map((block) => {
    const kind = xmlText(block, "druhVec") ?? "INS";
    const number = xmlText(block, "bcVec") ?? "?";
    const year = xmlText(block, "rocnik") ?? "?";
    const senate = xmlText(block, "cisloSenatu") ?? "?";
    return {
      reference: `${senate} ${kind} ${number}/${year}`,
      state: xmlText(block, "druhStavKonkursu"),
      startedOn: isoDay(xmlText(block, "datumPmZahajeniUpadku")),
      endedOn: isoDay(xmlText(block, "datumPmUkonceniUpadku")),
      url: xmlText(block, "urlDetailRizeni"),
    };
  });
  return {
    errorCode: xmlText(status, "kodChyby"),
    proceedings,
    syncedOn: isoDay(xmlText(status, "casSynchronizace")),
  };
}

export const czIsirAdapter: VerificationAdapter = {
  provider: VerificationProvider.CZ_ISIR,
  kinds: [VerificationCheckKind.INSOLVENCY],
  async run(subject, context): Promise<VerificationOutcome> {
    const ico = identifierDigits(subject.registrationNumber);
    if (!ico || ico.length > 8) {
      return {
        status: VerificationStatus.MISSING_IDENTIFIER,
        subject: null,
        sourceDate: null,
        details: {},
      };
    }
    const padded = ico.padStart(8, "0");
    const response = await context.transport({
      url: CZ_ISIR_URL,
      method: "POST",
      headers: { "content-type": "text/xml; charset=utf-8" },
      body: czIsirRequestBody(padded),
    });
    const answer =
      response.networkError === null && response.status < 500
        ? parseCzIsirAnswer(bytesToText(response.body))
        : null;
    if (!answer) {
      return unavailableOutcome(padded, response);
    }
    if (answer.errorCode !== null && answer.errorCode !== ISIR_EMPTY_RESULT) {
      return {
        status: VerificationStatus.UNAVAILABLE,
        subject: padded,
        sourceDate: null,
        details: {
          errorCode:
            answer?.errorCode ?? `UNEXPECTED_RESPONSE_${response.status}`,
        },
        unexpectedResponse: !answer,
      };
    }
    const active = answer.proceedings.filter(isOpenProceeding).length;
    return {
      status:
        active > 0 ? VerificationStatus.WARNING : VerificationStatus.VERIFIED,
      subject: padded,
      sourceDate: answer.syncedOn,
      details: {
        proceedings: answer.proceedings,
        activeProceedings: active,
        attribution: ATTRIBUTION,
        warnings: active > 0 ? ["activeInsolvency"] : [],
      },
    };
  },
};

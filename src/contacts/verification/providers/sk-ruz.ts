/**
 * Slovak register of financial statements (RÚZ) public API: which annual
 * statements a company filed and when, with figures for supported reports.
 * Free, no key, CC0. Missing recent filings trigger a warning.
 */

import { z } from "zod";

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import { unavailableOutcome } from "./outcomes";
import { getSkRuzStatementFigures } from "./sk-ruz-figures";
import { identifierDigits, isoDay, readJson } from "./text";
import type {
  HttpResponse,
  VerificationAdapter,
  VerificationOutcome,
} from "./types";

export const SK_RUZ_API_URL = "https://www.registeruz.sk/cruz-public/api";

const ATTRIBUTION =
  "Register of Financial Statements of the Slovak Republic (CC0)";

/** Newest statements fetched to find the latest period (ids grow over time). */
const NEWEST_STATEMENTS_FETCHED = 3;

const unitIdsSchema = z.object({ id: z.array(z.number()) });

const unitSchema = z.object({
  id: z.number(),
  idUctovnychZavierok: z.array(z.number()).optional(),
  nazovUJ: z.string().optional(),
  mesto: z.string().optional(),
  ulica: z.string().optional(),
  psc: z.string().optional(),
  datumZalozenia: z.string().optional(),
  datumZrusenia: z.string().optional(),
  datumPoslednejUpravy: z.string().optional(),
});

const statementSchema = z.object({
  id: z.number(),
  obdobieDo: z.string().optional(),
  datumZostaveniaK: z.string().optional(),
  datumPodania: z.string().optional(),
  typ: z.string().optional(),
});

/** "2025-12" period end to the last day of that month. */
export function periodEndToIsoDay(value: string | undefined): string | null {
  const match = /^(\d{4})-(\d{2})$/u.exec(value ?? "");
  if (!match) {
    return isoDay(value);
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const last = new Date(Date.UTC(year, month, 0)).getUTCDate();
  return `${match[1]}-${match[2]}-${String(last).padStart(2, "0")}`;
}

function monthsBetween(fromIsoDay: string, to: Date): number {
  const from = new Date(`${fromIsoDay}T00:00:00.000Z`);
  return (
    (to.getUTCFullYear() - from.getUTCFullYear()) * 12 +
    (to.getUTCMonth() - from.getUTCMonth())
  );
}

function isOk(response: HttpResponse): boolean {
  return response.networkError === null && response.status === 200;
}

export const skRuzAdapter: VerificationAdapter = {
  provider: VerificationProvider.SK_RUZ,
  kinds: [VerificationCheckKind.FINANCIAL_STATEMENTS],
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
    const idsResponse = await context.transport({
      url: `${SK_RUZ_API_URL}/uctovne-jednotky?zmenene-od=2000-01-01&ico=${padded}`,
      method: "GET",
      headers: { accept: "application/json" },
    });
    if (!isOk(idsResponse)) {
      return unavailableOutcome(padded, idsResponse, "uctovne-jednotky");
    }
    const ids = readJson(idsResponse.body, unitIdsSchema);
    if (!ids) {
      return unavailableOutcome(padded, idsResponse, "uctovne-jednotky");
    }
    const unitId = ids.id.toSorted((a, b) => b - a)[0];
    if (unitId === undefined) {
      return {
        status: VerificationStatus.NOT_REGISTERED,
        subject: padded,
        sourceDate: null,
        details: { attribution: ATTRIBUTION, statementCount: 0 },
      };
    }
    const unitResponse = await context.transport({
      url: `${SK_RUZ_API_URL}/uctovna-jednotka?id=${unitId}`,
      method: "GET",
      headers: { accept: "application/json" },
    });
    if (!isOk(unitResponse)) {
      return unavailableOutcome(padded, unitResponse, "uctovna-jednotka");
    }
    const unit = readJson(unitResponse.body, unitSchema);
    if (!unit) {
      return unavailableOutcome(padded, unitResponse, "uctovna-jednotka");
    }
    const statementIds = unit.idUctovnychZavierok ?? [];
    const newest = statementIds
      .toSorted((a, b) => b - a)
      .slice(0, NEWEST_STATEMENTS_FETCHED);
    let lastPeriodEnd: string | null = null;
    let lastFiledOn: string | null = null;
    let latestFiling: { id: number; body: Uint8Array } | null = null;
    for (const statementId of newest) {
      const statementResponse = await context.transport({
        url: `${SK_RUZ_API_URL}/uctovna-zavierka?id=${statementId}`,
        method: "GET",
        headers: { accept: "application/json" },
      });
      if (!isOk(statementResponse)) {
        return unavailableOutcome(
          padded,
          statementResponse,
          "uctovna-zavierka",
        );
      }
      const statement = readJson(statementResponse.body, statementSchema);
      if (!statement) {
        return unavailableOutcome(
          padded,
          statementResponse,
          "uctovna-zavierka",
        );
      }
      const periodEnd =
        periodEndToIsoDay(statement.obdobieDo) ??
        isoDay(statement.datumZostaveniaK);
      if (
        periodEnd !== null &&
        (lastPeriodEnd === null || periodEnd > lastPeriodEnd)
      ) {
        lastPeriodEnd = periodEnd;
        lastFiledOn = isoDay(statement.datumPodania);
        latestFiling = { id: statementId, body: statementResponse.body };
      }
    }
    const terminatedOn = isoDay(unit.datumZrusenia);
    const overdue =
      lastPeriodEnd === null ||
      monthsBetween(lastPeriodEnd, context.now) >
        context.statementOverdueMonths;
    const warnings: Array<"terminated" | "noRecentStatement"> = [];
    if (terminatedOn !== null) {
      warnings.push("terminated");
    }
    if (overdue) {
      warnings.push("noRecentStatement");
    }
    const address = [unit.ulica, unit.psc, unit.mesto]
      .filter((part) => part && part.length > 0)
      .join(", ");
    const figures = latestFiling
      ? await getSkRuzStatementFigures(SK_RUZ_API_URL, context.transport, {
          ...latestFiling,
          unitId,
          ico: padded,
        })
      : null;
    return {
      status:
        warnings.length > 0
          ? VerificationStatus.WARNING
          : VerificationStatus.VERIFIED,
      subject: padded,
      sourceDate: isoDay(unit.datumPoslednejUpravy),
      details: {
        registryName: unit.nazovUJ ?? null,
        registryAddress: address.length > 0 ? address : null,
        registeredSince: isoDay(unit.datumZalozenia),
        terminatedOn,
        statementCount: statementIds.length,
        lastStatementPeriodEnd: lastPeriodEnd,
        lastStatementFiledOn: lastFiledOn,
        ...(figures ? { skRuzStatementFigures: figures } : {}),
        attribution: ATTRIBUTION,
        warnings,
      },
    };
  },
};

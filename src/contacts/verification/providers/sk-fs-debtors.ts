/**
 * Slovak tax debtor list (Financial Administration open data, "zoznam
 * daňových dlžníkov"). The list is a free single-file download without a key
 * and is published monthly; it names debtors by name and address only, so a
 * contact matches on its name without legal form plus postal code.
 *
 * The list (~20 MB XML) is downloaded once and kept in memory until it is
 * older than DEBTOR_LIST_MAX_AGE_MS, so a batch recheck makes one download.
 */

import "server-only";

import {
  VerificationCheckKind,
  VerificationProvider,
  VerificationStatus,
} from "../enum";
import { unavailableOutcome } from "./outcomes";
import {
  bytesToText,
  coreName,
  ddmmyyyyToIso,
  postalDigits,
  xmlBlocks,
  xmlText,
} from "./text";
import type {
  HttpResponse,
  HttpTransport,
  VerificationAdapter,
  VerificationOutcome,
} from "./types";
import { readZipEntry } from "./zip";

export const SK_FS_DEBTORS_URL = "https://report.financnasprava.sk/ds_dsdd.zip";

const ATTRIBUTION = "Financial Administration of the Slovak Republic";

const DEBTOR_LIST_MAX_AGE_MS = 12 * 60 * 60 * 1000;

/** Shorter core names match too many unrelated businesses. */
const MIN_CORE_NAME_LENGTH = 3;

interface DebtorEntry {
  name: string;
  amount: number | null;
  postalCode: string | null;
}

export interface DebtorList {
  listDate: string | null;
  byCoreName: Map<string, DebtorEntry[]>;
}

export function parseDebtorList(xml: string): DebtorList | null {
  if (!xml.includes("ZoznamDanovychDlznikov")) {
    return null;
  }
  const byCoreName = new Map<string, DebtorEntry[]>();
  for (const item of xmlBlocks(xml, "ITEM")) {
    const name = xmlText(item, "NAZOV_SUBJEKTU");
    if (!name) {
      continue;
    }
    const key = coreName(name);
    if (key.length < MIN_CORE_NAME_LENGTH) {
      continue;
    }
    const amountText = xmlText(item, "CIASTKA");
    const amount = amountText === null ? null : Number(amountText);
    const entry: DebtorEntry = {
      name,
      amount: amount !== null && Number.isFinite(amount) ? amount : null,
      postalCode: postalDigits(xmlText(item, "PSC")),
    };
    const list = byCoreName.get(key);
    if (list) {
      list.push(entry);
    } else {
      byCoreName.set(key, [entry]);
    }
  }
  return {
    listDate: ddmmyyyyToIso(xmlText(xml, "DatumAktualizacieZoznamu")),
    byCoreName,
  };
}

/** Matching entry: same core name and, when both have one, same postal code. */
export function findDebtor(
  list: DebtorList,
  partnerName: string,
  postalCode: string | null,
): DebtorEntry | null {
  const key = coreName(partnerName);
  if (key.length < MIN_CORE_NAME_LENGTH) {
    return null;
  }
  const candidates = list.byCoreName.get(key) ?? [];
  const partnerPostal = postalDigits(postalCode);
  return (
    candidates.find(
      (entry) =>
        partnerPostal === null ||
        entry.postalCode === null ||
        entry.postalCode === partnerPostal,
    ) ?? null
  );
}

type DebtorListLoad =
  | { ok: true; list: DebtorList }
  | { ok: false; response: HttpResponse };

export function createSkFsDebtorsAdapter(): VerificationAdapter {
  let cached: { loadedAt: number; list: DebtorList } | null = null;

  async function load(
    transport: HttpTransport,
    now: Date,
  ): Promise<DebtorListLoad> {
    if (cached && now.getTime() - cached.loadedAt < DEBTOR_LIST_MAX_AGE_MS) {
      return { ok: true, list: cached.list };
    }
    const response = await transport({ url: SK_FS_DEBTORS_URL, method: "GET" });
    const xml =
      response.networkError === null && response.status === 200
        ? readZipEntry(response.body, ".xml")
        : null;
    const list = xml ? parseDebtorList(bytesToText(xml)) : null;
    if (!list) {
      return { ok: false, response };
    }
    cached = { loadedAt: now.getTime(), list };
    return { ok: true, list };
  }

  return {
    provider: VerificationProvider.SK_FS_DEBTORS,
    kinds: [VerificationCheckKind.TAX_DEBTOR],
    async run(subject, context): Promise<VerificationOutcome> {
      if (coreName(subject.partnerName).length < MIN_CORE_NAME_LENGTH) {
        return {
          status: VerificationStatus.MISSING_IDENTIFIER,
          subject: null,
          sourceDate: null,
          details: {},
        };
      }
      const loaded = await load(context.transport, context.now);
      if (!loaded.ok) {
        return unavailableOutcome(subject.partnerName, loaded.response);
      }
      const match = findDebtor(
        loaded.list,
        subject.partnerName,
        subject.postalCode,
      );
      return {
        status: match
          ? VerificationStatus.WARNING
          : VerificationStatus.VERIFIED,
        subject: subject.partnerName,
        sourceDate: loaded.list.listDate,
        details: {
          registryName: match?.name ?? null,
          debtAmount: match?.amount ?? null,
          debtCurrency: match ? "EUR" : null,
          attribution: ATTRIBUTION,
          warnings: match ? ["debtorListed"] : [],
        },
      };
    },
  };
}

export const skFsDebtorsAdapter = createSkFsDebtorsAdapter();

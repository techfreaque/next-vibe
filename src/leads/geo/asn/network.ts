import { type ParsedIp, parseIp } from "next-vibe/identity/lead/ip-key";

import { type AsnTable, lookupAsn } from "./compact";
import { isHostingAsn, isNonHostingAsn } from "./hosting-asns";
import type { IpNetwork } from "./network-type";

type FeedKind = Extract<
  IpNetwork["kind"],
  "hosting" | "vpn" | "proxy" | "tor" | "relay"
>;

interface IpRange {
  start: bigint;
  end: bigint;
}

export interface NetworkRanges {
  v4: IpRange[];
  v6: IpRange[];
}

export interface NetworkFeed {
  kind: FeedKind;
  operator: string | null;
  ranges: NetworkRanges;
  /** Whole networks a feed names by number, looked up in the ASN table. */
  asns?: ReadonlySet<number>;
}

const ZERO = BigInt(0);
const ONE = BigInt(1);
const BITS_PER_OCTET = BigInt(8);
const BITS_PER_HEXTET = BigInt(16);

function ipNumber(ip: ParsedIp): bigint {
  const parts = ip.v === 4 ? ip.octets : ip.hextets;
  const bits = ip.v === 4 ? BITS_PER_OCTET : BITS_PER_HEXTET;
  return parts.reduce((value, part) => (value << bits) | BigInt(part), ZERO);
}

export function parseNetworkRanges(
  prefixes: readonly string[],
): NetworkRanges | null {
  const ranges: NetworkRanges = { v4: [], v6: [] };
  for (const prefix of prefixes) {
    const [address, length, extra] = prefix.split("/");
    const ip = parseIp(address);
    if (!ip || extra !== undefined) {
      return null;
    }
    const width = ip.v === 4 ? 32 : 128;
    const bits = length === undefined ? width : Number(length);
    if (
      bits < 1 ||
      bits > width ||
      (length !== undefined && String(bits) !== length)
    ) {
      return null;
    }
    const value = ipNumber(ip);
    const hostBits = BigInt(width - bits);
    const start = (value >> hostBits) << hostBits;
    if (start !== value) {
      return null;
    }
    ranges[ip.v === 4 ? "v4" : "v6"].push({
      start,
      end: start + (ONE << hostBits) - ONE,
    });
  }
  for (const key of ["v4", "v6"] as const) {
    const merged: IpRange[] = [];
    ranges[key].sort((a, b) =>
      a.start < b.start ? -1 : a.start > b.start ? 1 : 0,
    );
    for (const range of ranges[key]) {
      const prior = merged.at(-1);
      if (prior && range.start <= prior.end + ONE) {
        if (range.end > prior.end) {
          prior.end = range.end;
        }
      } else {
        merged.push(range);
      }
    }
    ranges[key] = merged;
  }
  return ranges;
}

function matches(ranges: readonly IpRange[], ip: bigint): boolean {
  let start = 0;
  let end = ranges.length;
  while (start < end) {
    const mid = Math.floor((start + end) / 2);
    const range = ranges[mid];
    if (!range) {
      return false;
    }
    if (ip < range.start) {
      end = mid;
    } else if (ip > range.end) {
      start = mid + 1;
    } else {
      return true;
    }
  }
  return false;
}

const mobileAsns = new Set([
  12576, 16637, 20057, 21928, 22394, 23693, 29465, 29975, 33771, 36873, 37643,
  55836, 328309,
]);
const residentialAsns = new Set([
  2856,
  3320,
  5089,
  5607,
  6327,
  6830,
  7018,
  7922,
  10796,
  11351,
  11426,
  12271,
  12322,
  12479,
  13999,
  14593,
  20001,
  20115,
  22773,
  33363,
  36920,
  11071, // InfoWest fixed wireless and fiber
  17253, // TEC of Jackson fiber
  17465, // Asianet Satellite Communications cable and fiber
  28548, // Cablevisión cable broadband
  51645, // ER-Telecom / Dom.ru cable and fiber
]);

// Netskope NewEdge is a managed secure web gateway. Its shared egress
// is proxy evidence and must stay outside the dedicated hosting pool.
const proxyAsns = new Set([55256]);

/** Positive evidence only. A bare ISP, mixed carrier or enterprise can stay unknown. */
export function classifyIpNetwork(
  table: AsnTable | null,
  feeds: readonly NetworkFeed[],
  address: string | null | undefined,
): IpNetwork {
  const ip = parseIp(address);
  const asn = table && ip ? lookupAsn(table, ip) : null;
  const organization =
    asn === null ? null : (table?.organizations?.get(asn) ?? null);
  const listed = asn !== null && feeds.some(({ asns }) => asns?.has(asn));
  const asnHosting =
    asn !== null &&
    !proxyAsns.has(asn) &&
    !mobileAsns.has(asn) &&
    !residentialAsns.has(asn) &&
    (table?.organizations
      ? isHostingAsn(asn, organization ?? "", listed)
      : !isNonHostingAsn(asn));
  if (ip && feeds.length) {
    const number = ipNumber(ip);
    const key = ip.v === 4 ? "v4" : "v6";
    const feed = feeds.find(({ ranges }) => matches(ranges[key], number));
    if (feed) {
      return {
        kind: feed.kind,
        operator: feed.operator ?? organization,
        asn,
        // A VPN range is descriptive. Independent hosting evidence can still
        // corroborate the existing multi-signal scripted card rule.
        hosting: feed.kind === "hosting" || (feed.kind === "vpn" && asnHosting),
      };
    }
  }
  const operator = asn === 44709 ? "OMC Cloud / Kamatera" : organization;
  if (asn !== null && proxyAsns.has(asn)) {
    return { kind: "proxy", operator, asn, hosting: false };
  }
  if (asnHosting) {
    return { kind: "hosting", operator, asn, hosting: true };
  }
  if (
    asn !== null &&
    (mobileAsns.has(asn) ||
      /\b(mobility|cellular|gsm|mobile communications)\b/iu.test(
        operator ?? "",
      ))
  ) {
    return { kind: "mobile", operator, asn, hosting: false };
  }
  if (
    asn !== null &&
    (residentialAsns.has(asn) ||
      /\b(residential|broadband|cable communications)\b/iu.test(operator ?? ""))
  ) {
    return { kind: "residential", operator, asn, hosting: false };
  }
  return { kind: "unknown", operator, asn, hosting: false };
}

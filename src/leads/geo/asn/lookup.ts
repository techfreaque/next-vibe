import "server-only";

import { promisify } from "node:util";
import { gunzip } from "node:zlib";

import { eq, inArray } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import { ipSubnetKey } from "next-vibe/identity/lead/ip-key";
import type { EndpointLogger } from "next-vibe/logger/types";

import { geoIpDatabases } from "../db";
import { readAsnRelease } from "../release-payload";
import { type AsnTable, lookupHostingSubnetAsn } from "./compact";
import { classifyIpNetwork, type NetworkFeed } from "./network";
import {
  decodeNetworkFeed,
  networkFeedId,
  networkFeedSources,
} from "./network-feeds";
import type { IpNetwork } from "./network-type";

export const ASN_SOURCE_ID = "dbip-asn-lite";
export const NETWORK_ASN_SOURCE_ID = "dbip-asn-network";

const RECHECK_MS = 10 * 60 * 1000;
const inflate = promisify(gunzip);

interface NetworkCache {
  table: AsnTable | null;
  feeds: Map<string, NetworkFeed>;
  orderedFeeds: NetworkFeed[];
  versions: Map<string, string>;
  checkedAt: number;
  loading: Promise<void> | null;
}

declare global {
  var __vibeIpNetworkCache: NetworkCache | undefined;
}

function cache(): NetworkCache {
  globalThis.__vibeIpNetworkCache ??= {
    table: null,
    feeds: new Map(),
    orderedFeeds: [],
    versions: new Map(),
    checkedAt: 0,
    loading: null,
  };
  return globalThis.__vibeIpNetworkCache;
}

async function refresh(
  state: NetworkCache,
  logger: EndpointLogger,
): Promise<void> {
  const ids = [
    NETWORK_ASN_SOURCE_ID,
    ASN_SOURCE_ID,
    ...networkFeedSources.map(networkFeedId),
  ];
  try {
    const versions = new Map(
      (
        await db
          .select({ id: geoIpDatabases.id, version: geoIpDatabases.version })
          .from(geoIpDatabases)
          .where(inArray(geoIpDatabases.id, ids))
      ).map(({ id, version }) => [id, version]),
    );
    const asnId = versions.has(NETWORK_ASN_SOURCE_ID)
      ? NETWORK_ASN_SOURCE_ID
      : ASN_SOURCE_ID;
    const pending = [asnId, ...networkFeedSources.map(networkFeedId)].filter(
      (id) => versions.has(id) && versions.get(id) !== state.versions.get(id),
    );
    // Keep an installed legacy snapshot available until its replacement validates.
    if (
      !state.table &&
      asnId !== ASN_SOURCE_ID &&
      versions.has(ASN_SOURCE_ID)
    ) {
      pending.unshift(ASN_SOURCE_ID);
    }
    for (const id of pending) {
      try {
        const [row] = await db
          .select({
            data: geoIpDatabases.data,
            version: geoIpDatabases.version,
          })
          .from(geoIpDatabases)
          .where(eq(geoIpDatabases.id, id))
          .limit(1);
        if (!row) {
          continue;
        }
        const source = networkFeedSources.find(
          (feed) => networkFeedId(feed) === id,
        );
        if (source) {
          const bytes = await inflate(Buffer.from(row.data, "base64"));
          const feed = decodeNetworkFeed(source, bytes.toString("utf8"));
          if (!feed) {
            logger.error("Stored IP network feed is unreadable", {
              source: id,
              version: row.version,
            });
            continue;
          }
          state.feeds.set(id, feed);
        } else {
          const table = await readAsnRelease(row.data);
          if (!table) {
            logger.error("Stored ASN table is unreadable", {
              source: id,
              version: row.version,
            });
            continue;
          }
          state.table = table;
          state.versions.delete(
            id === ASN_SOURCE_ID ? NETWORK_ASN_SOURCE_ID : ASN_SOURCE_ID,
          );
        }
        state.versions.set(id, row.version);
      } catch (error) {
        logger.error("Failed to load stored IP network data", {
          source: id,
          errorName: parseError(error).name,
        });
      }
    }
    if (!versions.has(asnId)) {
      state.table = null;
      state.versions.delete(ASN_SOURCE_ID);
      state.versions.delete(NETWORK_ASN_SOURCE_ID);
    }
    for (const id of state.feeds.keys()) {
      if (!versions.has(id)) {
        state.feeds.delete(id);
        state.versions.delete(id);
      }
    }
    state.orderedFeeds = networkFeedSources.flatMap((source) => {
      const feed = state.feeds.get(networkFeedId(source));
      return feed ? [feed] : [];
    });
  } catch (error) {
    logger.error("Failed to read IP network database versions", {
      errorName: parseError(error).name,
    });
  }
}

function refreshIfNeeded(
  state: NetworkCache,
  logger: EndpointLogger,
): Promise<void> | null {
  if (state.loading) {
    return state.loading;
  }
  if (Date.now() - state.checkedAt < RECHECK_MS) {
    return null;
  }
  state.checkedAt = Date.now();
  state.loading = refresh(state, logger).finally(() => {
    state.loading = null;
  });
  return state.loading;
}

/** Refresh from the shared database, with a stale snapshot on read failure. */
export async function ipNetworkLookup(
  logger: EndpointLogger,
): Promise<(ip: string | null | undefined) => IpNetwork> {
  const state = cache();
  await refreshIfNeeded(state, logger);
  const { table, orderedFeeds } = state;
  return (ip) => classifyIpNetwork(table, orderedFeeds, ip);
}

/** A DNS-free, offline lookup. Raw client addresses are never sent to feeds. */
export async function ipNetworkForIp(
  ip: string | null | undefined,
  logger: EndpointLogger,
): Promise<IpNetwork> {
  return ip
    ? (await ipNetworkLookup(logger))(ip)
    : classifyIpNetwork(null, [], ip);
}

/** Keep ASN pooling off VPN, privacy relay, proxy and Tor shared egress. */
function hostingPoolAsn(network: IpNetwork): number | null {
  return network.kind === "hosting" ? network.asn : null;
}

/** Used during congestion, never waits for a database connection. */
export function hostingAsnFromCache(
  ip: string | null | undefined,
  logger: EndpointLogger,
): number | null {
  const state = cache();
  void refreshIfNeeded(state, logger);
  return hostingPoolAsn(classifyIpNetwork(state.table, state.orderedFeeds, ip));
}

/** Force a version recheck on this process following a database update. */
export function invalidateAsnCache(): void {
  cache().checkedAt = 0;
}

export async function hostingAsnForIp(
  ip: string | null | undefined,
  logger: EndpointLogger,
): Promise<number | null> {
  return hostingPoolAsn(await ipNetworkForIp(ip, logger));
}

/** Take one snapshot for the current address and any historical addresses. */
export async function hostingIdentityLookup(
  logger: EndpointLogger,
  allowStale: boolean,
): Promise<(ip: string | null | undefined) => number | null> {
  const state = cache();
  const pending = refreshIfNeeded(state, logger);
  if (!allowStale) {
    await pending;
  }
  const { table, orderedFeeds } = state;
  return (ip) => {
    if (!ip) {
      return null;
    }
    const network = classifyIpNetwork(table, orderedFeeds, ip);
    if (network.kind !== "unknown" || network.asn !== null) {
      return hostingPoolAsn(network);
    }
    // Preserve the established historical gap handling for the legacy table.
    switch (ipSubnetKey(ip)) {
      case "92.223.71.0/24":
      case "95.85.94.0/24":
        return 199524;
      default:
        return table && !table.organizations
          ? lookupHostingSubnetAsn(table, ip)
          : null;
    }
  };
}

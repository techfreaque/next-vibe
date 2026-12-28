import "server-only";

import { inArray, lt } from "drizzle-orm";
import { mapWithConcurrency } from "next-vibe/core/utils/concurrency";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { invalidateAsnCache } from "../asn/lookup";
import { networkFeedId, networkFeedSources } from "../asn/network-feeds";
import { geoIpDatabases } from "../db";
import { prepareNetworkFeed } from "../release-payload";

const MAX_FEED_BYTES = 24 * 1024 * 1024;
// Keep refreshes from replacing a blocked serving loop with one CPU worker
// per downloaded feed on the same host.
const NETWORK_FEED_CONCURRENCY = 2;
const DAY_MS = 86_400_000;

export async function updateNetworkFeeds(
  force: boolean,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const storedRows = await db
      .select({
        id: geoIpDatabases.id,
        version: geoIpDatabases.version,
        updatedAt: geoIpDatabases.updatedAt,
      })
      .from(geoIpDatabases)
      .where(inArray(geoIpDatabases.id, networkFeedSources.map(networkFeedId)));
    const stored = new Map(storedRows.map((row) => [row.id, row]));
    await mapWithConcurrency(
      networkFeedSources,
      NETWORK_FEED_CONCURRENCY,
      async (source) => {
        const id = networkFeedId(source);
        const old = stored.get(id);
        const updatedAt = new Date();
        if (
          !force &&
          source.daily &&
          old &&
          updatedAt.getTime() - old.updatedAt.getTime() < DAY_MS
        ) {
          return;
        }
        try {
          // oxlint-disable-next-line restricted/no-raw-fetch -- external API, fixed public bulk feed without visitor data
          const response = await fetch(source.url, {
            signal: AbortSignal.timeout(30_000),
          });
          if (
            !response.ok ||
            Number(response.headers.get("content-length")) > MAX_FEED_BYTES
          ) {
            logger.error("IP network feed download failed", {
              source: id,
              status: response.status,
            });
            return;
          }
          const content = await response.text();
          const { rows, snapshot } =
            content.length <= MAX_FEED_BYTES
              ? await prepareNetworkFeed(source.id, content)
              : { rows: 0, snapshot: null };
          // Keep the last complete snapshot when a download was truncated.
          if (!snapshot) {
            logger.error("IP network feed was invalid", {
              source: id,
              rows,
              minimumRows: source.min,
              receivedCharacters: content.length,
              retainedSnapshotAt: old?.updatedAt.toISOString() ?? null,
            });
            return;
          }
          const { version } = snapshot;
          const values = {
            ...snapshot,
            updatedAt,
          };
          await db
            .insert(geoIpDatabases)
            .values({ id, ...values })
            .onConflictDoUpdate({
              target: geoIpDatabases.id,
              set: old?.version === version ? { updatedAt } : values,
              setWhere: lt(geoIpDatabases.updatedAt, updatedAt),
            });
          if (old?.version !== version) {
            invalidateAsnCache();
          }
        } catch (error) {
          logger.error(
            "IP network feed refresh failed; retaining prior snapshot",
            { source: id, errorName: parseError(error).name },
          );
        }
      },
    );
  } catch (error) {
    logger.error("IP network feed refresh could not read stored versions", {
      errorName: parseError(error).name,
    });
  }
}

import "server-only";

import { createHash } from "node:crypto";
import { promisify } from "node:util";
import { gzip } from "node:zlib";

import { inArray, lt } from "drizzle-orm";
import { parseError } from "next-vibe/core/utils/parse-error";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";

import { invalidateAsnCache } from "../asn/lookup";
import {
  encodeNetworkRanges,
  makeNetworkFeed,
  networkFeedId,
  networkFeedPrefixes,
  networkFeedSources,
} from "../asn/network-feeds";
import { geoIpDatabases } from "../db";

const compress = promisify(gzip);
const MAX_FEED_BYTES = 24 * 1024 * 1024;
const DAY_MS = 86_400_000;

export async function updateNetworkFeeds(
  force: boolean,
  logger: EndpointLogger,
): Promise<void> {
  try {
    const rows = await db
      .select({
        id: geoIpDatabases.id,
        version: geoIpDatabases.version,
        updatedAt: geoIpDatabases.updatedAt,
      })
      .from(geoIpDatabases)
      .where(inArray(geoIpDatabases.id, networkFeedSources.map(networkFeedId)));
    const stored = new Map(rows.map((row) => [row.id, row]));
    await Promise.all(
      networkFeedSources.map(async (source) => {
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
          const prefixes =
            content.length <= MAX_FEED_BYTES
              ? networkFeedPrefixes(source, content)
              : [];
          const feed = makeNetworkFeed(source, prefixes);
          // Keep the last complete snapshot when a download was truncated.
          if (!feed) {
            logger.error("IP network feed was invalid", {
              source: id,
              rows: prefixes.length,
            });
            return;
          }
          const data = (await compress(encodeNetworkRanges(feed))).toString(
            "base64",
          );
          const version = createHash("sha256").update(data).digest("hex");
          const values = {
            version,
            data,
            updatedAt,
            v4Ranges: feed.ranges.v4.length,
            v6Ranges: feed.ranges.v6.length,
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
      }),
    );
  } catch (error) {
    logger.error("IP network feed refresh could not read stored versions", {
      errorName: parseError(error).name,
    });
  }
}

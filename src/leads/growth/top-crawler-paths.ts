import "server-only";

import { desc, gt, sql } from "drizzle-orm";
import { db } from "next-vibe/database";

import { crawlerPageVisits } from "./db";

export interface CrawlerPathViews {
  path: string;
  views: number;
}

/**
 * Verified-crawler document views per localized path over the last `days`,
 * busiest first. The boot warm-up ranks these only after every page real
 * visitors opened, so crawler-only pages (web vitals never see bots) get a
 * warm entry without displacing a user's (platforms/web/start/traffic-warmup.ts).
 */
export async function topCrawlerPaths(
  days: number,
  limit: number,
): Promise<CrawlerPathViews[]> {
  const since = new Date(Date.now() - days * 24 * 60 * 60 * 1000);
  const views = sql<number>`sum(${crawlerPageVisits.visitCount})::int`;
  return await db
    .select({ path: crawlerPageVisits.path, views })
    .from(crawlerPageVisits)
    .where(gt(crawlerPageVisits.bucketDay, since))
    .groupBy(crawlerPageVisits.path)
    .orderBy(desc(views))
    .limit(limit);
}

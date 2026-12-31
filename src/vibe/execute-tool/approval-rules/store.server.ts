import "server-only";

import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { db } from "next-vibe/database";
import { createEndpointLogger } from "next-vibe/logger/server";

import { toolApprovalRules } from "./db";
import type { ApprovalRules } from "./rules";

/** Other nodes and processes take over a change within this time. */
const REFRESH_INTERVAL_MS = 15_000;

interface ApprovalRulesCache {
  /** Undefined until they were read once. */
  rules: ApprovalRules | undefined;
  refreshAfter: number;
  refresh: Promise<void> | undefined;
}

declare global {
  // eslint-disable-next-line no-var
  var __vibeApprovalRulesCache: ApprovalRulesCache | undefined;
}

const cache = (globalThis.__vibeApprovalRulesCache ??= {
  rules: undefined,
  refreshAfter: 0,
  refresh: undefined,
});

async function load(): Promise<void> {
  const rows = await db.select().from(toolApprovalRules);
  cache.rules = new Map(rows.map(({ tool, roles }) => [tool, roles]));
}

async function refresh(): Promise<void> {
  try {
    await load();
    cache.refreshAfter = Date.now() + REFRESH_INTERVAL_MS;
  } catch (error) {
    createEndpointLogger(false, defaultLocale).error(
      "[Approval rules] Could not read which tools always ask first",
      error instanceof Error ? error : String(error),
    );
    // The last known rules stay in force. Without any, the next call reads again.
    cache.refreshAfter = cache.rules ? Date.now() + REFRESH_INTERVAL_MS : 0;
  } finally {
    cache.refresh = undefined;
  }
}

/** The rules in force, or undefined when they could never be read. */
export async function readApprovalRules(): Promise<ApprovalRules | undefined> {
  if (Date.now() >= cache.refreshAfter) {
    cache.refresh ??= refresh();
    await cache.refresh;
  }
  return cache.rules;
}

/** Call after every write, so the next tool call on this node sees it. */
export async function reloadApprovalRules(): Promise<void> {
  await cache.refresh;
  await load();
  cache.refreshAfter = Date.now() + REFRESH_INTERVAL_MS;
}

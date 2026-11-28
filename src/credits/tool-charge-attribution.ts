import "server-only";

import { and, eq, sql } from "drizzle-orm";
import { FETCH_URL_ALIAS } from "next-vibe/agent/fetch-url-content/constants";
import { BRAVE_SEARCH_ALIAS } from "next-vibe/agent/web-search/brave/constants";
import { WEB_SEARCH_ALIAS } from "next-vibe/agent/web-search/constants";
import {
  SearchProviderDB,
  type SearchProviderValue,
} from "next-vibe/agent/web-search/enum";
import { KAGI_ALIAS } from "next-vibe/agent/web-search/kagi/constants";
import { MOJEEK_SEARCH_ALIAS } from "next-vibe/agent/web-search/mojeek/constants";
import {
  resolveSearchProvider,
  SEARCH_PROVIDER_REGISTRY,
} from "next-vibe/agent/web-search/provider";
import { YEP_SEARCH_ALIAS } from "next-vibe/agent/web-search/yep/constants";
import { db } from "next-vibe/database";
import type { EndpointLogger } from "next-vibe/logger/types";
import { z } from "zod";

import { creditTransactions } from "./db";
import {
  TOOL_COST_PROVIDERS,
  type ToolChargeAttribution,
} from "./tool-cost-providers";

const FIXED_TOOL_SERVICES = new Map<string, ToolChargeAttribution>([
  [FETCH_URL_ALIAS, TOOL_COST_PROVIDERS.SCRAPPEY],
  [BRAVE_SEARCH_ALIAS, TOOL_COST_PROVIDERS.BRAVE],
  [MOJEEK_SEARCH_ALIAS, TOOL_COST_PROVIDERS.MOJEEK],
  [YEP_SEARCH_ALIAS, TOOL_COST_PROVIDERS.YEP],
  [KAGI_ALIAS, TOOL_COST_PROVIDERS.KAGI],
]);

export const toolChargeRequestSchema = z.object({
  provider: z.enum(SearchProviderDB).optional(),
});

export function resolveToolChargeAttribution(
  feature: string,
  requestData: z.output<typeof toolChargeRequestSchema> | undefined,
): ToolChargeAttribution | undefined {
  if (feature === WEB_SEARCH_ALIAS) {
    return requestData?.provider
      ? resolveSearchProvider(requestData.provider)?.creditAttribution
      : undefined;
  }
  return FIXED_TOOL_SERVICES.get(feature);
}

export function resolveSearchProviderAttribution(
  provider: SearchProviderValue,
): ToolChargeAttribution | undefined {
  return SEARCH_PROVIDER_REGISTRY[provider]?.creditAttribution;
}

/**
 * The unified web search charges before it knows which provider answers (AUTO
 * fails over Brave, Mojeek, Yep, Kagi; a saved preference is not in the
 * request). After the handler succeeds, stamp the debit rows with the provider
 * that actually served the result so the ledger and finance spend follow it.
 */
export async function reattributeSearchCharge(input: {
  messageId: string;
  usedProvider: SearchProviderValue;
}): Promise<void> {
  const served = resolveSearchProviderAttribution(input.usedProvider);
  if (!served) {
    return;
  }
  await db
    .update(creditTransactions)
    .set({
      modelId: served.modelId,
      metadata: sql`${creditTransactions.metadata} || ${JSON.stringify({ apiProvider: served.apiProvider })}::jsonb`,
    })
    .where(
      and(
        eq(creditTransactions.messageId, input.messageId),
        eq(creditTransactions.feature, WEB_SEARCH_ALIAS),
      ),
    );
}

const searchServedSchema = z.object({
  usedProvider: z.enum(SearchProviderDB),
});

/** Handler hook: re-stamp a unified web search debit with the serving provider. */
export async function reattributeSearchChargeFromResponse(
  feature: string,
  messageId: string,
  responseData: Parameters<typeof searchServedSchema.safeParse>[0],
  logger: EndpointLogger,
): Promise<void> {
  if (feature !== WEB_SEARCH_ALIAS) {
    return;
  }
  const served = searchServedSchema.safeParse(responseData);
  if (!served.success) {
    return;
  }
  try {
    await reattributeSearchCharge({
      messageId,
      usedProvider: served.data.usedProvider,
    });
  } catch (error) {
    logger.error("Failed to re-attribute web search charge", {
      messageId,
      usedProvider: served.data.usedProvider,
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

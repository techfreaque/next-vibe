import { and, eq, or } from "drizzle-orm";
import { defaultLocale } from "next-vibe/core/i18n/core/config";
import { success } from "next-vibe/core/route/response.schema";
import { db } from "next-vibe/database";
import type { JwtPrivatePayloadType } from "next-vibe/identity/auth/types";
import { createEndpointLogger } from "next-vibe/logger/server";
import { z } from "zod";

import { creditTransactions, creditWallets } from "@/credits/db";
import { CreditTransactionType } from "@/credits/enum";
import { scopedTranslation } from "@/credits/i18n";
import { CreditRepository } from "@/credits/repository";

import fetchUrl from "../../../../tools/fetch-url-content/definition";
import type { FetchUrlContentRepository } from "../../../../tools/fetch-url-content/repository";
import { agentUsageLedger } from "../../../../usage-meter/db";
import { ChatModelId } from "../../../models";

export const syntheticFetchUrl = "https://example.com/vibe-native-fixture";

export const gatewayWalletSnapshot = z.object({
  balance: z.number(),
  free: z.number(),
  spendable: z.number(),
  reserved: z.number(),
  holderCount: z.number(),
  usage: z.array(
    z.object({
      amount: z.number(),
      model: z.string().nullable(),
      feature: z.string().nullable(),
    }),
  ),
});

export const syntheticFetchResult: typeof FetchUrlContentRepository.fetchUrl =
  async (url) =>
    url === syntheticFetchUrl
      ? success(fetchUrl.GET.examples.responses.default)
      : await Promise.reject(
          new Error("Only the synthetic fetch URL is allowed"),
        );

export async function readGatewayWallet(
  user: JwtPrivatePayloadType,
): Promise<z.infer<typeof gatewayWalletSnapshot>> {
  const logger = createEndpointLogger(false, defaultLocale);
  const { t } = scopedTranslation.scopedT(defaultLocale);
  const pool = await CreditRepository.reserveModelRequest(
    {
      user,
      apiProvider: undefined,
      model: ChatModelId.NATIVE_AGY_NEON,
      desired: 0,
      minimum: 0,
    },
    logger,
    t,
    defaultLocale,
  );
  if (!pool.success) {
    return Promise.reject(
      new Error("Could not read the synthetic credit pool"),
    );
  }
  const balance = await CreditRepository.getBalance(
    user,
    logger,
    t,
    defaultLocale,
  );
  if (!balance.success) {
    return Promise.reject(
      new Error(
        `Could not read the synthetic wallet balance: ${balance.message}`,
      ),
    );
  }
  const usage = await db
    .select({
      amount: creditTransactions.amount,
      model: creditTransactions.modelId,
      feature: creditTransactions.feature,
    })
    .from(creditTransactions)
    .innerJoin(creditWallets, eq(creditTransactions.walletId, creditWallets.id))
    .where(
      and(
        eq(creditTransactions.type, CreditTransactionType.USAGE),
        or(
          eq(creditWallets.userId, user.id),
          eq(creditWallets.leadId, user.leadId),
        ),
      ),
    );
  return {
    balance: balance.data.total,
    free: balance.data.free,
    spendable: pool.data.spendable,
    reserved: pool.data.reserved,
    holderCount: pool.data.activeHolderCount ?? 0,
    usage,
  };
}

/**
 * The local owner's metered usage (agent_usage_ledger). Since db68852807 a
 * local admin is metered, never debited: the model and the tool calls land
 * here with their list value while the wallet stays untouched.
 */
export async function readOwnerUsage(user: JwtPrivatePayloadType): Promise<
  Array<{
    feature: string;
    model: string | null;
    listValueUsd: number | null;
  }>
> {
  return await db
    .select({
      feature: agentUsageLedger.feature,
      model: agentUsageLedger.modelId,
      listValueUsd: agentUsageLedger.listValueUsd,
    })
    .from(agentUsageLedger)
    .where(eq(agentUsageLedger.actorId, user.id));
}

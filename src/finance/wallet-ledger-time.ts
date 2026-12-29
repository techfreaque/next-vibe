import "server-only";

import { type SQL, sql } from "drizzle-orm";

import { creditTransactions } from "@/credits/db";
import { VIDEO_GEN_ALIAS } from "@/vibe/agent/media/video-generation/constants";
import { ApiProvider } from "@/vibe/agent/models/models";

const UUID_V7_PATTERN =
  "^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$";

/** Venice debits queued videos at submission. The customer ledger settles after delivery. */
export function walletLedgerDebitAt(apiProvider: SQL): SQL {
  const { createdAt, feature, providerJobId } = creditTransactions;
  return sql`case
    when ${apiProvider} = ${ApiProvider.VENICE_AI}
      and ${feature} = ${VIDEO_GEN_ALIAS}
      and ${providerJobId} ~* ${UUID_V7_PATTERN}
    then least(
      ${createdAt},
      timestamp 'epoch' + ('x' || left(replace(${providerJobId}, '-', ''), 12))::bit(48)::bigint * interval '1 millisecond'
    )
    else ${createdAt}
  end`;
}

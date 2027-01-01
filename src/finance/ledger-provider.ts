import "server-only";

import { type SQL, sql, type SQLWrapper } from "drizzle-orm";

import { legacyModelProviders } from "./cost-providers";

/**
 * The provider that bills a charge, NULL when none is known. It is not
 * `upstreamProvider`: that names the host behind a router and is empty for
 * media, tools and every provider that serves its models itself.
 */
export function ledgerProvider(metadata: SQLWrapper, modelId: SQLWrapper): SQL {
  return sql`COALESCE(NULLIF(${metadata}->>'apiProvider', ''), ${JSON.stringify(legacyModelProviders())}::jsonb->>${modelId}::text)`;
}

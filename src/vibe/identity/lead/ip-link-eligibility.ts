import "server-only";

import { type SQL, sql } from "drizzle-orm";

import { IP_LINK_EXEMPT_METADATA_KEY } from "./ip-key";

/**
 * Marks a visitor (`leads.metadata`) made because the browser named an
 * account's or an already exchanged visitor without proof. It gets no guest
 * credits: they would come on top of what that visitor used. Signing in opens
 * the account's.
 */
export const REFUSED_VISITOR_ID_METADATA_KEY = "refusedVisitorId";

const isMarked = (metadata: SQL, key: string): SQL<boolean> =>
  sql<boolean>`COALESCE(${metadata}->>${key}, 'false') = 'true'`;

export function isRefusedVisitor(metadata: SQL): SQL<boolean> {
  return isMarked(metadata, REFUSED_VISITOR_ID_METADATA_KEY);
}

/**
 * Whether a visitor may share the guest pool of its network. Every writer of
 * ip_match links asks this for both ends. A refused visitor stays apart: it
 * neither uses the network's shared credits nor takes them from the others.
 */
export function mayLinkByIp(metadata: SQL): SQL<boolean> {
  return sql<boolean>`(NOT ${isMarked(metadata, IP_LINK_EXEMPT_METADATA_KEY)} AND NOT ${isRefusedVisitor(metadata)})`;
}

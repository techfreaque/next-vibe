import { sql, type SQL } from "drizzle-orm";

/** Byte equality prevents the suspect text index from answering this probe. */
export function leadEmailPeerQuery(leadId: string): SQL {
  return sql`
    SELECT EXISTS (
      SELECT 1
      FROM leads current_lead
      JOIN leads peer
        ON convert_to(peer.email, 'UTF8') = convert_to(current_lead.email, 'UTF8')
        AND peer.id <> current_lead.id
      WHERE current_lead.id = ${leadId}::uuid
    ) AS "hasPeer"
  `;
}

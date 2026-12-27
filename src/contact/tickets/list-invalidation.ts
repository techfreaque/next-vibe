import "server-only";

import type { EndpointLogger } from "next-vibe/logger/types";
import {
  LeadCollection,
  SharedCollection,
} from "next-vibe/realtime/core/account-collection";
import {
  publishAccountCollectionChange,
  publishLeadCollectionChange,
  publishSharedCollectionChange,
} from "next-vibe/realtime/core/account-collection-publisher";

import type { Contact } from "../db";
import { SUPPORT_TICKETS_COLLECTION } from "./constants";

export function publishSupportTicketChanges(
  tickets: readonly Pick<Contact, "userId" | "leadId">[],
  logger: EndpointLogger,
): void {
  if (tickets.length === 0) {
    return;
  }
  const accounts = new Set<string>();
  const leads = new Set<string>();
  for (const ticket of tickets) {
    if (ticket.userId) {
      accounts.add(ticket.userId);
    } else if (ticket.leadId) {
      leads.add(ticket.leadId);
    }
  }
  for (const accountId of accounts) {
    publishAccountCollectionChange(
      accountId,
      SUPPORT_TICKETS_COLLECTION,
      logger,
    );
  }
  for (const leadId of leads) {
    publishLeadCollectionChange(leadId, LeadCollection.SUPPORT, logger);
  }
  publishSharedCollectionChange(SharedCollection.SUPPORT_QUEUE, logger);
}

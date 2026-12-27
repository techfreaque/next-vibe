/** A payload-free signal shared by the account's filtered reads and counts. */
export const ACCOUNT_COLLECTION_CHANGED = "account-collection-changed";

export function accountCollectionChannel(
  accountId: string,
  collection: string,
): string {
  return `user/${accountId}/ws-account-collection/${encodeURIComponent(collection)}`;
}

/** Global snapshots must have an explicit audience at the hub. */
export const SharedCollection = {
  SKILLS: "skills",
  SKILL_MODERATION: "skill-moderation",
  SUPPORT_QUEUE: "support-queue",
  ADMIN_TASKS: "admin-tasks",
  TOOLS: "tools",
} as const;

export type SharedCollectionValue =
  (typeof SharedCollection)[keyof typeof SharedCollection];

export function sharedCollectionChannel(
  collection: SharedCollectionValue,
): string {
  return `ws-collection/${collection}`;
}

export function sharedCollectionRequiresAdmin(
  collection: SharedCollectionValue,
): boolean {
  return (
    collection !== SharedCollection.SKILLS &&
    collection !== SharedCollection.TOOLS
  );
}

export const LeadCollection = {
  SUPPORT: "support",
} as const;

export type LeadCollectionValue =
  (typeof LeadCollection)[keyof typeof LeadCollection];

export function leadCollectionChannel(
  leadId: string,
  collection: LeadCollectionValue,
): string {
  return `user/${leadId}/ws-lead-collection/${collection}`;
}

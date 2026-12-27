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
} as const;

export type SharedCollectionValue =
  (typeof SharedCollection)[keyof typeof SharedCollection];

export function sharedCollectionChannel(
  collection: SharedCollectionValue,
): string {
  return `ws-collection/${collection}`;
}

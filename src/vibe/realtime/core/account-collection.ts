/** A payload-free signal shared by the account's filtered reads and counts. */
export const ACCOUNT_COLLECTION_CHANGED = "account-collection-changed";

export function accountCollectionChannel(
  accountId: string,
  collection: string,
): string {
  return `user/${accountId}/ws-account-collection/${encodeURIComponent(collection)}`;
}

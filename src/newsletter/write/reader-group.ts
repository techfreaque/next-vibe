/** Who a reader is to us when the mail leaves, in sending order. */
export const readerGroups = ["active", "churned", "never"] as const;
export type ReaderGroup = (typeof readerGroups)[number];

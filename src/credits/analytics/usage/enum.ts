/**
 * Credit usage report filters.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Who spent the credits: signed-in accounts, anonymous guests (leads) or people deleted since. */
export const {
  enum: UsageActor,
  options: UsageActorOptions,
  Value: UsageActorValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.actor.all",
  USERS: "enums.actor.users",
  GUESTS: "enums.actor.guests",
  DELETED: "enums.actor.deleted",
});

/** Columns the list of people can be sorted by, over everybody. */
export const PEOPLE_COLUMNS = [
  "spender",
  "last",
  "answers",
  "credits",
  "usd",
  "costUsd",
  "planValueUsd",
  "marginPct",
  "freeShare",
  "purchasedShare",
  "subscriptionShare",
  "grantsShare",
  "unknownShare",
] as const;
export type PeopleColumn = (typeof PEOPLE_COLUMNS)[number];

/** Which credits were spent: the monthly free allowance or pack credits. */
export const {
  enum: UsageCreditKind,
  options: UsageCreditKindOptions,
  Value: UsageCreditKindValue,
} = createEnumOptions(scopedTranslation, {
  ALL: "enums.creditKind.all",
  FREE: "enums.creditKind.free",
  PACK: "enums.creditKind.pack",
  PURCHASED: "enums.creditKind.purchased",
  SUBSCRIPTION: "enums.creditKind.subscription",
  GRANTS: "enums.creditKind.grants",
});

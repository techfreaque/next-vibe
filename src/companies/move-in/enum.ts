import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const {
  enum: MoveInKind,
  options: MoveInKindOptions,
  Value: MoveInKindValue,
} = createEnumOptions(scopedTranslation, {
  CUSTOMERS: "kinds.customers",
  SUPPLIERS: "kinds.suppliers",
  PRODUCTS: "kinds.products",
});

export const MoveInKindDB = [
  MoveInKind.CUSTOMERS,
  MoveInKind.SUPPLIERS,
  MoveInKind.PRODUCTS,
] as const;

export const MOVE_IN_SOURCES = ["lexoffice", "sevdesk", "other"] as const;
export type MoveInSource = (typeof MOVE_IN_SOURCES)[number];

export const MOVE_IN_STATUSES = [
  "ready",
  "created",
  "exists",
  "error",
] as const;
export type MoveInStatus = (typeof MOVE_IN_STATUSES)[number];

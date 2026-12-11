/**
 * Sales register enums
 * The channel is a field of a sale, never a separate model.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Where a sale happened. */
export const {
  enum: SalesChannel,
  options: SalesChannelOptions,
  Value: SalesChannelValue,
} = createEnumOptions(scopedTranslation, {
  WEBSITE: "enums.channel.website",
  POS: "enums.channel.pos",
  INVOICE: "enums.channel.invoice",
});

/** A sale or a refund (credit note, POS return, provider refund). */
export const {
  enum: SaleKind,
  options: SaleKindOptions,
  Value: SaleKindValue,
} = createEnumOptions(scopedTranslation, {
  SALE: "enums.kind.sale",
  REFUND: "enums.kind.refund",
});

export const SalesChannelDB = [
  SalesChannel.WEBSITE,
  SalesChannel.POS,
  SalesChannel.INVOICE,
] as const;
export const SaleKindDB = [SaleKind.SALE, SaleKind.REFUND] as const;

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

export const { enum: ColdMode } = createEnumOptions(scopedTranslation, {
  open: "mode.open",
  verifiedOnly: "mode.verifiedOnly",
  trickle: "mode.trickle",
  coldCap: "mode.coldCap",
  hardStop: "mode.hardStop",
  trickleCap: "mode.trickleCap",
});

export const { enum: WaveOutcome } = createEnumOptions(scopedTranslation, {
  complete: "result.complete",
  stopped: "result.stopped",
  sendLockBusy: "result.sendLockBusy",
  coldCap: "mode.coldCap",
  hardStop: "mode.hardStop",
  trickleCap: "mode.trickleCap",
  followupCap: "result.followupCap",
  hourlyCap: "result.hourlyCap",
  mailboxUnavailable: "result.mailboxUnavailable",
  deliveryUncertain: "result.deliveryUncertain",
  ledgerUncertain: "result.ledgerUncertain",
});

export const { enum: AddressStatus } = createEnumOptions(scopedTranslation, {
  verified: "status.verified",
  unverified: "status.unverified",
  fail: "status.fail",
});

export const { enum: AddressReason } = createEnumOptions(scopedTranslation, {
  syntax: "reason.syntax",
  optOut: "reason.optOut",
  junk: "reason.junk",
  bounced: "reason.bounced",
  cache: "reason.cache",
  offline: "reason.offline",
  dnsUnavailable: "reason.dnsUnavailable",
  noMx: "reason.noMx",
  parked: "reason.parked",
  confirmed: "reason.confirmed",
  nonexistent: "reason.nonexistent",
  catchAll: "reason.catchAll",
  inconclusive: "reason.inconclusive",
  domainHold: "reason.domainHold",
});

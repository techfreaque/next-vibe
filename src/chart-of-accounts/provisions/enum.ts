/**
 * Client-safe enum constants and regex validators for Provisions & Impairment Allowances.
 *
 * Never import from `db.ts` in client components or endpoint definitions — import from here.
 */

export const PROVISION_KINDS = [
  "BAD_DEBT_ALLOWANCE",
  "INVENTORY_IMPAIRMENT",
  "ASSET_IMPAIRMENT",
  "LEGAL_PROVISION",
  "WARRANTY_PROVISION",
  "TAX_PROVISION",
  "UNUSED_VACATION_PROVISION",
  "OTHER_PROVISION",
] as const;

export type ProvisionKind = (typeof PROVISION_KINDS)[number];

export const PROVISION_STATUSES = [
  "DRAFT",
  "POSTED",
  "PARTIALLY_RELEASED",
  "RELEASED",
  "UTILIZED",
] as const;

export type ProvisionStatus = (typeof PROVISION_STATUSES)[number];

export const PROVISION_EVENT_TYPES = [
  "POST",
  "INCREASE",
  "UTILIZE",
  "RELEASE",
] as const;

export type ProvisionEventType = (typeof PROVISION_EVENT_TYPES)[number];

export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u;

export const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/u;

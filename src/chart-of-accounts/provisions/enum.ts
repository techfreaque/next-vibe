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

export const ProvisionKindOptions = [
  { value: "BAD_DEBT_ALLOWANCE", label: "kind.BAD_DEBT_ALLOWANCE" as const },
  {
    value: "INVENTORY_IMPAIRMENT",
    label: "kind.INVENTORY_IMPAIRMENT" as const,
  },
  { value: "ASSET_IMPAIRMENT", label: "kind.ASSET_IMPAIRMENT" as const },
  { value: "LEGAL_PROVISION", label: "kind.LEGAL_PROVISION" as const },
  { value: "WARRANTY_PROVISION", label: "kind.WARRANTY_PROVISION" as const },
  { value: "TAX_PROVISION", label: "kind.TAX_PROVISION" as const },
  {
    value: "UNUSED_VACATION_PROVISION",
    label: "kind.UNUSED_VACATION_PROVISION" as const,
  },
  { value: "OTHER_PROVISION", label: "kind.OTHER_PROVISION" as const },
] as const;

export const ProvisionStatusOptions = [
  { value: "DRAFT", label: "status.DRAFT" as const },
  { value: "POSTED", label: "status.POSTED" as const },
  { value: "PARTIALLY_RELEASED", label: "status.PARTIALLY_RELEASED" as const },
  { value: "RELEASED", label: "status.RELEASED" as const },
  { value: "UTILIZED", label: "status.UTILIZED" as const },
] as const;

export const ProvisionEventTypeOptions = [
  { value: "POST", label: "eventType.POST" as const },
  { value: "INCREASE", label: "eventType.INCREASE" as const },
  { value: "UTILIZE", label: "eventType.UTILIZE" as const },
  { value: "RELEASE", label: "eventType.RELEASE" as const },
] as const;

export const ISO_DATE_REGEX = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/u;

export const CURRENCY_CODE_REGEX = /^[A-Z]{3}$/u;

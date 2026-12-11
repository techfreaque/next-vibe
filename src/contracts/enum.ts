/**
 * Contract enums. Stored values are the translation keys; DB columns use
 * text() with these arrays, never pgEnum.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Who the contract is with: a customer (we sell) or a supplier (we buy). */
export const { enum: ContractKind, options: ContractKindOptions } =
  createEnumOptions(scopedTranslation, {
    CUSTOMER: "enums.kind.customer",
    VENDOR: "enums.kind.vendor",
  });
export const ContractKindDB = [
  ContractKind.CUSTOMER,
  ContractKind.VENDOR,
] as const;
export type ContractKindValue = (typeof ContractKindDB)[number];

/** Lifecycle: drafted, signed and running, ran out, or ended early. */
export const { enum: ContractStatus, options: ContractStatusOptions } =
  createEnumOptions(scopedTranslation, {
    DRAFT: "enums.status.draft",
    ACTIVE: "enums.status.active",
    EXPIRED: "enums.status.expired",
    TERMINATED: "enums.status.terminated",
  });
export const ContractStatusDB = [
  ContractStatus.DRAFT,
  ContractStatus.ACTIVE,
  ContractStatus.EXPIRED,
  ContractStatus.TERMINATED,
] as const;
export type ContractStatusValue = (typeof ContractStatusDB)[number];

/** What a user does with the whole contract. */
export const { enum: ContractAction, options: ContractActionOptions } =
  createEnumOptions(scopedTranslation, {
    ACTIVATE: "enums.action.activate",
    RENEW: "enums.action.renew",
    TERMINATE: "enums.action.terminate",
  });
export const ContractActionDB = [
  ContractAction.ACTIVATE,
  ContractAction.RENEW,
  ContractAction.TERMINATE,
] as const;

/** A deliverable or payment step agreed in the contract. */
export const { enum: MilestoneStatus, options: MilestoneStatusOptions } =
  createEnumOptions(scopedTranslation, {
    OPEN: "enums.milestoneStatus.open",
    DONE: "enums.milestoneStatus.done",
    INVOICED: "enums.milestoneStatus.invoiced",
    CANCELLED: "enums.milestoneStatus.cancelled",
  });
export const MilestoneStatusDB = [
  MilestoneStatus.OPEN,
  MilestoneStatus.DONE,
  MilestoneStatus.INVOICED,
  MilestoneStatus.CANCELLED,
] as const;
export type MilestoneStatusValue = (typeof MilestoneStatusDB)[number];

export const { enum: MilestoneAction, options: MilestoneActionOptions } =
  createEnumOptions(scopedTranslation, {
    COMPLETE: "enums.milestoneAction.complete",
    INVOICE: "enums.milestoneAction.invoice",
    CANCEL: "enums.milestoneAction.cancel",
    REOPEN: "enums.milestoneAction.reopen",
  });
export const MilestoneActionDB = [
  MilestoneAction.COMPLETE,
  MilestoneAction.INVOICE,
  MilestoneAction.CANCEL,
  MilestoneAction.REOPEN,
] as const;

/** Billing document linked to a contract. */
export const {
  enum: ContractDocumentType,
  options: ContractDocumentTypeOptions,
} = createEnumOptions(scopedTranslation, {
  INVOICE: "enums.documentType.invoice",
  BILL: "enums.documentType.bill",
});
export const ContractDocumentTypeDB = [
  ContractDocumentType.INVOICE,
  ContractDocumentType.BILL,
] as const;
export type ContractDocumentTypeValue = (typeof ContractDocumentTypeDB)[number];

/** How close a running contract is to its end. Computed, never stored. */
export const { enum: ExpiryState, options: ExpiryStateOptions } =
  createEnumOptions(scopedTranslation, {
    OPEN_ENDED: "enums.expiry.openEnded",
    RUNNING: "enums.expiry.running",
    ACT_NOW: "enums.expiry.actNow",
    NOTICE_PASSED: "enums.expiry.noticePassed",
    ENDED: "enums.expiry.ended",
  });
export const ExpiryStateDB = [
  ExpiryState.OPEN_ENDED,
  ExpiryState.RUNNING,
  ExpiryState.ACT_NOW,
  ExpiryState.NOTICE_PASSED,
  ExpiryState.ENDED,
] as const;
export type ExpiryStateValue = (typeof ExpiryStateDB)[number];

/** Direction of a price difference against the contract. */
export const { enum: PriceDeviation, options: PriceDeviationOptions } =
  createEnumOptions(scopedTranslation, {
    ABOVE: "enums.deviation.above",
    BELOW: "enums.deviation.below",
    NOT_IN_CONTRACT: "enums.deviation.notInContract",
  });
export const PriceDeviationDB = [
  PriceDeviation.ABOVE,
  PriceDeviation.BELOW,
  PriceDeviation.NOT_IN_CONTRACT,
] as const;
export type PriceDeviationValue = (typeof PriceDeviationDB)[number];

/** Plain state of a linked invoice or bill, mapped from the payment statuses. */
export const { enum: DocumentState, options: DocumentStateOptions } =
  createEnumOptions(scopedTranslation, {
    DRAFT: "enums.documentState.draft",
    OPEN: "enums.documentState.open",
    PAID: "enums.documentState.paid",
    DISPUTED: "enums.documentState.disputed",
    CANCELLED: "enums.documentState.cancelled",
  });
export const DocumentStateDB = [
  DocumentState.DRAFT,
  DocumentState.OPEN,
  DocumentState.PAID,
  DocumentState.DISPUTED,
  DocumentState.CANCELLED,
] as const;
export type DocumentStateValue = (typeof DocumentStateDB)[number];

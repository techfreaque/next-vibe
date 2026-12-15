/**
 * Sourcing enums: purchase requisitions, requests for quotation and supplier
 * quotes. Stored values are the translation keys; DB columns use text() with
 * these arrays, never pgEnum.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Lifecycle of an internal purchase request. */
export const { enum: RequisitionStatus, options: RequisitionStatusOptions } =
  createEnumOptions(scopedTranslation, {
    SUBMITTED: "enums.requisitionStatus.submitted",
    APPROVED: "enums.requisitionStatus.approved",
    REJECTED: "enums.requisitionStatus.rejected",
    SOURCING: "enums.requisitionStatus.sourcing",
    ORDERED: "enums.requisitionStatus.ordered",
    CANCELLED: "enums.requisitionStatus.cancelled",
  });
export const RequisitionStatusDB = [
  RequisitionStatus.SUBMITTED,
  RequisitionStatus.APPROVED,
  RequisitionStatus.REJECTED,
  RequisitionStatus.SOURCING,
  RequisitionStatus.ORDERED,
  RequisitionStatus.CANCELLED,
] as const;
export type RequisitionStatusValue = (typeof RequisitionStatusDB)[number];

/** What an approver (or the requester, for cancel) does with a request. */
export const {
  enum: RequisitionDecision,
  options: RequisitionDecisionOptions,
} = createEnumOptions(scopedTranslation, {
  APPROVE: "enums.requisitionDecision.approve",
  REJECT: "enums.requisitionDecision.reject",
  CANCEL: "enums.requisitionDecision.cancel",
});
export const RequisitionDecisionDB = [
  RequisitionDecision.APPROVE,
  RequisitionDecision.REJECT,
  RequisitionDecision.CANCEL,
] as const;

/** An approved request becomes a draft purchase order or a request for quotation. */
export const { enum: ConvertTarget, options: ConvertTargetOptions } =
  createEnumOptions(scopedTranslation, {
    ORDER: "enums.convertTarget.order",
    RFQ: "enums.convertTarget.rfq",
  });
export const ConvertTargetDB = [
  ConvertTarget.ORDER,
  ConvertTarget.RFQ,
] as const;

/** A request for quotation is open until a supplier is awarded or it is cancelled. */
export const { enum: RfqStatus, options: RfqStatusOptions } = createEnumOptions(
  scopedTranslation,
  {
    OPEN: "enums.rfqStatus.open",
    AWARDED: "enums.rfqStatus.awarded",
    CANCELLED: "enums.rfqStatus.cancelled",
  },
);
export const RfqStatusDB = [
  RfqStatus.OPEN,
  RfqStatus.AWARDED,
  RfqStatus.CANCELLED,
] as const;
export type RfqStatusValue = (typeof RfqStatusDB)[number];

/** Answer state of one invited supplier. */
export const { enum: RfqVendorStatus, options: RfqVendorStatusOptions } =
  createEnumOptions(scopedTranslation, {
    INVITED: "enums.rfqVendorStatus.invited",
    QUOTED: "enums.rfqVendorStatus.quoted",
    DECLINED: "enums.rfqVendorStatus.declined",
  });
export const RfqVendorStatusDB = [
  RfqVendorStatus.INVITED,
  RfqVendorStatus.QUOTED,
  RfqVendorStatus.DECLINED,
] as const;
export type RfqVendorStatusValue = (typeof RfqVendorStatusDB)[number];

/** Supplier rating band from the weighted performance score. */
export const { enum: VendorRating, options: VendorRatingOptions } =
  createEnumOptions(scopedTranslation, {
    GOOD: "enums.vendorRating.good",
    WATCH: "enums.vendorRating.watch",
    AT_RISK: "enums.vendorRating.atRisk",
    NO_DATA: "enums.vendorRating.noData",
  });
export const VendorRatingDB = [
  VendorRating.GOOD,
  VendorRating.WATCH,
  VendorRating.AT_RISK,
  VendorRating.NO_DATA,
] as const;
export type VendorRatingValue = (typeof VendorRatingDB)[number];

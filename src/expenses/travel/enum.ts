/**
 * Travel and fleet enums. Stored values are the translation keys (same as
 * the expenses module); DB columns use text() with these arrays.
 */

import { createEnumOptions } from "next-vibe/unified-ui/_shared/enum";

import { scopedTranslation } from "./i18n";

/** Travel order lifecycle: requested, authorised (or rejected), settled. */
export const { enum: TravelOrderStatus, options: TravelOrderStatusOptions } =
  createEnumOptions(scopedTranslation, {
    REQUESTED: "enums.status.requested",
    APPROVED: "enums.status.approved",
    REJECTED: "enums.status.rejected",
    SETTLED: "enums.status.settled",
    WITHDRAWN: "enums.status.withdrawn",
  });
export const TravelOrderStatusDB = [
  TravelOrderStatus.REQUESTED,
  TravelOrderStatus.APPROVED,
  TravelOrderStatus.REJECTED,
  TravelOrderStatus.SETTLED,
  TravelOrderStatus.WITHDRAWN,
] as const;

export const { enum: TravelTransport, options: TravelTransportOptions } =
  createEnumOptions(scopedTranslation, {
    COMPANY_VEHICLE: "enums.transport.companyVehicle",
    PRIVATE_CAR: "enums.transport.privateCar",
    PUBLIC_TRANSPORT: "enums.transport.publicTransport",
    OTHER: "enums.transport.other",
  });
export const TravelTransportDB = [
  TravelTransport.COMPANY_VEHICLE,
  TravelTransport.PRIVATE_CAR,
  TravelTransport.PUBLIC_TRANSPORT,
  TravelTransport.OTHER,
] as const;

export const { enum: TravelDecision, options: TravelDecisionOptions } =
  createEnumOptions(scopedTranslation, {
    APPROVE: "enums.decision.approve",
    REJECT: "enums.decision.reject",
  });
export const TravelDecisionDB = [
  TravelDecision.APPROVE,
  TravelDecision.REJECT,
] as const;

export const { enum: TripPurpose, options: TripPurposeOptions } =
  createEnumOptions(scopedTranslation, {
    BUSINESS: "enums.tripPurpose.business",
    PRIVATE: "enums.tripPurpose.private",
  });
export const TripPurposeDB = [
  TripPurpose.BUSINESS,
  TripPurpose.PRIVATE,
] as const;

export const { enum: VehicleFuel, options: VehicleFuelOptions } =
  createEnumOptions(scopedTranslation, {
    PETROL: "enums.fuel.petrol",
    DIESEL: "enums.fuel.diesel",
    HYBRID: "enums.fuel.hybrid",
    PLUG_IN_HYBRID: "enums.fuel.plugInHybrid",
    ELECTRIC: "enums.fuel.electric",
    GAS: "enums.fuel.gas",
  });
export const VehicleFuelDB = [
  VehicleFuel.PETROL,
  VehicleFuel.DIESEL,
  VehicleFuel.HYBRID,
  VehicleFuel.PLUG_IN_HYBRID,
  VehicleFuel.ELECTRIC,
  VehicleFuel.GAS,
] as const;

/** How the company has the car. A private one belongs to the driver. */
export const { enum: VehicleOwnership, options: VehicleOwnershipOptions } =
  createEnumOptions(scopedTranslation, {
    BOUGHT: "enums.ownership.bought",
    LEASED: "enums.ownership.leased",
    RENTED: "enums.ownership.rented",
    PRIVATE: "enums.ownership.private",
  });
export const VehicleOwnershipDB = [
  VehicleOwnership.BOUGHT,
  VehicleOwnership.LEASED,
  VehicleOwnership.RENTED,
  VehicleOwnership.PRIVATE,
] as const;

/** What the entered kilometres of a trip cover. Stored is always the whole way. */
export const { enum: TripDistanceWay, options: TripDistanceWayOptions } =
  createEnumOptions(scopedTranslation, {
    BOTH: "enums.distanceWay.both",
    ONE_WAY: "enums.distanceWay.oneWay",
  });
export const TripDistanceWayDB = [
  TripDistanceWay.BOTH,
  TripDistanceWay.ONE_WAY,
] as const;

/** Logbook findings. */
export const { enum: LogbookIssue, options: LogbookIssueOptions } =
  createEnumOptions(scopedTranslation, {
    GAP: "enums.issue.gap",
    OVERLAP: "enums.issue.overlap",
    ORDER: "enums.issue.order",
  });
export const LogbookIssueDB = [
  LogbookIssue.GAP,
  LogbookIssue.OVERLAP,
  LogbookIssue.ORDER,
] as const;

/** What happened to a drive after it was entered. */
export const { enum: TripChangeKind, options: TripChangeKindOptions } =
  createEnumOptions(scopedTranslation, {
    CORRECTED: "enums.tripChange.corrected",
    CANCELLED: "enums.tripChange.cancelled",
  });
export const TripChangeKindDB = [
  TripChangeKind.CORRECTED,
  TripChangeKind.CANCELLED,
] as const;

/** The values of a drive whose changes the history names. */
export const TripFields = [
  "tripDate",
  "route",
  "occasion",
  "purpose",
  "odometerStart",
  "odometerEnd",
  "driver",
  "travelOrder",
  "fuelLitres",
  "fuelCost",
] as const;
export type TripField = (typeof TripFields)[number];

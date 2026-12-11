"use client";

import { Button } from "next-vibe/ui/components/button";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

import {
  RequisitionStatus,
  type RequisitionStatusValue,
  RfqStatus,
  type RfqStatusValue,
  RfqVendorStatus,
  type RfqVendorStatusValue,
  VendorRating,
  type VendorRatingValue,
} from "./enum";

type Variant = "success" | "warning" | "danger" | "info" | "muted";

/** Status pill for table cells (keeps JSX out of cell object literals). */
export function cellPill(
  status: string,
  label: string,
  variant: Variant,
): JSX.Element {
  return <StatusPill status={status} label={label} variant={variant} />;
}

/** Small outline button for table cells. */
export function cellButton(label: string, onClick: () => void): JSX.Element {
  return (
    <Button size="sm" variant="outline" onClick={onClick}>
      {label}
    </Button>
  );
}

export function requisitionVariant(status: RequisitionStatusValue): Variant {
  switch (status) {
    case RequisitionStatus.SUBMITTED:
      return "warning";
    case RequisitionStatus.APPROVED:
    case RequisitionStatus.SOURCING:
      return "info";
    case RequisitionStatus.ORDERED:
      return "success";
    case RequisitionStatus.REJECTED:
      return "danger";
    default:
      return "muted";
  }
}

export function rfqVariant(status: RfqStatusValue): Variant {
  switch (status) {
    case RfqStatus.OPEN:
      return "info";
    case RfqStatus.AWARDED:
      return "success";
    default:
      return "muted";
  }
}

export function rfqVendorVariant(status: RfqVendorStatusValue): Variant {
  switch (status) {
    case RfqVendorStatus.QUOTED:
      return "success";
    case RfqVendorStatus.DECLINED:
      return "muted";
    default:
      return "warning";
  }
}

export function ratingVariant(rating: VendorRatingValue): Variant {
  switch (rating) {
    case VendorRating.GOOD:
      return "success";
    case VendorRating.WATCH:
      return "warning";
    case VendorRating.AT_RISK:
      return "danger";
    default:
      return "muted";
  }
}

/** 0..1 share as a whole percent, or a dash. */
export function percent(value: number | null): string {
  return value === null ? "-" : `${Math.round(value * 100)} %`;
}

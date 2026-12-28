"use client";

import { Button } from "next-vibe/ui/components/button";
import { StatusPill } from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

import {
  ContractStatus,
  type ContractStatusValue,
  DocumentState,
  type DocumentStateValue,
  ExpiryState,
  type ExpiryStateValue,
  MilestoneStatus,
  type MilestoneStatusValue,
  PriceDeviation,
  type PriceDeviationValue,
} from "../enum";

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

export function statusVariant(status: ContractStatusValue): Variant {
  switch (status) {
    case ContractStatus.ACTIVE:
      return "success";
    case ContractStatus.DRAFT:
      return "info";
    case ContractStatus.TERMINATED:
      return "danger";
    default:
      return "muted";
  }
}

export function expiryVariant(state: ExpiryStateValue): Variant {
  switch (state) {
    case ExpiryState.ACT_NOW:
      return "warning";
    case ExpiryState.NOTICE_PASSED:
      return "danger";
    case ExpiryState.RUNNING:
    case ExpiryState.OPEN_ENDED:
      return "success";
    default:
      return "muted";
  }
}

export function milestoneVariant(status: MilestoneStatusValue): Variant {
  switch (status) {
    case MilestoneStatus.DONE:
      return "info";
    case MilestoneStatus.INVOICED:
      return "success";
    case MilestoneStatus.CANCELLED:
      return "muted";
    default:
      return "warning";
  }
}

export function documentVariant(state: DocumentStateValue): Variant {
  switch (state) {
    case DocumentState.PAID:
      return "success";
    case DocumentState.OPEN:
      return "info";
    case DocumentState.DISPUTED:
      return "danger";
    default:
      return "muted";
  }
}

export function deviationVariant(deviation: PriceDeviationValue): Variant {
  switch (deviation) {
    case PriceDeviation.ABOVE:
      return "danger";
    case PriceDeviation.BELOW:
      return "warning";
    default:
      return "info";
  }
}

/** 0..1 share as a percent with one decimal, or a dash. */
export function percent(value: number | null): string {
  return value === null
    ? "-"
    : `${(Math.round(value * 1000) / 10).toFixed(1)} %`;
}

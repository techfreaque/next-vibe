"use client";

import { StatusPill } from "next-vibe/ui/components/status-pill";
import type { JSX } from "react";

import { MandateStatus, type MandateStatusValue } from "../enum";

const MANDATE_VARIANTS = {
  [MandateStatus.ACTIVE]: "success",
  [MandateStatus.EXPIRED]: "warning",
  [MandateStatus.REVOKED]: "muted",
} as const satisfies Record<MandateStatusValue, string>;

export function mandateVariant(
  status: MandateStatusValue,
): (typeof MANDATE_VARIANTS)[MandateStatusValue] {
  return MANDATE_VARIANTS[status];
}

export function MandatePill({
  status,
  label,
}: {
  status: MandateStatusValue;
  label: string;
}): JSX.Element {
  return (
    <StatusPill
      status={status}
      label={label}
      variant={mandateVariant(status)}
    />
  );
}

/** An IBAN in groups of four, as on a bank card. */
export function groupedIban(iban: string): string {
  return iban.replaceAll(/\s/g, "").replaceAll(/(.{4})(?=.)/g, "$1 ");
}

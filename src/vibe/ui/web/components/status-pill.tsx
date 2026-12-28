import type * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { ENUM_TONE_CLASS } from "../../../unified-ui/_shared/tone";
import type { StyleType } from "../utils/style-type";

export type StatusPillVariant =
  | "default"
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "muted"
  | "cancelled";

export type StatusPillProps = {
  status: string;
  variant?: StatusPillVariant;
  label?: string;
} & StyleType;

// Same palette as enum badges (unified-ui/_shared/tone.ts): muted is the
// draft grey, cancelled the faded, struck look for void/cancelled records.
const variantClasses: Record<StatusPillVariant, string> = {
  default: "border-transparent bg-primary/10 text-primary",
  success: ENUM_TONE_CLASS.success,
  warning: ENUM_TONE_CLASS.warning,
  danger: ENUM_TONE_CLASS.danger,
  info: ENUM_TONE_CLASS.info,
  muted: ENUM_TONE_CLASS.neutral,
  cancelled: ENUM_TONE_CLASS.muted,
};

export function StatusPill({
  status,
  variant = "default",
  label,
  className,
  style,
}: StatusPillProps): React.JSX.Element {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 text-xs font-medium",
        variantClasses[variant],
        className,
      )}
      style={style}
    >
      {label ?? status}
    </span>
  );
}
StatusPill.displayName = "StatusPill";

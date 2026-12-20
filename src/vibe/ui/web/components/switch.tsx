"use client";

import * as SwitchPrimitives from "@radix-ui/react-switch";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import type { StyleType } from "../utils/style-type";

// Cross-platform types
export type SwitchRootProps = {
  "aria-label"?: string;
  checked?: boolean;
  defaultChecked?: boolean;
  onCheckedChange?: (checked: boolean) => void;
  disabled?: boolean;
  name?: string;
  value?: string;
  required?: boolean;
  children?: React.ReactNode;
  id?: string;
  onBlur?: () => void;
} & StyleType;

export function Switch({
  className,
  style,
  children,
  checked,
  defaultChecked,
  onCheckedChange,
  disabled,
  name,
  value,
  required,
  id,
  onBlur,
  "aria-label": accessibleName,
}: SwitchRootProps): React.JSX.Element {
  return (
    <SwitchPrimitives.Root
      className={cn(
        "peer inline-flex h-5 w-9 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
        className,
      )}
      style={style}
      checked={checked}
      defaultChecked={defaultChecked}
      onCheckedChange={onCheckedChange}
      disabled={disabled}
      name={name}
      value={value}
      required={required}
      id={id}
      onBlur={onBlur}
      aria-label={accessibleName}
    >
      <SwitchPrimitives.Thumb
        className={cn(
          "pointer-events-none relative left-0 block h-4 w-4 shrink-0 rounded-full bg-background shadow-lg ring-0 translate-x-0 transition-[left,translate] data-[state=checked]:left-full data-[state=checked]:-translate-x-full",
        )}
      />
      {children}
    </SwitchPrimitives.Root>
  );
}
Switch.displayName = SwitchPrimitives.Root.displayName;

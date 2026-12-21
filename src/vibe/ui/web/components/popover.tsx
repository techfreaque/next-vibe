"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { FormBoundaryReset } from "../../../unified-ui/_shared/form-nesting";
import type { StyleType } from "../utils/style-type";

// Cross-platform types
export interface PopoverRootProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  modal?: boolean;
}

export interface PopoverTriggerProps {
  asChild?: boolean;
  children?: React.ReactNode;
}

export interface PopoverAnchorProps {
  asChild?: boolean;
  children?: React.ReactNode;
}

export interface PopoverPortalProps {
  children?: React.ReactNode;
  forceMount?: true;
  container?: HTMLElement | null;
}

export type PopoverContentProps = {
  children?: React.ReactNode;
  align?: "start" | "center" | "end";
  sideOffset?: number;
  alignOffset?: number;
  side?: "top" | "right" | "bottom" | "left";
  avoidCollisions?: boolean;
  collisionPadding?:
    | number
    | Partial<Record<"top" | "right" | "bottom" | "left", number>>;
  collisionBoundary?: Element | null | Array<Element | null>;
  onOpenAutoFocus?: (event: Event) => void;
  onCloseAutoFocus?: (event: Event) => void;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: Event) => void;
  onInteractOutside?: (event: Event) => void;
  forceMount?: true;
  id?: string;
  container?: HTMLElement | null;
  noPortal?: boolean;
} & StyleType;

export type PopoverCloseProps = {
  children?: React.ReactNode;
  asChild?: boolean;
} & StyleType;

export function Popover({
  children,
  ...props
}: PopoverRootProps): React.JSX.Element {
  return <PopoverPrimitive.Root {...props}>{children}</PopoverPrimitive.Root>;
}
Popover.displayName = PopoverPrimitive.Root.displayName;

export function PopoverTrigger({
  children,
  asChild,
  ...props
}: PopoverTriggerProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Trigger asChild={asChild} {...props}>
      {children}
    </PopoverPrimitive.Trigger>
  );
}
PopoverTrigger.displayName = PopoverPrimitive.Trigger.displayName;

export function PopoverAnchor({
  children,
  asChild,
  ...props
}: PopoverAnchorProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Anchor asChild={asChild} {...props}>
      {children}
    </PopoverPrimitive.Anchor>
  );
}
PopoverAnchor.displayName = PopoverPrimitive.Anchor.displayName;

export function PopoverPortal({
  children,
  forceMount,
  container,
}: PopoverPortalProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Portal forceMount={forceMount} container={container}>
      <FormBoundaryReset>{children}</FormBoundaryReset>
    </PopoverPrimitive.Portal>
  );
}
PopoverPortal.displayName = PopoverPrimitive.Portal.displayName;

export function PopoverContent({
  className,
  style,
  align = "center",
  sideOffset = 4,
  alignOffset,
  side,
  avoidCollisions,
  collisionPadding,
  collisionBoundary,
  onOpenAutoFocus,
  onCloseAutoFocus,
  onEscapeKeyDown,
  onPointerDownOutside,
  onInteractOutside,
  forceMount,
  id,
  container,
  noPortal,
  children,
}: PopoverContentProps): React.JSX.Element {
  const content = (
    <PopoverPrimitive.Content
      align={align}
      sideOffset={sideOffset}
      alignOffset={alignOffset}
      side={side}
      avoidCollisions={avoidCollisions}
      collisionPadding={collisionPadding}
      collisionBoundary={collisionBoundary}
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
      onEscapeKeyDown={onEscapeKeyDown}
      onPointerDownOutside={onPointerDownOutside}
      onInteractOutside={onInteractOutside}
      forceMount={forceMount}
      {...(id !== undefined ? { id } : {})}
      className={cn(
        "z-[500] w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className,
      )}
      style={style}
    >
      {children}
    </PopoverPrimitive.Content>
  );
  if (noPortal) {
    return content;
  }
  return (
    <PopoverPrimitive.Portal container={container}>
      <FormBoundaryReset>{content}</FormBoundaryReset>
    </PopoverPrimitive.Portal>
  );
}
PopoverContent.displayName = PopoverPrimitive.Content.displayName;

export function PopoverClose({
  children,
  className,
  style,
  asChild,
}: PopoverCloseProps): React.JSX.Element {
  return (
    <PopoverPrimitive.Close
      asChild={asChild}
      className={className}
      style={style}
    >
      {children}
    </PopoverPrimitive.Close>
  );
}
PopoverClose.displayName = PopoverPrimitive.Close.displayName;

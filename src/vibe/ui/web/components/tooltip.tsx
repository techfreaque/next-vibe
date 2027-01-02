"use client";

import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { useTouchDismiss } from "../hooks/use-touch-dismiss";
import type { StyleType } from "../utils/style-type";

export interface TooltipProviderProps {
  children?: React.ReactNode;
  delayDuration?: number;
  skipDelayDuration?: number;
  disableHoverableContent?: boolean;
}

export interface TooltipRootProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  delayDuration?: number;
}

export interface TooltipTriggerProps {
  asChild?: boolean;
  children?: React.ReactNode;
}

export type TooltipContentProps = {
  children?: React.ReactNode;
  sideOffset?: number;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  alignOffset?: number;
  onEscapeKeyDown?: (event: KeyboardEvent) => void;
  onPointerDownOutside?: (event: Event) => void;
  /**
   * For tooltips a tap keeps open: called on a touch outside and on scroll, so
   * the owner can drop its pinned state.
   */
  onTouchDismiss?: () => void;
  hidden?: boolean;
  portalHost?: string;
} & StyleType;

export interface TooltipPortalProps {
  children?: React.ReactNode;
  container?: HTMLElement | null;
  forceMount?: boolean;
}

export function TooltipProvider({
  children,
  delayDuration,
  skipDelayDuration,
  disableHoverableContent,
}: TooltipProviderProps): React.JSX.Element {
  return (
    <TooltipPrimitive.Provider
      delayDuration={delayDuration}
      skipDelayDuration={skipDelayDuration}
      disableHoverableContent={disableHoverableContent}
    >
      {children}
    </TooltipPrimitive.Provider>
  );
}

const TooltipTriggerRefContext =
  React.createContext<React.RefObject<HTMLButtonElement | null> | null>(null);

export function Tooltip(props: TooltipRootProps): React.JSX.Element {
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  return (
    <TooltipTriggerRefContext.Provider value={triggerRef}>
      <TooltipPrimitive.Root {...props} />
    </TooltipTriggerRefContext.Provider>
  );
}

export function TooltipTrigger(props: TooltipTriggerProps): React.JSX.Element {
  const triggerRef = React.useContext(TooltipTriggerRefContext);
  return (
    <TooltipPrimitive.Trigger
      {...props}
      ref={triggerRef}
      // A dialog that opens puts the focus on its first button. That is nobody
      // asking for help, so it opens no tooltip.
      onFocus={(event) => {
        const dialog = event.currentTarget.closest("[role=dialog]");
        if (dialog && !dialog.contains(event.relatedTarget)) {
          event.preventDefault();
        }
      }}
    />
  );
}

/** Mounted inside the content, so it listens only while the tooltip is open. */
function TooltipTouchDismiss({
  contentRef,
  onDismiss,
}: {
  contentRef: React.RefObject<HTMLDivElement | null>;
  onDismiss: () => void;
}): null {
  const ownRef = React.useRef<HTMLButtonElement | null>(null);
  const triggerRef = React.useContext(TooltipTriggerRefContext) ?? ownRef;
  useTouchDismiss({ open: true, triggerRef, contentRef, onDismiss });
  return null;
}

export function TooltipContent({
  className,
  style,
  sideOffset = 4,
  onTouchDismiss,
  children,
  ...props
}: TooltipContentProps): React.JSX.Element {
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  return (
    <TooltipPrimitive.Content
      ref={contentRef}
      sideOffset={sideOffset}
      className={cn(
        "z-[550] overflow-hidden rounded-md bg-primary px-3 py-1.5 text-xs text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
        className,
      )}
      style={style}
      {...props}
    >
      {children}
      {onTouchDismiss && (
        <TooltipTouchDismiss
          contentRef={contentRef}
          onDismiss={onTouchDismiss}
        />
      )}
    </TooltipPrimitive.Content>
  );
}

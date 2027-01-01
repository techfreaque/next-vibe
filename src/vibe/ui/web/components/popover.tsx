"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import * as React from "react";

import { cn } from "../../../unified-ui/_shared/cn";
import { FormBoundaryReset } from "../../../unified-ui/_shared/form-nesting";
import { useTouchDismiss } from "../hooks/use-touch-dismiss";
import { isTextEntryFocused } from "../lib/dom";
import type { StyleType } from "../utils/style-type";

// Cross-platform types
export interface PopoverRootProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  children?: React.ReactNode;
  defaultOpen?: boolean;
  modal?: boolean;
  /**
   * A small read-only info box (token counts, prices). The popover owns its
   * open state: a mouse opens it on hover, a tap or Enter toggles it, and it
   * closes on an outside tap, on scroll and on Escape.
   */
  hint?: boolean;
  /** Hover delays in ms, with `hint` only. */
  openDelay?: number;
  closeDelay?: number;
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

interface PopoverHintContextValue {
  open: boolean;
  triggerId: string;
  triggerRef: React.RefObject<HTMLButtonElement | null>;
  /** Hover must not move the keyboard focus, a tap or key press may. */
  openedByHoverRef: React.RefObject<boolean>;
  onHover: (event: React.PointerEvent, hovering: boolean) => void;
  /** Keyboard focus shows the box like a mouse does. */
  onKeyboardFocus: (focused: boolean) => void;
  /** Hands the focus back after closing, without opening the box again. */
  returnFocus: () => void;
  contentRef: React.RefObject<HTMLDivElement | null>;
  /** Enter on a box that hover or focus opened steps into it. */
  enter: () => void;
  toggle: () => void;
  dismiss: () => void;
  /** This click belongs to the row, button or link around the trigger. */
  leaveClickToParent: () => void;
}

/** What a hint trigger may sit in and must not take mouse clicks from. */
const CLICKABLE_PARENT =
  "a, button, label, summary, [role=button], [role=link], [role=option], [role=menuitem], [role=radio]";

const PopoverHintContext = React.createContext<PopoverHintContextValue | null>(
  null,
);

function HintPopover({
  children,
  defaultOpen = false,
  openDelay = 0,
  closeDelay = 0,
}: PopoverRootProps): React.JSX.Element {
  const [open, setOpen] = React.useState(defaultOpen);
  const triggerId = React.useId();
  const triggerRef = React.useRef<HTMLButtonElement | null>(null);
  const openedByHoverRef = React.useRef(false);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  const cancelTimer = React.useCallback((): void => {
    if (timerRef.current !== null) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);
  React.useEffect(() => cancelTimer, [cancelTimer]);

  const clickLeftToParentRef = React.useRef(false);
  const handleOpenChange = React.useCallback(
    (next: boolean): void => {
      cancelTimer();
      openedByHoverRef.current = false;
      // Radix toggles on every click of the trigger.
      setOpen(next && !clickLeftToParentRef.current);
      clickLeftToParentRef.current = false;
    },
    [cancelTimer],
  );

  const onHover = React.useCallback(
    (event: React.PointerEvent, hovering: boolean): void => {
      // A tap also reports enter and leave; it is handled as a click.
      if (event.pointerType === "touch") {
        return;
      }
      cancelTimer();
      const apply = (): void => {
        if (hovering) {
          openedByHoverRef.current = true;
        }
        setOpen(hovering);
      };
      const delay = hovering ? openDelay : closeDelay;
      if (delay === 0) {
        apply();
      } else {
        timerRef.current = setTimeout(apply, delay);
      }
    },
    [cancelTimer, openDelay, closeDelay],
  );

  const returningFocusRef = React.useRef(false);
  const contentRef = React.useRef<HTMLDivElement | null>(null);
  const onKeyboardFocus = React.useCallback(
    (focused: boolean): void => {
      if (returningFocusRef.current) {
        return;
      }
      cancelTimer();
      if (focused) {
        openedByHoverRef.current = true;
      }
      setOpen(focused);
    },
    [cancelTimer],
  );

  const hint = React.useMemo(
    (): PopoverHintContextValue => ({
      open,
      triggerId,
      triggerRef,
      openedByHoverRef,
      onHover,
      onKeyboardFocus,
      returnFocus: () => {
        returningFocusRef.current = true;
        triggerRef.current?.focus({ preventScroll: true });
        returningFocusRef.current = false;
      },
      contentRef,
      enter: () => {
        cancelTimer();
        openedByHoverRef.current = false;
        contentRef.current?.focus({ preventScroll: true });
      },
      toggle: () => handleOpenChange(!open),
      dismiss: () => handleOpenChange(false),
      leaveClickToParent: () => {
        clickLeftToParentRef.current = true;
      },
    }),
    [open, triggerId, onHover, onKeyboardFocus, handleOpenChange, cancelTimer],
  );

  return (
    <PopoverHintContext.Provider value={hint}>
      <PopoverPrimitive.Root open={open} onOpenChange={handleOpenChange}>
        {children}
      </PopoverPrimitive.Root>
    </PopoverHintContext.Provider>
  );
}

export function Popover({
  children,
  hint,
  openDelay,
  closeDelay,
  ...props
}: PopoverRootProps): React.JSX.Element {
  if (hint) {
    return (
      <HintPopover
        defaultOpen={props.defaultOpen}
        openDelay={openDelay}
        closeDelay={closeDelay}
      >
        {children}
      </HintPopover>
    );
  }
  return (
    // A popover inside a hint box is its own popover, not part of the hint.
    <PopoverHintContext.Provider value={null}>
      <PopoverPrimitive.Root {...props}>{children}</PopoverPrimitive.Root>
    </PopoverHintContext.Provider>
  );
}
Popover.displayName = PopoverPrimitive.Root.displayName;

export function PopoverTrigger({
  children,
  asChild,
  ...props
}: PopoverTriggerProps): React.JSX.Element {
  const hint = React.useContext(PopoverHintContext);
  const pressedWithRef = React.useRef<string | null>(null);
  if (hint) {
    const { triggerRef, triggerId, onHover, onKeyboardFocus } = hint;
    return (
      <PopoverPrimitive.Trigger
        asChild={asChild}
        {...props}
        ref={triggerRef}
        id={triggerId}
        role="button"
        tabIndex={0}
        onPointerEnter={(event) => {
          onHover(event, true);
        }}
        onPointerLeave={(event) => {
          onHover(event, false);
        }}
        onFocus={(event) => {
          if (event.currentTarget.matches(":focus-visible")) {
            onKeyboardFocus(true);
          }
        }}
        onBlur={() => {
          // A box opened by tap took the focus itself and closes on its own.
          if (hint.openedByHoverRef.current) {
            onKeyboardFocus(false);
          }
        }}
        onPointerDown={(event) => {
          pressedWithRef.current = event.pointerType;
        }}
        onClick={(event) => {
          const pressedWith = pressedWithRef.current;
          pressedWithRef.current = null;
          // Hover already shows the box, so a mouse click means the parent.
          // A tap or key press has no hover: it opens the box and only that.
          if (
            pressedWith !== null &&
            pressedWith !== "touch" &&
            event.currentTarget.parentElement?.closest(CLICKABLE_PARENT)
          ) {
            hint.leaveClickToParent();
            return;
          }
          event.preventDefault();
          event.stopPropagation();
          hint.toggle();
        }}
        onMouseDown={(event) => {
          // Keep the composer focused, or the phone keyboard closes.
          if (isTextEntryFocused()) {
            event.preventDefault();
          }
        }}
        onKeyDown={(event) => {
          pressedWithRef.current = null;
          if (
            hint.open &&
            hint.openedByHoverRef.current &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            hint.enter();
            return;
          }
          // Inline text triggers have no native key activation.
          if (
            event.currentTarget.tagName !== "BUTTON" &&
            (event.key === "Enter" || event.key === " ")
          ) {
            event.preventDefault();
            event.currentTarget.click();
          }
        }}
      >
        {children}
      </PopoverPrimitive.Trigger>
    );
  }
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

function HintPopoverContent({
  hint,
  className,
  children,
  ...props
}: React.ComponentPropsWithoutRef<typeof PopoverPrimitive.Content> & {
  hint: PopoverHintContextValue;
}): React.JSX.Element {
  const { triggerRef, contentRef } = hint;
  useTouchDismiss({
    open: hint.open,
    triggerRef,
    contentRef,
    onDismiss: hint.dismiss,
  });
  return (
    <PopoverPrimitive.Content
      {...props}
      ref={contentRef}
      aria-labelledby={hint.triggerId}
      className={cn(className, "max-w-[calc(100vw-1rem)]")}
      onClick={(event) => {
        // React bubbles through the portal into a clickable parent.
        event.stopPropagation();
      }}
      onPointerEnter={(event) => {
        hint.onHover(event, true);
      }}
      onPointerLeave={(event) => {
        hint.onHover(event, false);
      }}
      onOpenAutoFocus={(event) => {
        if (hint.openedByHoverRef.current || isTextEntryFocused()) {
          event.preventDefault();
        }
      }}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        // Only hand back focus the box took, and never scroll to do it.
        if (
          !hint.openedByHoverRef.current &&
          document.activeElement === document.body
        ) {
          hint.returnFocus();
        }
      }}
    >
      {children}
    </PopoverPrimitive.Content>
  );
}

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
  const hint = React.useContext(PopoverHintContext);
  const contentProps = {
    align,
    sideOffset,
    alignOffset,
    side,
    avoidCollisions,
    collisionPadding: collisionPadding ?? (hint ? 8 : undefined),
    collisionBoundary,
    onEscapeKeyDown,
    onPointerDownOutside,
    onInteractOutside,
    forceMount,
    ...(id !== undefined ? { id } : {}),
    className: cn(
      "z-[500] w-72 rounded-md border bg-popover p-4 text-popover-foreground shadow-md outline-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className,
    ),
    style,
  };
  const content = hint ? (
    <HintPopoverContent hint={hint} {...contentProps}>
      {children}
    </HintPopoverContent>
  ) : (
    <PopoverPrimitive.Content
      {...contentProps}
      onOpenAutoFocus={onOpenAutoFocus}
      onCloseAutoFocus={onCloseAutoFocus}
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

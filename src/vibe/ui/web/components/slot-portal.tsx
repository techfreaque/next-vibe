"use client";

import type * as React from "react";
import { createPortal } from "react-dom";

/** The DOM node a slot renders into. */
export type SlotTarget = HTMLElement;

export interface SlotHostProps {
  /** Receives the host node once mounted (and null on unmount). */
  onTarget: (target: SlotTarget | null) => void;
  className?: string;
}

/**
 * An empty element that hands its node to `onTarget`. Content arrives from
 * anywhere below via `SlotPortal`, keeping that content's React context
 * (forms, endpoint state) while it renders in the host's place.
 */
export function SlotHost({
  onTarget,
  className,
}: SlotHostProps): React.JSX.Element | null {
  return <div data-slot-host="" className={className} ref={onTarget} />;
}
SlotHost.displayName = "SlotHost";

export interface SlotPortalProps {
  target: SlotTarget | null | undefined;
  children?: React.ReactNode;
}

/** Renders `children` into a `SlotHost` node; nothing until the host exists. */
export function SlotPortal({
  target,
  children,
}: SlotPortalProps): React.JSX.Element | null {
  return target ? createPortal(children, target) : null;
}
SlotPortal.displayName = "SlotPortal";

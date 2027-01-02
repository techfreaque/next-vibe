import {
  AnimatePresence as FMAnimatePresence,
  motion as fmMotion,
  type Transition,
} from "framer-motion";
import type { JSX } from "react";

import type { StyleType } from "../utils/style-type";

// AnimatePresence interface
export interface AnimatePresenceProps {
  children?: React.ReactNode;
  mode?: "sync" | "popLayout" | "wait";
  initial?: boolean;
  onExitComplete?: () => void;
}

export function AnimatePresence({
  children,
  mode,
  initial,
  onExitComplete,
}: AnimatePresenceProps): JSX.Element {
  return (
    <FMAnimatePresence
      mode={mode}
      initial={initial}
      onExitComplete={onExitComplete}
    >
      {children}
    </FMAnimatePresence>
  );
}

// Shared cross-platform motion interfaces - compatible with both framer-motion and moti
export type MotionTransition = Transition;

export type MotionDivProps = {
  initial?:
    | {
        width?: string | number;
        height?: string | number;
        left?: string | number;
        opacity?: number;
        scale?: number;
        x?: number;
        y?: number;
        rotate?: number;
      }
    | string
    | boolean;
  animate?:
    | {
        width?: string | number;
        height?: string | number;
        left?: string | number;
        opacity?: number;
        scale?: number;
        x?: number;
        y?: number;
        rotate?: number;
      }
    | string;
  exit?:
    | {
        width?: string | number;
        height?: string | number;
        left?: string | number;
        opacity?: number;
        scale?: number;
        x?: number;
        y?: number;
        rotate?: number;
      }
    | string;
  variants?: Record<
    string,
    {
      opacity?: number;
      scale?: number;
      x?: number;
      y?: number;
      rotate?: number;
      transition?: MotionTransition;
    }
  >;
  transition?: MotionTransition;
  children?: React.ReactNode;
  onClick?: React.MouseEventHandler<HTMLDivElement>;
  onMouseEnter?: React.MouseEventHandler<HTMLDivElement>;
  onMouseLeave?: React.MouseEventHandler<HTMLDivElement>;
} & StyleType;

export type MotionSpanProps = {
  initial?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  animate?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  transition?: MotionTransition;
  children?: React.ReactNode;
} & StyleType;

export type MotionButtonProps = {
  initial?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  animate?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  transition?: MotionTransition;
  children?: React.ReactNode;
  onClick?: () => void;
} & StyleType;

export type MotionImgProps = {
  initial?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  animate?: {
    opacity?: number;
    scale?: number;
    x?: number;
    y?: number;
    rotate?: number;
  };
  transition?: MotionTransition;
  src?: string;
  alt?: string;
} & StyleType;

export function MotionDiv({
  initial,
  animate,
  exit,
  variants,
  transition,
  className,
  children,
  style,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: MotionDivProps): JSX.Element {
  return (
    <fmMotion.div
      initial={initial}
      animate={animate}
      exit={exit}
      variants={variants}
      transition={transition}
      className={className}
      style={style}
      onClick={onClick}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {children}
    </fmMotion.div>
  );
}

export function MotionSpan({
  initial,
  animate,
  transition,
  className,
  children,
  style,
}: MotionSpanProps): JSX.Element {
  return (
    <fmMotion.span
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
      style={style}
    >
      {children}
    </fmMotion.span>
  );
}

export function MotionButton({
  initial,
  animate,
  transition,
  className,
  children,
  style,
  onClick,
}: MotionButtonProps): JSX.Element {
  return (
    <fmMotion.button
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
      style={style}
      onClick={onClick}
    >
      {children}
    </fmMotion.button>
  );
}

export function MotionImg({
  initial,
  animate,
  transition,
  className,
  style,
  src,
  alt,
}: MotionImgProps): JSX.Element {
  return (
    <fmMotion.img
      initial={initial}
      animate={animate}
      transition={transition}
      className={className}
      style={style}
      src={src}
      alt={alt}
    />
  );
}

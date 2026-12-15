"use client";

import {
  type Context,
  createContext,
  type ReactNode,
  useContext,
  useLayoutEffect,
  useRef,
} from "react";

import { useToolPageFrame } from "../control-panel/context";

interface RecordStatusSlot {
  /** The statusbar the definition declares, or null. */
  node: ReactNode;
  /** A form view that owns the status row; returns the release. */
  claim: () => () => void;
}

declare global {
  var __vibeRecordStatusSlotContext:
    | Context<RecordStatusSlot | null>
    | undefined;
}

// One context across separate module evaluations (renderer, lazy widgets, HMR).
export const RecordStatusSlotContext =
  (globalThis.__vibeRecordStatusSlotContext ??=
    createContext<RecordStatusSlot | null>(null));

/** Stages the record's widget can move to, each with its own action. */
export type RecordStageActions = Readonly<Partial<Record<string, () => void>>>;

export interface RegisteredStageActions {
  stages: readonly string[];
  run: (stage: string) => void;
}

export type RegisterStageActions = (
  stages: readonly string[],
  run: (stage: string) => void,
) => () => void;

declare global {
  var __vibeRecordStageActionsContext:
    | Context<RegisterStageActions | null>
    | undefined;
}

export const RecordStageActionsContext =
  (globalThis.__vibeRecordStageActionsContext ??=
    createContext<RegisterStageActions | null>(null));

/**
 * Makes stages of the declared statusbar clickable with the record's own
 * transitions: a click on "Sent" runs the same action as the Send button
 * (its dialog, its checks). Pass only the stages that are reachable now.
 */
export function useRecordStageActions(actions: RecordStageActions): void {
  const register = useContext(RecordStageActionsContext);
  // Embedded pages sit below a frame reset and never drive the host's row.
  const framed = useToolPageFrame() !== null;
  const latest = useRef(actions);
  useLayoutEffect(() => {
    latest.current = actions;
  });
  const stages = Object.keys(actions)
    .filter((stage) => actions[stage] !== undefined)
    .toSorted()
    .join("\n");
  useLayoutEffect(
    () =>
      framed && register && stages
        ? register(stages.split("\n"), (stage) => latest.current[stage]?.())
        : undefined,
    [framed, register, stages],
  );
}

/**
 * The declared statusbar for a form view that draws its own status row.
 * Mounting claims the row, so the page never shows two statusbars: a widget
 * that passes its own statusbar suppresses the declared one, a widget that
 * passes none shows the declared one in its row.
 */
export function useDeclaredRecordStatusbar(): ReactNode {
  const slot = useContext(RecordStatusSlotContext);
  // Embedded pages sit below a frame reset and never take the host's row.
  const framed = useToolPageFrame() !== null;
  const claim = framed ? slot?.claim : undefined;
  useLayoutEffect(() => claim?.(), [claim]);
  return framed ? (slot?.node ?? null) : null;
}

/**
 * Whether this record page shows its declared statusbar, so a widget can
 * drop its own status pill instead of naming the stage twice.
 */
export function useDeclaredRecordStatusShown(): boolean {
  const slot = useContext(RecordStatusSlotContext);
  return useToolPageFrame() !== null && Boolean(slot?.node);
}

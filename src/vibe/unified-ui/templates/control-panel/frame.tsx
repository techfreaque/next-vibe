"use client";

import { Div } from "next-vibe/ui/components/div";
import {
  SlotHost,
  SlotPortal,
  type SlotTarget,
} from "next-vibe/ui/components/slot-portal";
import { type JSX, type ReactNode, useMemo, useState } from "react";

import type { CountryLanguage } from "../../../core/i18n/core/config";
import { cn } from "../../_shared/cn";
import {
  type ToolPageFrame as ToolPageFrameValue,
  ToolPageFrameContext,
  ToolPageNestedContext,
  type ToolPageSlots,
  toolPageTokens,
  type ToolPageWidth,
  useToolPageFrame,
  useToolPageNested,
} from "./context";
import { ControlPanelView } from "./index";

const emptySlots: ToolPageSlots = {
  primary: null,
  actions: null,
  center: null,
  end: null,
  caption: null,
  below: null,
};

type SlotBinders = Record<
  keyof ToolPageSlots,
  (node: SlotTarget | null) => void
>;

/**
 * The single page frame of a /tools page: one control panel on top, the
 * page body below. Everything that used to draw its own header (templates,
 * `WidgetHeader`, `ControlPanel` calls) renders into this panel's slots.
 */
export function ToolPageFrame({
  locale,
  title,
  width,
  record,
  children,
}: {
  locale: CountryLanguage;
  /** Tool title; a record page may replace it with the record's name. */
  title: string;
  width: ToolPageWidth;
  record: boolean;
  children: ReactNode;
}): JSX.Element {
  const [slots, setSlots] = useState<ToolPageSlots>(emptySlots);
  const [override, setOverride] = useState<string>();
  const bind = useMemo((): SlotBinders => {
    const make =
      (key: keyof ToolPageSlots) =>
      (node: SlotTarget | null): void =>
        setSlots((current) => {
          if (current[key] === node) {
            return current;
          }
          const next = { ...current };
          next[key] = node;
          return next;
        });
    return {
      primary: make("primary"),
      actions: make("actions"),
      center: make("center"),
      end: make("end"),
      caption: make("caption"),
      below: make("below"),
    };
  }, []);
  const frame = useMemo(
    (): ToolPageFrameValue => ({
      width,
      record,
      slots,
      setTitle: setOverride,
    }),
    [width, record, slots],
  );
  return (
    <Div
      data-tool-page=""
      data-tool-page-width={width}
      className="@container/page flex min-w-0 flex-1 flex-col"
    >
      <ControlPanelView
        locale={locale}
        title={override ?? title}
        primary={<SlotHost onTarget={bind.primary} className="contents" />}
        actions={<SlotHost onTarget={bind.actions} className="contents" />}
        center={<SlotHost onTarget={bind.center} className="min-w-0" />}
        end={
          <SlotHost
            onTarget={bind.end}
            className="flex flex-row flex-wrap items-center justify-end gap-2"
          />
        }
        caption={
          <SlotHost
            onTarget={bind.caption}
            className="flex min-w-0 flex-row flex-wrap items-center gap-x-2 gap-y-1"
          />
        }
        below={<SlotHost onTarget={bind.below} className="empty:hidden" />}
        className="border-b"
      />
      <ToolPageFrameContext.Provider value={frame}>
        <Div
          data-tool-page-body=""
          className={cn("flex min-w-0 flex-1 flex-col", toolPageTokens.padding)}
        >
          <Div
            data-tool-page-sheet={width}
            className={cn(
              "flex w-full min-w-0 flex-1 flex-col",
              toolPageTokens.gap,
              width === "sheet" && toolPageTokens.sheet,
              // A record with its chatter beside the sheet needs the room.
              width === "sheet" &&
                "[&:has([data-record-chatter])]:max-w-[96rem]",
            )}
          >
            {children}
          </Div>
        </Div>
      </ToolPageFrameContext.Provider>
    </Div>
  );
}

/** Puts a muted caption (scope, counts, freshness) under the page title. */
export function ToolPageCaption({
  children,
}: {
  children: ReactNode;
}): JSX.Element | null {
  const frame = useToolPageFrame();
  return frame ? (
    <SlotPortal target={frame.slots.caption}>{children}</SlotPortal>
  ) : null;
}

/** Nested endpoint pages render their own panels inline, never into the parent's frame. */
export function ToolPageFrameReset({
  children,
}: {
  children: ReactNode;
}): JSX.Element {
  const parent = useToolPageFrame();
  const parentNested = useToolPageNested();
  return (
    <ToolPageNestedContext.Provider value={parent !== null || parentNested}>
      <ToolPageFrameContext.Provider value={null}>
        {children}
      </ToolPageFrameContext.Provider>
    </ToolPageNestedContext.Provider>
  );
}

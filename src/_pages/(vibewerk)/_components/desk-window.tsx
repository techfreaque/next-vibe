"use client";

import type { CountryLanguage } from "next-vibe/core/i18n/core/config";
import { AppTile } from "next-vibe/help-tool/apps/tile";
import { appTileTone } from "next-vibe/help-tool/shell/app-tones";
import { Button } from "next-vibe/ui/components/button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "next-vibe/ui/components/dialog";
import { Div } from "next-vibe/ui/components/div";
import { X } from "next-vibe/ui/components/icons/X";
import { MotionDiv } from "next-vibe/ui/components/motion";
import { Span } from "next-vibe/ui/components/span";
import { P } from "next-vibe/ui/components/typography";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useReducedMotion } from "next-vibe/ui/hooks/use-reduced-motion";
import { useToast } from "next-vibe/ui/hooks/use-toast";
import { getDocumentBody, getElementById } from "next-vibe/ui/lib/dom";
import { getScreenHeight, getScreenWidth } from "next-vibe/ui/lib/screen";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";
import { useCallback, useEffect, useState } from "react";

import { scopedTranslation } from "../i18n";
import { Window } from "./app-window";
import type { Field } from "./fields";
import { FollowHeight, GROW_S } from "./follow-height";
import { THEME } from "./frame";
import type { SampleJob } from "./sample-company/jobs";
import { SampleStage, type SampleStart } from "./sample-company/stage";
import { useSettled } from "./settled";
import type { SiteApp } from "./site-app";
import { FLOATS_FROM } from "./window-size";

/** The middle of a note on the screen, and how wide it is. */
export interface Place {
  x: number;
  y: number;
  width: number;
}

/** Where a note or a button is on the screen right now. */
export function placeOf(id: string): Place | undefined {
  const box = getElementById(id)?.getBoundingClientRect();
  return (
    box && {
      x: box.left + box.width / 2,
      y: box.top + box.height / 2,
      width: box.width,
    }
  );
}

const LETTERS: readonly SampleJob[] = ["reminder", "finding"];
/** A letter needs less room than a table. */
const SIZES = {
  letter: {
    width: 800,
    className: "md:w-[min(50rem,calc(100vw-4rem))]",
  },
  table: {
    width: 1280,
    className: "md:w-[min(80rem,calc(100vw-4rem))]",
  },
} as const;
/** What the app says stands at the foot of the window, not in a far corner. */
const MESSAGES_AT_THE_FOOT =
  "[&_ol.fixed]:top-auto [&_ol.fixed]:bottom-4 [&_ol.fixed]:left-1/2 [&_ol.fixed]:right-auto [&_ol.fixed]:-translate-x-1/2";

/** The work is done: what the app offers next stands back behind that button. */
const ONE_STRONG =
  "[&_:is(button,a).bg-primary]:!border [&_:is(button,a).bg-primary]:!border-input [&_:is(button,a).bg-primary]:!bg-background [&_:is(button,a).bg-primary]:!text-foreground";

/** The button that ends a finished job takes the focus. */
const AWAY_ID = "desk-window-away";

const FLIGHT_S = 0.42;
/** The paper of the note gives way to the app, or comes back over it. */
const SWAP_S = 0.16;

/**
 * A note grown to the window of its app. It starts where the note lies. When
 * the job is done it waits to be put away and shrinks back there, with the
 * colour of the app.
 */
export function DeskWindow({
  locale,
  app,
  company,
  start,
  from,
  face,
  landingId,
  result,
  finishLabel,
  onDone,
  onClose,
  focusNext,
}: {
  locale: CountryLanguage;
  app: SiteApp;
  /** Whose records it opens with. */
  company?: Field;
  start: SampleStart;
  from: Place;
  /** What stands on the note. */
  face: string;
  /** Where the window goes when the job is done. */
  landingId?: string;
  /** What came of the job. The window stays until the visitor puts it away. */
  result?: string;
  /** On the button that puts it away. */
  finishLabel?: string;
  onDone?: () => void;
  onClose: (finished: boolean) => void;
  /** Puts the focus where the visitor goes on, once the window is gone. */
  focusNext?: (finished: boolean) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const still = useReducedMotion();
  const { dismiss } = useToast();
  const [finished, setFinished] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const settled = useSettled();
  const [landing, setLanding] = useState<Place>();
  // The same function every time: the stage counts on it while records change.
  const finish = useCallback((): void => setFinished(true), []);
  /** What came of the note is on the desk before the window is gone. */
  const leave = useCallback((): void => {
    setLeaving(true);
    if (finished) {
      onDone?.();
    }
  }, [finished, onDone]);

  useEffect(() => {
    if (!leaving) {
      return undefined;
    }
    // Its icon is drawn now, while the window still covers it.
    const look = setTimeout(
      () => setLanding(landingId ? placeOf(landingId) : undefined),
      0,
    );
    const timer = setTimeout(
      () => onClose(finished),
      still ? 0 : (SWAP_S + FLIGHT_S) * 1000,
    );
    return (): void => {
      clearTimeout(look);
      clearTimeout(timer);
    };
  }, [leaving, finished, still, landingId, onClose]);

  useEffect(() => {
    if (finished) {
      // The line below says what came of it. No second message on top of it.
      dismiss();
      getElementById(AWAY_ID)?.focus({ preventScroll: true });
    }
    // oxlint-disable-next-line react-hooks/exhaustive-deps -- a new function with every message
  }, [finished]);

  // What the app opens by itself lies beside this window, not inside it.
  useEffect(() => {
    const classes = [...THEME.split(" "), ...MESSAGES_AT_THE_FOOT.split(" ")];
    const page = getDocumentBody();
    page?.classList.add(...classes);
    return (): void => page?.classList.remove(...classes);
  }, []);

  const size =
    "job" in start && LETTERS.includes(start.job) ? SIZES.letter : SIZES.table;
  const screenWidth = getScreenWidth(logger);
  const width =
    screenWidth < FLOATS_FROM
      ? screenWidth
      : Math.min(size.width, screenWidth - 64);
  const at = (place: Place): { x: number; y: number; scale: number } => ({
    x: place.x - screenWidth / 2,
    y: place.y - getScreenHeight(logger) / 2,
    scale: place.width / width,
  });
  const note = at(from);
  const open = { x: 0, y: 0, scale: 1, opacity: 1 };
  const away = finished && landing ? at(landing) : note;
  const flight = {
    duration: still ? 0 : FLIGHT_S,
    delay: leaving && !still ? SWAP_S : 0,
    ease: [0.3, 0, 0.1, 1] as [number, number, number, number],
  };
  return (
    <Dialog open onOpenChange={leave}>
      <DialogContent
        overlayClassName={cn(
          "bg-[#04222a]/75 transition-opacity duration-300",
          leaving && "opacity-0",
        )}
        startOnDialog
        onCloseAutoFocus={(event) => {
          if (focusNext) {
            event?.preventDefault();
            focusNext(finished);
          }
        }}
        // The place around the window belongs to the backdrop: a tap there closes.
        className={cn(
          THEME,
          "!pointer-events-none top-0 left-0 flex h-dvh max-w-none translate-x-0 translate-y-0 items-center justify-center border-0 bg-transparent p-0 shadow-none !animate-none sm:rounded-none [&>button]:hidden",
        )}
      >
        <MotionDiv
          initial={still ? open : { ...note, opacity: 1 }}
          animate={leaving && !still ? { ...away, opacity: 1 } : open}
          transition={flight}
          className={cn(
            "pointer-events-auto relative h-full w-full md:h-auto",
            size.className,
          )}
        >
          <FollowHeight
            floats={screenWidth >= FLOATS_FROM}
            still={still}
            settled={settled}
            fixed={finished}
          >
            <Window
              icon={<AppTile app={app} size="small" />}
              name={app.name}
              note={t("sample.note")}
              end={
                <Button
                  variant="ghost"
                  aria-label={t("desk.back")}
                  onClick={leave}
                  className="-mr-2 size-11 shrink-0 p-0"
                >
                  <X className="size-5" />
                </Button>
              }
              className="flex min-h-0 flex-auto flex-col border-0 shadow-none max-md:rounded-none"
            >
              <DialogTitle className="sr-only">{face}</DialogTitle>
              <SampleStage
                locale={locale}
                company={company}
                start={start}
                // A job that came from a note takes the note with it.
                onDone={onDone && finish}
                className={cn("flex-auto md:min-h-64", finished && ONE_STRONG)}
              />
              {onDone && (
                <Div className="flex min-h-24 shrink-0 items-center justify-between gap-x-4 border-t border-border bg-muted px-4 py-2 md:min-h-20 md:gap-x-6 md:px-5">
                  <P
                    aria-live="polite"
                    className={cn(
                      "text-base/tight [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]",
                      finished
                        ? "font-bold md:text-xl"
                        : "font-semibold text-muted-foreground",
                    )}
                  >
                    {finished ? result : face}
                  </P>
                  {finished && (
                    <Button
                      id={AWAY_ID}
                      onClick={leave}
                      className="h-12 shrink-0 px-5 text-base font-semibold md:px-6"
                    >
                      {finishLabel ?? t("desk.away")}
                    </Button>
                  )}
                </Div>
              )}
            </Window>
          </FollowHeight>
          {/* The paper of the note, with its words until the app is there. */}
          <MotionDiv
            initial={{ opacity: still ? 0 : 1 }}
            animate={{ opacity: !still && (leaving || !settled) ? 1 : 0 }}
            transition={{
              duration: still ? 0 : SWAP_S,
              // First the sheet takes the size of the app.
              delay: leaving || still ? 0 : GROW_S,
            }}
            className={cn(
              "pointer-events-none absolute inset-0 grid place-items-center overflow-hidden md:rounded-xl",
              finished ? appTileTone(app.key) : "bg-[var(--site-paper)]",
            )}
          >
            {finished ? (
              <Icon icon={app.icon} className="size-1/2" />
            ) : (
              <Span
                aria-hidden={true}
                className="block p-[8%] text-[2.6rem] leading-[1.08] font-bold tracking-[-0.02em] text-balance text-[#191b1c] md:text-[5.5rem] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]"
              >
                {face}
              </Span>
            )}
          </MotionDiv>
        </MotionDiv>
      </DialogContent>
    </Dialog>
  );
}

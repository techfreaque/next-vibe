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
import { X } from "next-vibe/ui/components/icons/X";
import { MotionDiv } from "next-vibe/ui/components/motion";
import { Span } from "next-vibe/ui/components/span";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import { useReducedMotion } from "next-vibe/ui/hooks/use-reduced-motion";
import { getDocumentBody, getElementById } from "next-vibe/ui/lib/dom";
import { getScreenHeight, getScreenWidth } from "next-vibe/ui/lib/screen";
import { cn } from "next-vibe/unified-ui/_shared/cn";
import { Icon } from "next-vibe/unified-ui/widgets/form-fields/icon-field/icon-component";
import type { JSX } from "react";
import { useCallback, useEffect, useState } from "react";

import { scopedTranslation } from "../i18n";
import { Window } from "./app-window";
import type { Field } from "./fields";
import { THEME } from "./frame";
import { SampleStage, type SampleStart } from "./sample-company/stage";
import type { SiteApp } from "./site-app";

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

/** A letter needs less room than a table. */
const SIZES = {
  letter: {
    width: 800,
    className:
      "md:h-[min(37rem,calc(100dvh-4rem))] md:w-[min(50rem,calc(100vw-4rem))]",
  },
  table: {
    width: 1120,
    className:
      "md:h-[min(47rem,calc(100dvh-4rem))] md:w-[min(70rem,calc(100vw-4rem))]",
  },
} as const;
/** From here up the window floats, below it fills the screen. */
const FLOATS_FROM = 768;

/** Time to read what the app says before the window goes. */
const READ_MS = 1600;
const FLIGHT_S = 0.42;
/** Words and app never show at the same time: one goes before the other comes. */
const SWAP_S = 0.14;

/**
 * A note grown to the window of its app. It starts where the note lies, and
 * when the job is done it shrinks back there, with the colour of the app.
 */
export function DeskWindow({
  locale,
  app,
  company,
  start,
  from,
  face,
  landingId,
  onDone,
  onClose,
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
  onDone?: () => void;
  onClose: (finished: boolean) => void;
}): JSX.Element {
  const { t } = scopedTranslation.scopedT(locale);
  const logger = useLogger();
  const still = useReducedMotion();
  const [finished, setFinished] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [landing, setLanding] = useState<Place>();
  /** What came of the note is on the desk before the window is gone. */
  const leave = useCallback((): void => {
    setLeaving(true);
    if (finished) {
      onDone?.();
    }
  }, [finished, onDone]);

  useEffect(() => {
    if (!finished) {
      return undefined;
    }
    const timer = setTimeout(leave, READ_MS);
    return (): void => clearTimeout(timer);
  }, [finished, leave]);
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

  // What the app opens by itself lies beside this window, not inside it.
  useEffect(() => {
    const classes = THEME.split(" ");
    const page = getDocumentBody();
    page?.classList.add(...classes);
    return (): void => page?.classList.remove(...classes);
  }, []);

  const size =
    "job" in start && start.job === "reminder" ? SIZES.letter : SIZES.table;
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
            "pointer-events-auto relative h-full w-full",
            size.className,
          )}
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
            className="flex h-full flex-col border-0 max-md:rounded-none"
          >
            <DialogTitle className="sr-only">{face}</DialogTitle>
            <SampleStage
              locale={locale}
              company={company}
              start={start}
              // A job that came from a note takes the note with it.
              onDone={onDone && ((): void => setFinished(true))}
              className="flex-1"
            />
          </Window>
          {/* The paper of the note. It covers the app until it has its full size. */}
          <MotionDiv
            initial={{ opacity: still ? 0 : 1 }}
            animate={{ opacity: leaving && !still ? 1 : 0 }}
            transition={{
              duration: still ? 0 : SWAP_S,
              delay: leaving || still ? 0 : FLIGHT_S,
            }}
            className={cn(
              "pointer-events-none absolute inset-0 grid place-items-center overflow-hidden md:rounded-xl",
              finished ? appTileTone(app.key) : "bg-[var(--site-paper)]",
            )}
          >
            {finished ? (
              <Icon icon={app.icon} className="size-1/2" />
            ) : (
              <MotionDiv
                initial={{ opacity: 1 }}
                animate={{ opacity: leaving ? 1 : 0 }}
                transition={{
                  duration: still ? 0 : SWAP_S,
                  delay: leaving && !still ? FLIGHT_S : 0,
                }}
              >
                <Span
                  aria-hidden={true}
                  className="block p-[8%] text-[2.6rem] leading-[1.08] font-bold tracking-[-0.02em] text-balance text-[#191b1c] md:text-[5.5rem] [font-family:'Bricolage_Grotesque_Variable',var(--font-sans)]"
                >
                  {face}
                </Span>
              </MotionDiv>
            )}
          </MotionDiv>
        </MotionDiv>
      </DialogContent>
    </Dialog>
  );
}

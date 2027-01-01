"use client";

import type { JSX, ReactNode, Ref } from "react";
import {
  useEffect,
  useEffectEvent,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { createPortal } from "react-dom";

import { parseError } from "../../../core/utils/parse-error";
import { cn } from "../../../unified-ui/_shared/cn";
import {
  canReadFile,
  copyForPicture,
  drawCopies,
  type ElementCopy,
  tallestPicture,
} from "../lib/element-picture";
import { type PicturePage, splitIntoPages } from "../lib/picture-pages";
import { Iframe } from "./iframe";

/** Whether this platform can turn what it shows into a picture. */
export const supportsPictures = true;

/** With a doctype: without one the page would be laid out in quirks mode. */
const EMPTY_PAGE = "<!doctype html><html><head></head><body></body></html>";

function copyPageStyles(from: Document, to: Document): Promise<void[]> {
  to.documentElement.className = from.documentElement.className;
  to.documentElement.lang = from.documentElement.lang;
  to.body.className = from.body.className;
  const pending: Array<Promise<void>> = [];
  for (const node of from.querySelectorAll("link[rel=stylesheet], style")) {
    const copy = to.importNode(node, true);
    if (node.localName === "link") {
      pending.push(
        new Promise((resolve) => {
          copy.addEventListener("load", () => resolve(), { once: true });
          copy.addEventListener("error", () => resolve(), { once: true });
        }),
      );
    }
    to.head.append(copy);
  }
  // A still picture would keep a text size halfway through a transition, and
  // letters rounded to screen pixels would stand unevenly once it is enlarged.
  const still = to.createElement("style");
  still.textContent =
    "body{text-rendering:geometricPrecision}" +
    "*,::before,::after{transition:none!important;animation:none!important}";
  to.head.append(still);
  return Promise.all(pending);
}

/**
 * A page of its own, as wide as the picture, with the styles of this page in a
 * chosen theme: what is as wide as a phone here can look like a computer there.
 */
function PictureDocument({
  title,
  theme,
  width,
  height,
  zoom,
  children,
}: {
  title: string;
  theme: "light" | "dark";
  width: number;
  height: number;
  zoom: number;
  children: ReactNode;
}): JSX.Element {
  const [body, setBody] = useState<HTMLElement | null>(null);
  useLayoutEffect(() => {
    const root = body?.ownerDocument.documentElement;
    if (root) {
      root.classList.toggle("dark", theme === "dark");
      root.classList.toggle("light", theme === "light");
      root.style.setProperty("color-scheme", theme);
    }
  }, [body, theme]);
  return (
    <>
      <Iframe
        title={title}
        srcDoc={EMPTY_PAGE}
        sandbox={null}
        onLoad={(event) => {
          const frame = event.currentTarget;
          const inner = frame.contentDocument;
          if (inner) {
            // Keys pressed in here never reach the page, and Escape has to
            // close the dialog around the picture.
            inner.addEventListener("keydown", ({ key }) => {
              if (key === "Escape") {
                frame.dispatchEvent(
                  new KeyboardEvent("keydown", { key, bubbles: true }),
                );
              }
            });
            void copyPageStyles(document, inner).then(() => {
              inner.body.style.cssText = "margin:0;overflow:hidden";
              setBody(inner.body);
              return undefined;
            });
          }
        }}
        style={{
          width,
          height,
          border: 0,
          display: "block",
          transform: zoom === 1 ? undefined : `scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      />
      {body && createPortal(children, body)}
    </>
  );
}

/** Tables and code that are wider than the picture while no word is broken. */
function hasWideBlock(content: Element): boolean {
  return (
    [...content.querySelectorAll("table")].some(
      ({ offsetWidth, parentElement }) =>
        offsetWidth > (parentElement?.clientWidth ?? offsetWidth),
    ) ||
    [...content.querySelectorAll("pre")].some(
      ({ scrollWidth, clientWidth }) => scrollWidth > clientWidth + 1,
    )
  );
}

export interface PicturePartProps {
  children: ReactNode;
  className?: string;
}

/**
 * One message in the picture. It has `data-compact` while a table or code is
 * too wide for it, and `data-wide` when that did not help.
 */
export function PicturePart({
  children,
  className,
}: PicturePartProps): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const part = ref.current;
    if (!part) {
      return undefined;
    }
    const fit = (): void => {
      part.removeAttribute("data-compact");
      part.removeAttribute("data-wide");
      part.toggleAttribute("data-compact", hasWideBlock(part));
      part.toggleAttribute("data-wide", hasWideBlock(part));
    };
    // An image this page may show but not read would be missing in the file only.
    const check = async (image: HTMLImageElement): Promise<void> => {
      const url = image.getAttribute("src");
      if (url && !(await canReadFile(url))) {
        image.setAttribute("hidden", "");
      }
    };
    const onLoad = ({ target }: Event): void => {
      const image = [...part.querySelectorAll("img")].find(
        (candidate) => candidate === target,
      );
      if (image) {
        void check(image);
      }
    };
    fit();
    void part.ownerDocument.fonts.ready.then(fit);
    for (const image of part.querySelectorAll("img")) {
      void check(image);
    }
    // Code is coloured and files are signed after the first paint.
    const observer = new MutationObserver(fit);
    observer.observe(part, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    part.addEventListener("load", onLoad, true);
    return (): void => {
      observer.disconnect();
      part.removeEventListener("load", onLoad, true);
    };
  }, []);
  return (
    <div
      ref={ref}
      data-picture-part=""
      className={cn("flow-root overflow-hidden", className)}
    >
      {children}
    </div>
  );
}

export interface PictureChoiceProps {
  /** Names the part for `hold` and `startAt` of the preview. */
  id: string;
  isChosen: boolean;
  label: string;
  onToggle: () => void;
  children: ReactNode;
}

/** A part of the preview: one press leaves it out or takes it back. */
export function PictureChoice({
  id,
  isChosen,
  label,
  onToggle,
  children,
}: PictureChoiceProps): JSX.Element {
  return (
    <div
      role="switch"
      aria-checked={isChosen}
      aria-label={label}
      tabIndex={0}
      data-hold={id}
      onClick={onToggle}
      onKeyDown={(event) => {
        if (event.key === " " || event.key === "Enter") {
          event.preventDefault();
          onToggle();
        }
      }}
      className={cn(
        "cursor-pointer outline-none transition-opacity",
        "focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary",
        isChosen ? "hover:opacity-80" : "opacity-25 hover:opacity-50",
      )}
    >
      <div inert className="pointer-events-none select-none">
        {children}
      </div>
    </div>
  );
}

export interface PicturePreviewRef {
  /** Keeps this child where it is on screen while others change their size. */
  hold: (id: string) => void;
}

export interface PicturePreviewProps {
  /** Names the preview for screen readers. */
  title: string;
  theme: "light" | "dark";
  /** Width of the picture in CSS pixels. */
  width: number;
  /** Size on screen compared to the size of the picture. */
  zoom: number;
  /** The child with this `data-hold` stands at the top when it opens. */
  startAt: string | null;
  className?: string;
  ref?: Ref<PicturePreviewRef>;
  children: ReactNode;
}

/** Shows parts of a picture as they will look, in an area that scrolls. */
export function PicturePreview({
  title,
  theme,
  width,
  zoom,
  startAt,
  className,
  ref,
  children,
}: PicturePreviewProps): JSX.Element {
  const areaRef = useRef<HTMLDivElement>(null);
  const pageRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState(0);
  const [page, setPage] = useState<HTMLDivElement | null>(null);
  const held = useRef<{ id: string; top: number } | null>(
    startAt === null ? null : { id: startAt, top: 0 },
  );

  const topOf = (id: string): number | null => {
    const child = pageRef.current?.querySelector(
      `[data-hold="${CSS.escape(id)}"]`,
    );
    return child ? child.getBoundingClientRect().top * zoom : null;
  };
  const keepHeld = useEffectEvent((): void => {
    const top = held.current && topOf(held.current.id);
    if (areaRef.current && held.current && top !== null) {
      areaRef.current.scrollTop = top - held.current.top;
    }
  });
  useImperativeHandle(ref, () => ({
    hold: (id): void => {
      const top = topOf(id);
      if (areaRef.current && top !== null) {
        held.current = { id, top: top - areaRef.current.scrollTop };
      }
    },
  }));

  useLayoutEffect(() => {
    if (!page) {
      return undefined;
    }
    const observer = new ResizeObserver(() =>
      setHeight(Math.ceil(page.getBoundingClientRect().height)),
    );
    observer.observe(page);
    return (): void => observer.disconnect();
  }, [page]);
  useLayoutEffect(() => keepHeld());

  const release = (): void => {
    held.current = null;
  };
  return (
    <div
      ref={areaRef}
      // The browser's own way to keep the place would work against this one.
      className={cn("overflow-x-hidden overflow-y-auto", className)}
      style={{ overflowAnchor: "none" }}
      onWheelCapture={release}
      onTouchMoveCapture={release}
      onPointerDownCapture={release}
      onKeyDownCapture={release}
    >
      <div
        className="relative mx-auto overflow-hidden"
        style={{ width: width * zoom, height: height * zoom }}
      >
        <PictureDocument
          title={title}
          theme={theme}
          width={width}
          height={height}
          zoom={zoom}
        >
          <div
            ref={(element) => {
              pageRef.current = element;
              setPage(element);
            }}
            className="flow-root bg-background text-foreground"
          >
            {children}
          </div>
        </PictureDocument>
      </div>
    </div>
  );
}

export interface PicturePartSource {
  /** Changes whenever the part would look different. */
  key: string;
  content: ReactNode;
}

export interface PictureResult {
  files: Blob[];
  /** One part is taller than a picture can be, so its text is smaller. */
  hasSmallText: boolean;
  /** The longest side of all pictures, in pixels. */
  longestSide: number;
}

export interface PictureMakerProps {
  /** From top to bottom. */
  parts: readonly PicturePartSource[];
  theme: "light" | "dark";
  width: number;
  /** Device pixels per CSS pixel in the finished files. */
  pixelRatio: number;
  /** CSS pixels above the first and below the last part. */
  padding: number;
  /** The finished pictures; null while new ones are made. */
  onPictures: (result: PictureResult | null) => void;
  onError: (error: Error) => void;
}

/** Parts laid out at once: a long chat never stands in the page as a whole. */
const BATCH = 8;
/** The content counts as ready when it did not change for this long. */
const QUIET_MS = 120;
const MAX_WAIT_MS = 6000;
/** Several changes in a row make one picture. */
const DRAW_DELAY_MS = 300;

/** Waits until code is coloured and images are there, but never forever. */
function whenSettled(page: Element, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const giveUpAt = Date.now() + MAX_WAIT_MS;
    let timer: ReturnType<typeof setTimeout>;
    const images = (): HTMLImageElement[] => [...page.querySelectorAll("img")];
    const check = (): void => {
      const pending = images().some((image) => !image.complete);
      if (signal.aborted || !pending || Date.now() > giveUpAt) {
        observer.disconnect();
        resolve();
      } else {
        timer = setTimeout(check, QUIET_MS);
      }
    };
    const restart = (): void => {
      for (const image of images()) {
        // Nobody scrolls here, so a lazy image would never load.
        image.loading = "eager";
      }
      if (Date.now() < giveUpAt) {
        clearTimeout(timer);
        timer = setTimeout(check, QUIET_MS);
      }
    };
    const observer = new MutationObserver(restart);
    observer.observe(page, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    timer = setTimeout(check, QUIET_MS);
    restart();
  });
}

/** Lays out a few parts and hands out their copies. */
function PartBatch({
  parts,
  pixelRatio,
  onCopies,
  onError,
}: {
  parts: readonly PicturePartSource[];
  pixelRatio: number;
  onCopies: (copies: Map<string, ElementCopy>, background: string) => void;
  onError: (error: Error) => void;
}): JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  const report = useEffectEvent(onCopies);
  const reportError = useEffectEvent(onError);
  useEffect(() => {
    const page = ref.current;
    const view = page?.ownerDocument.defaultView;
    if (!page || !view) {
      return undefined;
    }
    const stop = new AbortController();
    void (async (): Promise<void> => {
      try {
        await page.ownerDocument.fonts.ready;
        await whenSettled(page, stop.signal);
        const copies = new Map<string, ElementCopy>();
        for (const element of page.children) {
          if (stop.signal.aborted) {
            return;
          }
          const key = element.getAttribute("data-key");
          const copy = await copyForPicture(element, pixelRatio);
          if (!copy || key === null) {
            reportError(new Error("The browser returned no copy of a part"));
            return;
          }
          copies.set(key, copy);
        }
        if (!stop.signal.aborted) {
          report(copies, view.getComputedStyle(page).backgroundColor);
        }
      } catch (error) {
        if (!stop.signal.aborted) {
          reportError(parseError(error));
        }
      }
    })();
    return (): void => stop.abort();
  }, [pixelRatio]);
  return (
    <div ref={ref} className="bg-background text-foreground">
      {parts.map(({ key, content }) => (
        <div key={key} data-key={key} className="flow-root">
          {content}
        </div>
      ))}
    </div>
  );
}

/**
 * Turns parts into PNGs, out of sight. Each part is copied once and kept, so
 * that leaving one out or taking it back only puts the picture together again.
 * More than one browser can draw in one picture becomes several.
 */
export function PictureMaker({
  parts,
  theme,
  width,
  pixelRatio,
  padding,
  onPictures,
  onError,
}: PictureMakerProps): JSX.Element {
  const [copies, setCopies] = useState<ReadonlyMap<string, ElementCopy>>(
    new Map(),
  );
  const [backgrounds, setBackgrounds] = useState<Record<string, string>>({});
  const report = useEffectEvent(onPictures);
  const reportError = useEffectEvent(onError);
  const keyed = useMemo(
    () => parts.map((part) => ({ ...part, key: `${theme}:${part.key}` })),
    [parts, theme],
  );
  const missing = keyed.filter(({ key }) => !copies.has(key)).slice(0, BATCH);
  /** Names the picture that is due; null while a part has no copy yet. */
  const due =
    missing.length === 0
      ? [width, pixelRatio, padding, ...keyed.map(({ key }) => key)].join("\n")
      : null;
  const background = backgrounds[theme];

  const draw = useEffectEvent(async (isStale: () => boolean): Promise<void> => {
    const chosen = keyed.flatMap(({ key }) => copies.get(key) ?? []);
    if (chosen.length === 0 || background === undefined) {
      return;
    }
    try {
      const pages: PicturePage[] = splitIntoPages(
        chosen.map(({ height }) => height),
        padding,
        (shrink) => tallestPicture(width, pixelRatio * shrink),
      );
      const files: Blob[] = [];
      let longestSide = 0;
      for (const { start, end, shrink } of pages) {
        const shown = chosen.slice(start, end);
        const png = await drawCopies(shown, {
          scale: pixelRatio * shrink,
          padding,
          background,
          isStale,
        });
        if (isStale()) {
          return;
        }
        if (!png) {
          reportError(new Error("The browser returned no picture"));
          return;
        }
        files.push(png);
        const height = shown.reduce((sum, part) => sum + part.height, 0);
        longestSide = Math.max(
          longestSide,
          Math.round((height + padding * 2) * pixelRatio * shrink),
        );
      }
      report({
        files,
        longestSide,
        hasSmallText: pages.some(({ shrink }) => shrink < 1),
      });
    } catch (error) {
      if (!isStale()) {
        reportError(parseError(error));
      }
    }
  });
  useEffect(() => {
    report(null);
    if (due === null) {
      return undefined;
    }
    let stale = false;
    const timer = setTimeout(() => void draw(() => stale), DRAW_DELAY_MS);
    return (): void => {
      stale = true;
      clearTimeout(timer);
    };
  }, [due]);

  return (
    <div
      aria-hidden="true"
      inert
      data-picture-maker=""
      className="pointer-events-none absolute top-0 left-0 -z-10 h-px w-px overflow-hidden opacity-0"
    >
      <PictureDocument
        title=""
        theme={theme}
        width={width}
        height={800}
        zoom={1}
      >
        {missing.length > 0 && (
          <PartBatch
            key={missing.map(({ key }) => key).join("\n")}
            parts={missing}
            pixelRatio={pixelRatio}
            onCopies={(made, color) => {
              setBackgrounds((known) => ({ ...known, [theme]: color }));
              setCopies((known) => new Map([...known, ...made]));
            }}
            onError={onError}
          />
        )}
      </PictureDocument>
    </div>
  );
}

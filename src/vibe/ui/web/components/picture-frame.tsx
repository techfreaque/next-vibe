"use client";

import type { JSX, ReactNode } from "react";
import { useEffectEvent, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";

import { parseError } from "../../../core/utils/parse-error";
import { cn } from "../../../unified-ui/_shared/cn";
import { canReadFile, elementToPng } from "../lib/element-picture";
import { Iframe } from "./iframe";

/** Whether this platform can turn what it shows into a picture. */
export const supportsPictures = true;

export interface PictureFrameProps {
  /** Names the frame for screen readers. */
  title: string;
  theme: "light" | "dark";
  /** Size of the picture in CSS pixels: as high as its content, up to this. */
  width: number;
  maxHeight: number;
  /** Device pixels per CSS pixel in the finished file. */
  pixelRatio: number;
  /** Size on screen compared to the size of the picture. */
  zoom: number;
  /** Fixed parts above and below the part that scrolls. */
  header?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  /**
   * Styles for the part that scrolls. It has `data-compact` while a table or
   * code is too wide for it, and `data-wide` when that did not help.
   */
  contentClassName?: string;
  /** Moves the cut signs in line with the text. */
  cutClassName?: string;
  /** The finished PNG; null while a new one is made. */
  onPicture: (png: Blob | null) => void;
  onError: (error: Error) => void;
  /** Whether the content is longer than the picture shows. */
  onCutChange?: (cut: boolean) => void;
}

const PICTURE_DELAY_MS = 250;
/** Room for the sign that stands where text was left out. */
const CUT_MARK_PX = 30;
const LINE_PADDING_PX = 3;
/** The usual sign for words left out of a quote, the same in every language. */
const CUT_SIGN = "[…]";
/** With a doctype: without one the page would be laid out in quirks mode. */
const EMPTY_PAGE = "<!doctype html><html><head></head><body></body></html>";

type PageWindow = Window & typeof globalThis;

interface Band {
  top: number;
  bottom: number;
}

interface Cut {
  top: number;
  bottom: number;
  /** The code box each cut goes through: it closes there. */
  topBox?: CodeColors;
  bottomBox?: CodeColors;
}

interface CodeColors {
  backgroundColor: string;
  borderColor: string;
}

/** A code block with its title and padding, measured from the visible part. */
function codeEdge(code: Element, frame: DOMRect): Band {
  const { top, bottom } = (code.parentElement ?? code).getBoundingClientRect();
  return { top: top - frame.top, bottom: bottom - frame.top };
}

/** Colours of the code box that goes on behind this line. */
function cutBox(
  content: Element,
  frame: DOMRect,
  at: number,
): CodeColors | undefined {
  for (const code of content.querySelectorAll("pre")) {
    const edge = codeEdge(code, frame);
    if (edge.top < at - 1 && edge.bottom > at + 1) {
      const view = code.ownerDocument.defaultView;
      return view
        ? {
            backgroundColor: view.getComputedStyle(code).backgroundColor,
            borderColor: view.getComputedStyle(code.parentElement ?? code)
              .borderLeftColor,
          }
        : undefined;
    }
  }
  return undefined;
}

/**
 * Lines of text, table rows and images near the visible part, as bands that do
 * not overlap. The first and last line of code include the edge of their box.
 */
function visibleBands(box: Element, content: Element): Band[] {
  const view = box.ownerDocument.defaultView;
  if (!view) {
    return [];
  }
  const frame = box.getBoundingClientRect();
  const found: Band[] = [];
  const add = (rect: DOMRect): void => {
    if (rect.height > 0 && rect.width > 0) {
      found.push({
        top: rect.top - frame.top,
        bottom: rect.bottom - frame.top,
      });
    }
  };
  const walk = (element: Element, page: PageWindow): void => {
    const rect = element.getBoundingClientRect();
    if (
      rect.height > 0 &&
      (rect.bottom < frame.top - frame.height ||
        rect.top > frame.bottom + frame.height)
    ) {
      return;
    }
    if (
      element instanceof page.HTMLImageElement ||
      (element instanceof page.HTMLTableRowElement &&
        rect.height < frame.height / 2)
    ) {
      add(rect);
      return;
    }
    for (const child of element.childNodes) {
      if (child instanceof page.Element) {
        walk(child, page);
      } else if (child instanceof page.Text && child.data.trim()) {
        const range = page.document.createRange();
        range.selectNodeContents(child);
        for (const line of range.getClientRects()) {
          add(line);
        }
      }
    }
  };
  walk(content, view);
  const bands: Band[] = [];
  for (const line of found.toSorted((a, b) => a.top - b.top)) {
    const last = bands.at(-1);
    if (last && line.top < last.bottom - 1) {
      last.bottom = Math.max(last.bottom, line.bottom);
    } else {
      bands.push({ ...line });
    }
  }
  for (const code of content.querySelectorAll("pre")) {
    const edge = codeEdge(code, frame);
    const lines = bands.filter(
      ({ top, bottom }) => top >= edge.top - 1 && bottom <= edge.bottom + 1,
    );
    const [first] = lines;
    const last = lines.at(-1);
    if (first && last) {
      first.top = edge.top;
      last.bottom = edge.bottom;
    }
  }
  return bands;
}

/** How much to cover above and below so that no line is cut through. */
function measureCut(box: Element, content: Element): Cut {
  const height = box.clientHeight;
  const hiddenAbove = box.scrollTop > 1;
  const hiddenBelow = box.scrollTop + height < box.scrollHeight - 1;
  if (!hiddenAbove && !hiddenBelow) {
    return { top: 0, bottom: 0 };
  }
  const bands = visibleBands(box, content);
  const first = hiddenAbove
    ? bands.find(
        // Browsers round scroll positions. Without the pixel the line just
        // moved here would count as cut, and the text would creep to its end.
        ({ top }) => top >= CUT_MARK_PX + LINE_PADDING_PX - 1,
      )
    : undefined;
  const last = hiddenBelow
    ? bands.findLast(({ bottom }) => bottom <= height - CUT_MARK_PX)
    : undefined;
  const top = hiddenAbove
    ? Math.min(first ? first.top - LINE_PADDING_PX : CUT_MARK_PX, height / 2)
    : 0;
  const bottom = hiddenBelow
    ? Math.min(
        last ? height - last.bottom - LINE_PADDING_PX : CUT_MARK_PX,
        height / 2,
      )
    : 0;
  const frame = box.getBoundingClientRect();
  return {
    top,
    bottom,
    topBox: hiddenAbove ? cutBox(content, frame, top) : undefined,
    bottomBox: hiddenBelow
      ? cutBox(content, frame, height - bottom)
      : undefined,
  };
}

/** Moves the first whole line up to the cut sign. False when it stands there. */
function closeTopGap(box: Element, cutTop: number): boolean {
  const before = box.scrollTop;
  if (before < 1) {
    return false;
  }
  box.scrollTop = before < CUT_MARK_PX ? 0 : before + cutTop - CUT_MARK_PX;
  return Math.abs(box.scrollTop - before) >= 1;
}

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

/** A pixel of tolerance: the browser rounds both numbers on its own. */
function isTooLong(box: Element): boolean {
  return box.scrollHeight > box.clientHeight + 1;
}

function CutMark({
  edge,
  height,
  box,
  className,
}: {
  edge: "top" | "bottom";
  height: number;
  box: CodeColors | undefined;
  className: string | undefined;
}): JSX.Element | null {
  return height > 0 ? (
    <div
      aria-hidden="true"
      data-picture-cut={edge}
      className={cn(
        "pointer-events-none absolute -inset-x-px flex px-px bg-background text-[14px] leading-none text-muted-foreground",
        edge === "top" ? "-top-px items-end" : "-bottom-px items-start",
      )}
      style={{ height: height + 1 }}
    >
      <span
        className={cn(
          edge === "top" ? "pt-[4px] pb-[12px]" : "pt-[12px] pb-[4px]",
          box && "w-full border-x px-5 py-[8px] text-slate-400",
          box && // One pixel over the code, or the edge shows as a line when zoomed.
            (edge === "top"
              ? "-mb-px rounded-t-xl border-t"
              : "-mt-px rounded-b-xl border-b"),
          className,
        )}
        style={box}
      >
        {CUT_SIGN}
      </span>
    </div>
  ) : null;
}

function PicturePage({
  body,
  theme,
  width,
  maxHeight,
  pixelRatio,
  header,
  footer,
  children,
  className,
  contentClassName,
  cutClassName,
  onPicture,
  onError,
  onCutChange,
  onHeight,
}: Omit<PictureFrameProps, "title" | "zoom"> & {
  body: HTMLElement;
  onHeight: (height: number) => void;
}): JSX.Element {
  const pageRef = useRef<HTMLDivElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState<Cut>({ top: 0, bottom: 0 });
  const [bar, setBar] = useState({ top: 0, height: 0 });
  const reportPicture = useEffectEvent(onPicture);
  const reportError = useEffectEvent(onError);
  const reportHeight = useEffectEvent(onHeight);
  const reportCut = useEffectEvent((value: boolean) => onCutChange?.(value));

  useLayoutEffect(() => {
    const page = pageRef.current;
    const box = boxRef.current;
    const content = contentRef.current;
    if (!page || !box || !content) {
      return undefined;
    }
    const { documentElement: root, fonts } = page.ownerDocument;
    const run: {
      /** A picture that is overtaken by a change is not handed out. */
      latest: number;
      stopped: boolean;
      timer?: ReturnType<typeof setTimeout>;
    } = { latest: 0, stopped: false };

    const makePicture = async (): Promise<void> => {
      const current = run.latest;
      try {
        await fonts.ready;
        const png = await elementToPng(page, pixelRatio);
        if (current !== run.latest) {
          return;
        }
        if (png) {
          reportPicture(png);
        } else {
          reportError(new Error("The browser returned no picture"));
        }
      } catch (error) {
        if (current === run.latest) {
          reportError(parseError(error));
        }
      }
    };
    const updateCut = (): void => {
      const shown = box.clientHeight / box.scrollHeight;
      const { top } = box.getBoundingClientRect();
      setBar({
        top: top + box.scrollTop * shown,
        height: isTooLong(box) ? box.clientHeight * shown : 0,
      });
      const next = measureCut(box, content);
      setCut((last) =>
        last.top === next.top &&
        last.bottom === next.bottom &&
        last.topBox?.backgroundColor === next.topBox?.backgroundColor &&
        last.bottomBox?.backgroundColor === next.bottomBox?.backgroundColor
          ? last
          : next,
      );
      run.latest++;
      clearTimeout(run.timer);
      reportPicture(null);
      run.timer = setTimeout(() => {
        // Moving the text scrolls, and that brings us back here.
        if (!closeTopGap(box, measureCut(box, content).top)) {
          void makePicture();
        }
      }, PICTURE_DELAY_MS);
    };
    const fit = (): void => {
      if (run.stopped) {
        return;
      }
      page.style.height = "";
      content.removeAttribute("data-compact");
      content.removeAttribute("data-wide");
      content.toggleAttribute("data-compact", hasWideBlock(content));
      content.toggleAttribute("data-wide", hasWideBlock(content));
      const height = Math.ceil(page.getBoundingClientRect().height);
      page.style.height = `${height}px`;
      reportHeight(height);
      reportCut(isTooLong(box));
      updateCut();
    };
    // An image this page may show but not read would be missing in the file only.
    const hideUnreadable = async (
      images: HTMLImageElement[],
    ): Promise<void> => {
      await Promise.all(
        images.map(async (image) => {
          const url = image.getAttribute("src");
          if (url && !(await canReadFile(url))) {
            image.setAttribute("hidden", "");
          }
        }),
      );
      fit();
    };
    const onLoad = ({ target }: Event): void => {
      void hideUnreadable(
        [...page.querySelectorAll("img")].filter((image) => image === target),
      );
    };
    // The answer is coloured and grows after the first paint. The cut signs are
    // our own doing.
    const observer = new MutationObserver((changes) => {
      if (
        changes.some(
          ({ target }) =>
            target !== box.parentElement &&
            !target.parentElement?.closest("[data-picture-cut]"),
        )
      ) {
        fit();
      }
    });

    root.classList.toggle("dark", theme === "dark");
    root.classList.toggle("light", theme === "light");
    root.style.colorScheme = theme;
    fit();
    void fonts.ready.then(fit);
    void hideUnreadable([...page.querySelectorAll("img")]);
    observer.observe(page, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    page.addEventListener("load", onLoad, true);
    box.addEventListener("scroll", updateCut);
    return (): void => {
      run.stopped = true;
      observer.disconnect();
      page.removeEventListener("load", onLoad, true);
      box.removeEventListener("scroll", updateCut);
      clearTimeout(run.timer);
      run.latest++;
    };
  }, [theme, pixelRatio]);

  return createPortal(
    <>
      <div
        ref={pageRef}
        className={cn(
          "flex flex-col overflow-hidden bg-background text-foreground",
          className,
        )}
        style={{ width, maxHeight }}
      >
        {header}
        <div className="relative flex min-h-0 flex-col">
          <div
            ref={boxRef}
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area needs the keyboard too
            tabIndex={cut.top || cut.bottom ? 0 : undefined}
            className="min-h-0 overflow-x-hidden overflow-y-auto outline-none [scrollbar-width:none]! [&::-webkit-scrollbar]:hidden"
          >
            <div ref={contentRef} className={cn("flow-root", contentClassName)}>
              {children}
            </div>
          </div>
          <CutMark
            edge="top"
            height={cut.top}
            box={cut.topBox}
            className={cutClassName}
          />
          <CutMark
            edge="bottom"
            height={cut.bottom}
            box={cut.bottomBox}
            className={cutClassName}
          />
        </div>
        {footer}
      </div>
      {/* Beside the card, so it shows that the text scrolls and stays out of the file. */}
      {bar.height > 0 && (
        <div
          aria-hidden="true"
          data-picture-bar=""
          className="pointer-events-none absolute right-[6px] w-[4px] rounded-full bg-muted-foreground/50"
          style={bar}
        />
      )}
    </>,
    body,
  );
}

/**
 * Shows its children as a card in a document of their own, with the styles of
 * this page in a chosen theme, and hands out the card as a PNG.
 * Longer content scrolls: the picture holds the part that is in view, cut
 * between two lines and marked where something is left out.
 */
export function PictureFrame({
  title,
  zoom,
  ...page
}: PictureFrameProps): JSX.Element {
  const { width, maxHeight } = page;
  const [height, setHeight] = useState(maxHeight);
  const [body, setBody] = useState<HTMLElement | null>(null);
  return (
    <div
      className="overflow-hidden"
      style={{ width: width * zoom, height: height * zoom }}
    >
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
          transform: `scale(${zoom})`,
          transformOrigin: "0 0",
        }}
      />
      {body && <PicturePage {...page} body={body} onHeight={setHeight} />}
    </div>
  );
}

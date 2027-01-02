import {
  addWindowListener,
  getElementById,
  getPageScope,
  getScrollY,
  getVisibilityState,
  querySelector,
} from "next-vibe/ui/lib/dom";

const DELIVERY_WINDOW_MS = 250;
const SAMPLED_SURFACES = [
  ["document", "html"],
  ["popper", "[data-radix-popper-content-wrapper]"],
  ["scrollArea", "[data-radix-scroll-area-viewport]"],
  ["chatMessages", "#chat-messages-container"],
] as const;

type Surface = (typeof SAMPLED_SURFACES)[number][0];
type SurfaceBox = { element: Element; width: number; height: number };
type BoxSize = { width: number; height: number };
type SurfaceChange = "appeared" | "removed" | "replaced" | "resized" | "stable";
type ObservationEnd =
  | "repeat"
  | "two-frames"
  | "settled"
  | "deadline"
  | "pagehide";
type ModelPickerSize = { width: number; height: number; scrollHeight: number };
type DialogPopperLayout = {
  width: number;
  height: number;
  scrollHeight: number;
  side: string | null;
  /**
   * What drives `--radix-popper-available-height` (the model picker's
   * max-height): the trigger's viewport top and the page scroll. Prod
   * x7L6xK60pp2YJVgK 12-19 (iOS, back_forward to /create/image): the
   * 366 px dialog popper shrank 371 -> 339 over 14 frames past the 250 ms
   * window, document stable; whether the trigger moved (scroll restore,
   * toolbar) or the content itself changed was not recorded.
   */
  triggerTop: number | null;
  scrollY: number;
  availableHeight: string | null;
  visualViewport?: {
    width: number;
    height: number;
    offsetTop: number;
    scale: number;
  };
};
type TooltipLayout = { width: number; height: number; side: string | null };
const CHAT_TOOLTIP_CONTROLS = [
  "call-mode-button",
  "speech-input",
  "sidebar-toggle",
];
/** Static lowercase kebab-case test/tour slug only; excludes UUIDs and text. */
const STATIC_SLUG_PATTERN = /^[a-z][a-z0-9-]{1,48}$/;
const UUID_FRAGMENT_PATTERN = /[0-9a-f]{8}-[0-9a-f]{4}/i;
const SAFE_CONTROL_ID_PATTERN = /^[a-zA-Z0-9_:-]+$/;
export type ResizeObserverDeliveryEvidence = {
  observation: ObservationEnd | "hidden" | "untrusted";
  elapsedMs?: number;
  episodeElapsedMs?: number;
  /** Frames measured since the first notice of the episode. */
  episodeFrames?: number;
  repeatCount?: number;
  animationFrames?: number;
  surfaceChanges?: Partial<Record<Surface, SurfaceChange>>;
  /**
   * Exact sizes (0.1 px) of every surface reported "resized". Prod
   * `jk1JHbwyiLOJY2PQ` 12-23 (24 notices in 7 min, one frame in 767 ms):
   * the popper wrapper counted as resized while the dialog inside kept the
   * same rounded 623x471, so the size that moved was not recorded.
   */
  resizedBoxes?: Partial<Record<Surface, { before: BoxSize; after: BoxSize }>>;
  modelPicker?: { before: ModelPickerSize; after: ModelPickerSize | null };
  dialogPopper?: {
    before: DialogPopperLayout;
    after: DialogPopperLayout | null;
    owner: string | null;
  };
  tooltip?: {
    before: TooltipLayout;
    after: TooltipLayout | null;
    control: string | null;
  };
  /**
   * The observer callbacks that ran last, newest first: what they were told had
   * resized. The browser's notice names no element, and a loop can run with
   * every sampled surface stable (prod WTreYFPI5x0tz0hC, Filters popover).
   */
  recentDeliveries?: { ageMs: number; targets: string[] }[];
};

const DELIVERY_HISTORY_LIMIT = 6;
const DELIVERY_TARGET_LIMIT = 4;
const recentDeliveries: { at: number; targets: WeakRef<Element>[] }[] = [];

declare global {
  var __vibeResizeObserverTracked: boolean | undefined;
}

/** Remember which elements each ResizeObserver callback was last called for. */
export function trackResizeObserverDeliveries(): void {
  if (
    globalThis.__vibeResizeObserverTracked ||
    typeof ResizeObserver === "undefined" ||
    typeof WeakRef === "undefined"
  ) {
    return;
  }
  globalThis.__vibeResizeObserverTracked = true;
  const Native = ResizeObserver;
  globalThis.ResizeObserver = class extends Native {
    constructor(callback: ResizeObserverCallback) {
      super((entries, observer) => {
        recentDeliveries.unshift({
          at: performance.now(),
          targets: entries
            .slice(0, DELIVERY_TARGET_LIMIT)
            .map((entry) => new WeakRef(entry.target)),
        });
        recentDeliveries.length = Math.min(
          recentDeliveries.length,
          DELIVERY_HISTORY_LIMIT,
        );
        callback(entries, observer);
      });
    }
  };
}

/** Tag, static markers and size of an observed element, never its content. */
function describeTarget(element: Element): string {
  const marker =
    safeStaticSlug(element.getAttribute("data-testid")) ??
    safeStaticSlug(element.getAttribute("role"));
  const classes = (element.getAttribute("class") ?? "")
    .split(/\s+/)
    .slice(0, 3)
    .join(" ")
    .slice(0, 60);
  const { width, height } = element.getBoundingClientRect();
  return `${element.localName}${marker ? `[${marker}]` : ""} "${classes}" ${Math.round(width * 10) / 10}x${Math.round(height * 10) / 10}`;
}

function describeRecentDeliveries(
  now: number,
): NonNullable<ResizeObserverDeliveryEvidence["recentDeliveries"]> {
  return recentDeliveries.map(({ at, targets }) => ({
    ageMs: Math.round(now - at),
    targets: targets.flatMap((target) => {
      const element = target.deref();
      return element ? [describeTarget(element)] : [];
    }),
  }));
}

let finishPending: ((end: ObservationEnd) => void) | null = null;
let episodeStartMs: number | null = null;
let episodeRepeatCount = 0;
let episodeFrames = 0;

export function isResizeObserverLoopMessage(message: string): boolean {
  return /^ResizeObserver loop (?:limit exceeded|completed with undelivered notifications)\.?$/.test(
    message,
  );
}

/**
 * True only when the native ResizeObserver warning was followed by two clean
 * animation frames within the delivery window with no repeat warning and zero
 * layout changes on every sampled surface.
 */
export function isSettledResizeObserverDelivery(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  if (evidence.observation === "settled") {
    // A surface kept resizing after the warning, then two consecutive frames
    // measured the same sizes: the observer loop ended by itself (a popper
    // laying out right after it opened). Replaced, appeared or removed
    // surfaces are not a resize that settled.
    const changes = Object.values(evidence.surfaceChanges ?? {});
    return (
      (evidence.animationFrames ?? 0) >= 3 &&
      changes.length > 0 &&
      changes.every((change) => change === "stable" || change === "resized")
    );
  }
  if (
    evidence.observation !== "two-frames" ||
    evidence.animationFrames !== 2 ||
    !evidence.surfaceChanges
  ) {
    return false;
  }
  const changes = Object.values(evidence.surfaceChanges);
  return changes.length > 0 && changes.every((change) => change === "stable");
}

/**
 * The notice fired while a Radix popper (tooltip, dialog, menu) closed: the
 * popper wrapper was removed and every other sampled surface kept its size
 * (prod FNwndcymmOoO_1Wt tooltip, Pj3_tDwaDEz8JBkk dialog popper, 2026-12-17).
 * The observer's pending notification belonged to the removed element, so
 * no loop can continue and nothing on the page moved.
 */
export function isClosedPopperResizeObserverDelivery(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  if (
    evidence.observation !== "two-frames" &&
    evidence.observation !== "settled" &&
    evidence.observation !== "deadline"
  ) {
    return false;
  }
  const changes = evidence.surfaceChanges;
  if (!changes || changes.popper !== "removed") {
    return false;
  }
  const others = Object.entries(changes).filter(
    ([surface]) => surface !== "popper",
  );
  // Closing can also change what the popper controlled (a filter shortens the
  // list behind it). That counts once two frames in a row measured the same
  // sizes; a surface still moving stays an error.
  return (
    others.length > 0 &&
    others.every(
      ([, change]) =>
        change === "stable" ||
        (change === "resized" && evidence.observation === "settled"),
    )
  );
}

/**
 * An open popper fills at most the room between its trigger and the edge of
 * the window. When the page scrolls under it, the trigger moves and that room
 * grows or shrinks with it: one resize per scroll step, no loop. A sample can
 * catch the popper one scroll step late and its content can be shorter than
 * the room, so the popper has to stay within its room, not change by the
 * exact distance. Everything else on the page has to be still.
 */
export function isPopperFollowingItsTrigger(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  const { surfaceChanges, dialogPopper } = evidence;
  const before = dialogPopper?.before;
  const after = dialogPopper?.after;
  if (
    surfaceChanges?.popper !== "resized" ||
    !before ||
    !after ||
    before.triggerTop === null ||
    after.triggerTop === null ||
    before.side !== after.side ||
    before.width !== after.width ||
    Object.entries(surfaceChanges).some(
      ([surface, change]) => surface !== "popper" && change !== "stable",
    )
  ) {
    return false;
  }
  const triggerMoved = after.triggerTop - before.triggerTop;
  const scrolled = after.scrollY - before.scrollY;
  const roomBefore = Number.parseFloat(before.availableHeight ?? "");
  const roomAfter = Number.parseFloat(after.availableHeight ?? "");
  const roomGrowth =
    before.side === "top"
      ? triggerMoved
      : before.side === "bottom"
        ? -triggerMoved
        : 0;
  return (
    roomGrowth !== 0 &&
    Math.abs(triggerMoved + scrolled) <= 1 &&
    Math.sign(roomAfter - roomBefore) === Math.sign(roomGrowth) &&
    before.height <= roomBefore + 1 &&
    after.height <= roomAfter + 1
  );
}

/**
 * The sample ended because the next loop notice arrived, and nothing moved
 * on any sampled surface meanwhile. The next notice has its own sample, so
 * this one carries no separate verdict until the shared window is over: a
 * notice that keeps coming after that is a loop.
 */
export function isStableResizeObserverRepeat(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  if (!isRepeatWithinEpisode(evidence) || !evidence.surfaceChanges) {
    return false;
  }
  const changes = Object.values(evidence.surfaceChanges);
  return changes.length > 0 && changes.every((change) => change === "stable");
}

function isRepeatWithinEpisode(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  // One slow frame can outlast the window (prod p8ewf4YmYUC0v2G6: 251 ms, one
  // frame, nothing moved). Like the deadline, a repeat needs two frames.
  return (
    evidence.observation === "repeat" &&
    ((evidence.episodeElapsedMs ?? evidence.elapsedMs ?? 0) <
      DELIVERY_WINDOW_MS ||
      (evidence.episodeFrames ?? 2) < 2)
  );
}

/**
 * The sample ended because the next loop notice arrived while a surface was
 * still resizing (prod glK5KrM7A7NGZsFT: Radix dialog popper resizing across
 * frames). The next notice continues the same episode under the original
 * 250 ms deadline and decides whether the resize settled or hit the deadline.
 */
export function isResizingResizeObserverRepeat(
  evidence: ResizeObserverDeliveryEvidence,
): boolean {
  if (!isRepeatWithinEpisode(evidence) || !evidence.surfaceChanges) {
    return false;
  }
  const changes = Object.values(evidence.surfaceChanges);
  return (
    changes.length > 0 &&
    changes.includes("resized") &&
    changes.every((change) => change === "stable" || change === "resized")
  );
}

function safeStaticSlug(value: string | null | undefined): string | null {
  if (
    !value ||
    !STATIC_SLUG_PATTERN.test(value) ||
    UUID_FRAGMENT_PATTERN.test(value)
  ) {
    return null;
  }
  return value;
}

function dialogPopperLayout(): {
  element: HTMLElement;
  layout: DialogPopperLayout;
  owner: string | null;
} | null {
  const dialog = querySelector(
    '[data-radix-popper-content-wrapper] [role="dialog"]',
  );
  if (!(dialog instanceof HTMLElement)) {
    return null;
  }
  const sideHolder = dialog.closest("[data-side]");
  const side = sideHolder?.getAttribute("data-side") ?? null;
  const { width, height } = dialog.getBoundingClientRect();
  const trigger =
    dialog.id && SAFE_CONTROL_ID_PATTERN.test(dialog.id)
      ? querySelector(`[aria-expanded="true"][aria-controls="${dialog.id}"]`)
      : querySelector('[aria-expanded="true"][aria-controls]');
  const triggerTop =
    dialog.id && trigger?.getAttribute("aria-controls") === dialog.id
      ? Math.round(trigger.getBoundingClientRect().top)
      : null;
  const wrapper = dialog.closest("[data-radix-popper-content-wrapper]");
  const availableHeight =
    wrapper instanceof HTMLElement
      ? wrapper.style
          .getPropertyValue("--radix-popper-available-height")
          .trim()
          .slice(0, 16) || null
      : null;
  let owner = safeStaticSlug(dialog.getAttribute("data-testid"));
  if (!owner && dialog.id) {
    if (trigger?.getAttribute("aria-controls") === dialog.id) {
      owner =
        safeStaticSlug(trigger.getAttribute("data-testid")) ??
        safeStaticSlug(trigger.getAttribute("data-tour"));
    }
  }
  // Keyboard, toolbar, and zoom changes can move the visual viewport with a stable document box.
  const visualViewport = getPageScope()?.window.visualViewport;
  return {
    element: dialog,
    layout: {
      width: Math.round(width),
      height: Math.round(height),
      scrollHeight: dialog.scrollHeight,
      side: side && /^(?:top|right|bottom|left)$/.test(side) ? side : null,
      triggerTop,
      scrollY: Math.round(getScrollY()),
      availableHeight,
      ...(visualViewport && {
        visualViewport: {
          width: Math.round(visualViewport.width),
          height: Math.round(visualViewport.height),
          offsetTop: Math.round(visualViewport.offsetTop),
          scale: Math.round(visualViewport.scale * 100) / 100,
        },
      }),
    },
    owner,
  };
}

function surfaceBox(selector: string): SurfaceBox | null {
  const element = querySelector(selector);
  if (!element) {
    return null;
  }
  const { width, height } = element.getBoundingClientRect();
  return { element, width, height };
}

function modelPickerSize(): ModelPickerSize | null {
  const trigger = querySelector(
    '[data-testid="model-picker-trigger"][aria-expanded="true"]',
  );
  const id = trigger?.getAttribute("aria-controls");
  const popup = id ? getElementById(id) : null;
  if (!popup || !popup.closest("[data-radix-popper-content-wrapper]")) {
    return null;
  }
  const { width, height } = popup.getBoundingClientRect();
  return {
    width: Math.round(width),
    height: Math.round(height),
    scrollHeight: popup.scrollHeight,
  };
}

function tooltipLayout(): {
  element: HTMLElement;
  layout: TooltipLayout;
  control: string | null;
} | null {
  const tooltip = querySelector(
    '[data-radix-popper-content-wrapper] [role="tooltip"]',
  );
  const popup = tooltip?.closest("[data-side]");
  if (!(popup instanceof HTMLElement) || !tooltip?.id) {
    return null;
  }
  const trigger = querySelector(
    ':is([data-state="delayed-open"],[data-state="instant-open"])[aria-describedby]',
  );
  const describesTooltip = trigger
    ?.getAttribute("aria-describedby")
    ?.split(/\s+/)
    .includes(tooltip.id);
  const control = describesTooltip ? trigger?.getAttribute("data-tour") : null;
  const side = popup.getAttribute("data-side");
  return {
    element: popup,
    layout: {
      width: popup.offsetWidth,
      height: popup.offsetHeight,
      side: side && /^(?:top|right|bottom|left)$/.test(side) ? side : null,
    },
    control:
      control && CHAT_TOOLTIP_CONTROLS.includes(control) ? control : null,
  };
}

const SUBPIXEL_TOLERANCE_PX = 0.5;

function boxesWithinSubpixelTolerance(
  previous: SurfaceBox | null,
  current: SurfaceBox | null,
): boolean {
  if (!previous && !current) {
    return true;
  }
  if (!previous || !current || previous.element !== current.element) {
    return false;
  }
  return (
    Math.abs(previous.width - current.width) < SUBPIXEL_TOLERANCE_PX &&
    Math.abs(previous.height - current.height) < SUBPIXEL_TOLERANCE_PX
  );
}

function tenthPx({ width, height }: SurfaceBox): BoxSize {
  return {
    width: Math.round(width * 10) / 10,
    height: Math.round(height * 10) / 10,
  };
}

function surfaceChange(
  previous: SurfaceBox | null,
  current: SurfaceBox | null,
): SurfaceChange | undefined {
  if (!previous) {
    return current ? "appeared" : undefined;
  }
  if (!current) {
    return "removed";
  }
  if (previous.element !== current.element) {
    return "replaced";
  }
  return boxesWithinSubpixelTolerance(previous, current) ? "stable" : "resized";
}

/** Sample only after the native warning. The next frame can deliver skipped
 * notifications. Observed layout changes alone do not identify their owner.
 */
export function observeResizeObserverDelivery(
  trusted: boolean,
  report: (evidence: ResizeObserverDeliveryEvidence) => void,
): void {
  if (!trusted) {
    report({ observation: "untrusted" });
    return;
  }
  const continuingEpisode = finishPending !== null;
  finishPending?.("repeat");
  if (getVisibilityState() !== "visible") {
    episodeStartMs = null;
    episodeRepeatCount = 0;
    report({ observation: "hidden" });
    return;
  }
  const start = performance.now();
  if (continuingEpisode && episodeStartMs !== null) {
    episodeRepeatCount++;
  } else {
    episodeStartMs = start;
    episodeRepeatCount = 0;
    episodeFrames = 0;
  }
  const currentEpisodeStart = episodeStartMs;
  const remainingWindowMs = Math.max(
    0,
    DELIVERY_WINDOW_MS - (start - currentEpisodeStart),
  );
  const before = SAMPLED_SURFACES.map(([key, selector]) => ({
    key,
    selector,
    box: surfaceBox(selector),
  }));
  const modelPickerBefore = modelPickerSize();
  const dialogPopperBefore = dialogPopperLayout();
  const tooltipBefore = tooltipLayout();
  let animationFrames = 0;
  let animation: number;
  // A notice late in the shared window leaves its own sample a few
  // milliseconds (prod GvM8t30q6hTcTLLX: 4 ms, no frame, nothing moved).
  // Two frames have to be measured before the deadline can decide.
  let isDeadlineOver = false;
  const finish = (observation: ObservationEnd): void => {
    if (finishPending !== finish) {
      return;
    }
    finishPending = null;
    clearTimeout(deadline);
    cancelAnimationFrame(animation);
    removePagehide();
    const now = performance.now();
    const episodeElapsedMs = Math.round(now - currentEpisodeStart);
    const repeatCount = episodeRepeatCount;
    const measuredFrames = episodeFrames;
    if (observation !== "repeat") {
      episodeStartMs = null;
      episodeRepeatCount = 0;
    }
    const surfaceChanges: Partial<Record<Surface, SurfaceChange>> = {};
    const resizedBoxes: Partial<
      Record<Surface, { before: BoxSize; after: BoxSize }>
    > = {};
    for (const { key, selector, box } of before) {
      const afterBox = surfaceBox(selector);
      const change = surfaceChange(box, afterBox);
      if (change) {
        surfaceChanges[key] = change;
      }
      if (change === "resized" && box && afterBox) {
        resizedBoxes[key] = {
          before: tenthPx(box),
          after: tenthPx(afterBox),
        };
      }
    }
    const dialogPopperAfter = dialogPopperBefore ? dialogPopperLayout() : null;
    const tooltipAfter = tooltipBefore ? tooltipLayout() : null;
    report({
      observation,
      elapsedMs: Math.round(now - start),
      ...(repeatCount > 0 ? { episodeElapsedMs, repeatCount } : {}),
      animationFrames,
      episodeFrames: measuredFrames,
      surfaceChanges,
      ...(recentDeliveries.length > 0
        ? { recentDeliveries: describeRecentDeliveries(now) }
        : {}),
      ...(Object.keys(resizedBoxes).length > 0 ? { resizedBoxes } : {}),
      ...(modelPickerBefore
        ? {
            modelPicker: {
              before: modelPickerBefore,
              after: modelPickerSize(),
            },
          }
        : {}),
      ...(dialogPopperBefore
        ? {
            dialogPopper: {
              before: dialogPopperBefore.layout,
              after:
                dialogPopperAfter?.element === dialogPopperBefore.element
                  ? dialogPopperAfter.layout
                  : null,
              owner: dialogPopperBefore.owner,
            },
          }
        : {}),
      ...(tooltipBefore && {
        tooltip: {
          before: tooltipBefore.layout,
          after:
            tooltipAfter?.element === tooltipBefore.element
              ? tooltipAfter.layout
              : null,
          control: tooltipBefore.control,
        },
      }),
    });
  };
  let previousFrame = before.map(({ box }) => box);
  const sampleFrame = (): void => {
    animationFrames++;
    episodeFrames++;
    const frame = before.map(({ selector }) => surfaceBox(selector));
    const frameStable = frame.every((box, index) =>
      boxesWithinSubpixelTolerance(previousFrame[index] ?? null, box),
    );
    previousFrame = frame;
    if (animationFrames >= 2) {
      const changes = before.map(({ box, selector }) =>
        surfaceChange(box, surfaceBox(selector)),
      );
      // A popper that closed is gone for good, so the rest can still settle
      // (prod g555eZuAr-kua-K5: the skill filter closed and the list behind
      // it shrank 27 px, the sample ended before it could tell).
      const onlyResizes = changes.every(
        (change, index) =>
          change === undefined ||
          change === "stable" ||
          change === "resized" ||
          (change === "removed" && before[index]?.key === "popper"),
      );
      if (animationFrames === 2 && !changes.includes("resized")) {
        finish("two-frames");
        return;
      }
      if (
        changes.includes("resized") &&
        onlyResizes &&
        frameStable &&
        animationFrames >= 3
      ) {
        finish("settled");
        return;
      }
      if (!onlyResizes) {
        finish("two-frames");
        return;
      }
      if (isDeadlineOver) {
        finish("deadline");
        return;
      }
    }
    animation = requestAnimationFrame(sampleFrame);
  };
  const deadline = setTimeout(() => {
    isDeadlineOver = true;
    if (animationFrames >= 2) {
      finish("deadline");
    }
  }, remainingWindowMs);
  const removePagehide = addWindowListener("pagehide", () =>
    finish("pagehide"),
  );
  finishPending = finish;
  animation = requestAnimationFrame(sampleFrame);
}

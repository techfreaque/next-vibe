/**
 * The /tools design-system contract, as data. `measureToolPage` runs inside
 * the browser (Playwright `page.evaluate`) and reads the layout facts of the
 * open tool page; `toolPageDeviations` turns them into rule violations. The
 * guard e2e test and the audit script share both, so the numbers in the
 * audit and the test's verdict always agree.
 *
 * Rules (see ODOO-PATTERNS "Phase B design system"):
 * - every page renders inside the tools shell
 * - exactly one control panel, and the page's only h1 is in it
 * - heading levels never skip (h1 -> h3)
 * - content starts at the page inset, or at the centred sheet edge
 * - content boxes end at the same inset (no narrower ad-hoc columns)
 * - no horizontal page overflow
 * - text sizes and button heights stay on the shared scale
 */

/** Tailwind type scale in px: xs, sm, base, lg, xl, 2xl, 3xl, 4xl. */
export const toolTextSizes = [12, 14, 16, 18, 20, 24, 30, 36] as const;
/** Button heights in px: icon-xs, xs, sm, default, lg, touch. */
export const toolButtonHeights = [24, 28, 32, 36, 40, 44] as const;
/** Page inset (`toolPageTokens.padding`): px-3, px-4 from a 48rem page. */
export const toolPageInset = { narrow: 12, wide: 16, breakpoint: 768 } as const;
/** `toolPageTokens.sheet` (max-w-6xl) and the record + chatter width. */
export const toolSheetWidths = [1152, 1536] as const;

export interface ToolPageMeasure {
  url: string;
  viewport: number;
  shell: boolean;
  launcher: boolean;
  launcherOffset: number;
  frames: number;
  panels: number;
  h1Total: number;
  h1InPanel: number;
  headingSkips: string[];
  contentLeft: number;
  boxRight: number;
  /** Outermost element sharing the content's left edge (tag + classes), for triage. */
  insetCulprit: string;
  overflowX: boolean;
  textSizes: number[];
  buttonHeights: number[];
  unavailable: boolean;
}

export type ToolPageDeviationKind =
  | "shell"
  | "control-panel"
  | "h1"
  | "heading-levels"
  | "inset"
  | "width"
  | "overflow"
  | "text-size"
  | "button-size"
  | "launcher-centre"
  | "unavailable";

export interface ToolPageDeviation {
  kind: ToolPageDeviationKind;
  detail: string;
}

/**
 * Runs in the page. Self-contained on purpose: Playwright serialises the
 * function source, so it may not reference anything outside its body.
 */
/* oxlint-disable restricted/no-browser-globals, unicorn/consistent-function-scoping -- runs inside the page via Playwright, so it reads the DOM directly and keeps every helper in its own body */
export function measureToolPage(): ToolPageMeasure {
  const visible = (el: Element): boolean => {
    const rect = el.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) {
      return false;
    }
    const style = getComputedStyle(el);
    return (
      style.visibility !== "hidden" &&
      style.display !== "none" &&
      Number(style.opacity) > 0.05
    );
  };
  const outside = (el: Element): boolean =>
    Boolean(
      el.closest(
        "#admin-tools-toolbar,[role=dialog],[role=menu],[role=listbox],[data-radix-popper-content-wrapper],.sr-only,[aria-hidden=true],[data-sonner-toaster]",
      ),
    );
  const toolbar = document.querySelector("#admin-tools-toolbar");
  const launcher = document.querySelector("[data-tools-launcher]");
  const panels = [...document.querySelectorAll("[data-control-panel]")].filter(
    (el) => visible(el) && !el.closest("[role=dialog]"),
  );
  const panel = panels[0];
  const floor =
    panel?.getBoundingClientRect().bottom ??
    toolbar?.getBoundingClientRect().bottom ??
    0;
  const headings = [...document.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(
    (el) =>
      visible(el) &&
      !el.closest("#admin-tools-toolbar,[role=dialog],[role=menu]"),
  );
  const h1s = headings.filter((el) => el.tagName === "H1");
  const skips: string[] = [];
  let level = 0;
  for (const heading of headings) {
    const next = Number(heading.tagName.slice(1));
    if (next > level + 1) {
      skips.push(
        `h${level || 0}>h${next}:${(heading.textContent ?? "").trim().slice(0, 30)}`,
      );
    }
    level = next;
  }
  let contentLeft = Number.POSITIVE_INFINITY;
  let edgeElement: Element | undefined;
  let boxRight = 0;
  const textSizes = new Set<number>();
  const buttonHeights = new Set<number>();
  const viewport = document.documentElement.clientWidth;
  // Right edge of the nearest ancestor that clips horizontally (a table or
  // kanban scroller): content scrolled inside it is not page width.
  const clips = new Map<Element, number>();
  const clipRight = (el: Element): number => {
    const parent = el.parentElement;
    if (!parent || parent === document.body) {
      return Number.POSITIVE_INFINITY;
    }
    const known = clips.get(parent);
    if (known !== undefined) {
      return known;
    }
    const overflow = getComputedStyle(parent).overflowX;
    const right =
      overflow === "visible"
        ? clipRight(parent)
        : Math.min(parent.getBoundingClientRect().right, clipRight(parent));
    clips.set(parent, right);
    return right;
  };
  const painted = (style: CSSStyleDeclaration): boolean =>
    parseFloat(style.borderLeftWidth) > 0 ||
    (style.backgroundColor !== "rgba(0, 0, 0, 0)" &&
      style.backgroundColor !== "transparent");
  const content = launcher ?? document.querySelector("main") ?? document.body;
  for (const el of content.querySelectorAll("*")) {
    if (outside(el) || el.closest("[data-control-panel]") || !visible(el)) {
      continue;
    }
    const rect = el.getBoundingClientRect();
    if (rect.top < floor - 1 || rect.right < 0 || rect.left > viewport) {
      continue;
    }
    const style = getComputedStyle(el);
    if (style.position === "fixed" || style.position === "absolute") {
      continue;
    }
    const text = [...el.childNodes].some(
      (node) => node.nodeType === 3 && (node.textContent ?? "").trim() !== "",
    );
    const box = painted(style);
    // Centred text (empty states, captions) does not mark the content edge.
    const parentStyle = el.parentElement
      ? getComputedStyle(el.parentElement)
      : undefined;
    const centred =
      style.textAlign === "center" ||
      parentStyle?.alignItems === "center" ||
      parentStyle?.justifyContent === "center" ||
      parentStyle?.justifyItems === "center";
    if (box || (text && !centred)) {
      if (rect.left < contentLeft) {
        contentLeft = rect.left;
        edgeElement = el;
      }
    }
    if (box && rect.width > viewport / 3) {
      boxRight = Math.max(boxRight, Math.min(rect.right, clipRight(el)));
    }
    if (text) {
      textSizes.add(Math.round(parseFloat(style.fontSize) * 2) / 2);
    }
    // Real buttons only: link-style buttons (no border, no fill) are text.
    if (
      (el.tagName === "BUTTON" || el.getAttribute("role") === "button") &&
      box &&
      !el.closest("table") &&
      // Taller clickable rows and cards are surfaces, not buttons.
      rect.height <= 48
    ) {
      buttonHeights.add(Math.round(rect.height));
    }
  }
  let insetCulprit = "";
  if (edgeElement) {
    let culprit = edgeElement;
    const left = Math.round(edgeElement.getBoundingClientRect().left);
    while (
      culprit.parentElement &&
      !culprit.parentElement.matches(
        "[data-tool-page-sheet],[data-tool-page-body],main,body",
      ) &&
      Math.round(culprit.parentElement.getBoundingClientRect().left) === left
    ) {
      culprit = culprit.parentElement;
    }
    insetCulprit = `${culprit.tagName.toLowerCase()}.${String(culprit.getAttribute("class") ?? "").slice(0, 140)}`;
  }
  let launcherOffset = 0;
  const grid = launcher?.querySelector("[data-tools-app]")?.parentElement;
  if (grid) {
    const rect = grid.getBoundingClientRect();
    launcherOffset = Math.round(rect.left - (viewport - rect.right));
  }
  const bodyText = (content.textContent ?? "").slice(0, 4000);
  return {
    url: location.pathname + location.search,
    viewport,
    shell: Boolean(toolbar),
    launcher: Boolean(launcher),
    launcherOffset,
    frames: document.querySelectorAll("[data-tool-page]").length,
    panels: panels.length,
    h1Total: h1s.length,
    h1InPanel: h1s.filter((el) => el.closest("[data-control-panel]")).length,
    headingSkips: skips.slice(0, 4),
    contentLeft: Number.isFinite(contentLeft) ? Math.round(contentLeft) : -1,
    boxRight: Math.round(boxRight),
    insetCulprit,
    overflowX: document.documentElement.scrollWidth > viewport + 1,
    textSizes: [...textSizes].toSorted((a, b) => a - b),
    buttonHeights: [...buttonHeights].toSorted((a, b) => a - b),
    unavailable:
      /Tool unavailable|not available|Not Found|Something went wrong/i.test(
        bodyText,
      ),
  };
}

/* oxlint-enable restricted/no-browser-globals, unicorn/consistent-function-scoping */

/** Allowed left edges: the page inset, or the edge of a centred sheet. */
export function allowedContentEdges(viewport: number): number[] {
  const inset =
    viewport >= toolPageInset.breakpoint
      ? toolPageInset.wide
      : toolPageInset.narrow;
  const inner = viewport - 2 * inset;
  return [
    inset,
    ...toolSheetWidths
      .filter((width) => width < inner)
      .map((width) => inset + (inner - width) / 2),
  ];
}

const near = (
  value: number,
  targets: readonly number[],
  tolerance = 1,
): boolean => targets.some((target) => Math.abs(value - target) <= tolerance);

export function toolPageDeviations(m: ToolPageMeasure): ToolPageDeviation[] {
  const found: ToolPageDeviation[] = [];
  const add = (kind: ToolPageDeviationKind, detail: string): void => {
    found.push({ kind, detail });
  };
  if (!m.shell) {
    add("shell", "page renders outside the tools shell");
  }
  if (m.unavailable) {
    add("unavailable", "page shows an unavailable or error state");
  }
  const sizes = m.textSizes.filter((size) => !near(size, toolTextSizes, 0.5));
  const textDeviation = (): void => {
    if (sizes.length > 0) {
      add("text-size", `off-scale text ${sizes.join("/")}px`);
    }
  };
  if (m.launcher) {
    if (Math.abs(m.launcherOffset) > 2) {
      add("launcher-centre", `tile grid off centre by ${m.launcherOffset}px`);
    }
    if (m.h1Total !== 1) {
      add("h1", `${m.h1Total} h1 elements`);
    }
    if (m.overflowX) {
      add("overflow", "page scrolls horizontally");
    }
    textDeviation();
    return found;
  }
  if (m.panels !== 1) {
    add("control-panel", `${m.panels} control panels`);
  }
  if (m.h1Total !== 1 || m.h1InPanel !== 1) {
    add("h1", `${m.h1Total} h1, ${m.h1InPanel} in the control panel`);
  }
  if (m.headingSkips.length > 0) {
    add("heading-levels", m.headingSkips.join(", "));
  }
  const edges = allowedContentEdges(m.viewport);
  if (m.contentLeft >= 0 && !near(m.contentLeft, edges)) {
    add(
      "inset",
      `content starts at ${m.contentLeft}px, not ${edges.join("/")}`,
    );
  }
  if (m.boxRight > 0 && !near(m.viewport - m.boxRight, edges)) {
    add(
      "width",
      `content boxes end ${m.viewport - m.boxRight}px from the edge, not ${edges.join("/")}`,
    );
  }
  if (m.overflowX) {
    add("overflow", "page scrolls horizontally");
  }
  textDeviation();
  const heights = m.buttonHeights.filter(
    (height) => !near(height, toolButtonHeights, 0.5),
  );
  if (heights.length > 0) {
    add("button-size", `off-scale buttons ${heights.join("/")}px`);
  }
  return found;
}

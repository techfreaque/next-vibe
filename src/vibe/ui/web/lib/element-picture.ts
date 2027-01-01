/**
 * Draws laid out elements into a PNG on this device. Nothing leaves the
 * browser: each element is copied with its computed styles, fonts and images
 * into an SVG, and the browser paints these SVGs below each other on a canvas.
 */

const XHTML = "http://www.w3.org/1999/xhtml";
const SVG = "http://www.w3.org/2000/svg";

/** Logical twins of physical properties, and what a still picture cannot show. */
const SKIPPED_PROPERTY =
  /^--|(?:^|-)(?:block|inline)(?:-|$)|^(?:animation|transition|cursor|will-change|user-select|pointer-events|scroll|overscroll|contain|content-visibility)/;
/** Inside an icon the shapes keep their attributes: only paint is inherited. */
const ICON_PAINT = [
  "color",
  "fill",
  "fill-opacity",
  "fill-rule",
  "opacity",
  "stroke",
  "stroke-linecap",
  "stroke-linejoin",
  "stroke-width",
] as const;
/** Characters XML refuses, which would make the whole picture unreadable. */
// oxlint-disable-next-line no-control-regex -- exactly these characters are meant
const NOT_XML = /[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g;

type PageWindow = Window & typeof globalThis;

interface Copy {
  view: PageWindow;
  /** Every length in the copy is this many times the one on the page. */
  unit: number;
  clip: DOMRect;
  /** Computed values of an element without any style: these need no rule. */
  initial: ReadonlyMap<string, string>;
  /** One class per distinct rule text. */
  classes: Map<string, string>;
  images: Array<{ copy: Element; url: string }>;
}

const dataUrls = new Map<string, Promise<string | null>>();
const fontRuleTexts = new Map<string, string>();

/** A file as a data: URL, or null when it cannot be read from this page. */
function toDataUrl(url: string): Promise<string | null> {
  if (url.startsWith("data:")) {
    return Promise.resolve(url);
  }
  const known = dataUrls.get(url);
  if (known) {
    return known;
  }
  const loading = (async (): Promise<string | null> => {
    try {
      // oxlint-disable-next-line restricted/no-raw-fetch -- font and image bytes the page already shows
      const response = await fetch(url);
      if (!response.ok) {
        return null;
      }
      const blob = await response.blob();
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        // Null after a failed read.
        reader.addEventListener("loadend", () => {
          resolve(typeof reader.result === "string" ? reader.result : null);
        });
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  })();
  dataUrls.set(url, loading);
  void loading.then((result) => {
    // Only fonts are worth keeping, and a failed read may work next time.
    if (result === null || !/^data:(?:font|application\/font)/.test(result)) {
      dataUrls.delete(url);
    }
    return undefined;
  });
  return loading;
}

/** Whether the bytes of a file may be read, so that it can be in a picture. */
export async function canReadFile(url: string): Promise<boolean> {
  return (await toDataUrl(new URL(url, document.baseURI).href)) !== null;
}

function readInitialStyle(document: Document): Map<string, string> {
  const probe = document.createElement("span");
  probe.style.setProperty("all", "initial");
  document.body.append(probe);
  const style = document.defaultView?.getComputedStyle(probe);
  const values = new Map<string, string>();
  for (const name of style ? [...style] : []) {
    values.set(name, style?.getPropertyValue(name) ?? "");
  }
  probe.remove();
  return values;
}

function inUnits(value: string, unit: number): string {
  return unit === 1
    ? value
    : value
        .replaceAll(
          /(-?[\d.]+)px/g,
          (...[, length]) => `${Number(length) * unit}px`,
        )
        .replace(
          /^(matrix\((?:[^,]+,){4})([^,]+),([^)]+)\)$/,
          (...[, turn, x, y]) =>
            `${turn}${Number(x) * unit},${Number(y) * unit})`,
        );
}

function declarations(style: CSSStyleDeclaration, copy: Copy): string {
  let text = "";
  for (const name of style) {
    if (SKIPPED_PROPERTY.test(name)) {
      continue;
    }
    let value = style.getPropertyValue(name);
    if (name.startsWith("overflow-") && /auto|scroll/.test(value)) {
      value = "hidden";
    }
    if (name === "width" && /\.\d+px$/.test(value)) {
      // Computed widths are printed rounded down: without this a word that
      // exactly fits its box moves to the next line.
      value = `${(Number.parseFloat(value) + 0.02).toFixed(3)}px`;
    }
    const isDefault =
      (value === copy.initial.get(name) &&
        // Enlarged, even a default length needs a rule.
        (copy.unit === 1 || !/[1-9][\d.]*px/.test(value))) ||
      // Repeating the text colour would also paint the numbers of a list.
      (name === "-webkit-text-fill-color" && value === style.color);
    if (!isDefault && !value.includes("url(")) {
      text += `${name}:${name === "content" ? value : inUnits(value, copy.unit)};`;
    }
  }
  return text;
}

function classFor(rule: string, copy: Copy): string {
  const known = copy.classes.get(rule);
  if (known) {
    return known;
  }
  const name = `p${copy.classes.size}`;
  copy.classes.set(rule, name);
  return name;
}

/**
 * Start of every rule. The two widths are reported as 0 while no line is drawn,
 * but apply with 3px as soon as one is.
 */
const RESET = "all:initial;border-width:0;outline-width:0;";

/** Whether everything in a box that may wrap stands in one line. */
function isOneLine(source: Element): boolean {
  const boxes = Array.from(source.children, (child) =>
    child.getBoundingClientRect(),
  ).filter(({ width }) => width > 0);
  return boxes.every(({ top }) => boxes.every(({ bottom }) => top < bottom));
}

/** Rules carry `&` where their class goes. */
function htmlClasses(source: Element, copy: Copy): string {
  const style = copy.view.getComputedStyle(source);
  // The copied sizes fill the line exactly, so rounding would wrap it.
  const line =
    style.flexWrap === "wrap" && isOneLine(source) ? "flex-wrap:nowrap;" : "";
  const names = [
    classFor(`&{${RESET}${declarations(style, copy)}${line}}`, copy),
  ];
  for (const pseudo of ["::before", "::after"]) {
    const pseudoStyle = copy.view.getComputedStyle(source, pseudo);
    const content = pseudoStyle.getPropertyValue("content");
    if (content && content !== "none" && content !== "normal") {
      names.push(
        classFor(
          `&${pseudo}{${RESET}${declarations(pseudoStyle, copy)}}`,
          copy,
        ),
      );
    }
  }
  if (style.display === "list-item") {
    const { color, fontWeight } = copy.view.getComputedStyle(
      source,
      "::marker",
    );
    names.push(
      classFor(`&::marker{color:${color};font-weight:${fontWeight};}`, copy),
    );
  }
  return names.join(" ");
}

function isOutside(source: Element, copy: Copy): boolean {
  const box = source.getBoundingClientRect();
  return (
    box.bottom < copy.clip.top ||
    box.top > copy.clip.bottom ||
    box.right < copy.clip.left ||
    box.left > copy.clip.right
  );
}

function copyElement(source: Element, copy: Copy): Element {
  const { view } = copy;
  const inIcon =
    source.namespaceURI === SVG && !(source instanceof view.SVGSVGElement);
  const result = source.cloneNode(false);
  // cloneNode is typed as Node; the copy of an element is an element.
  if (!(result instanceof view.Element)) {
    return source;
  }
  const style = view.getComputedStyle(source);
  for (const { name } of [...result.attributes]) {
    if (
      /^(?:id|style|class|src|srcset|href|data-.*|aria-.*|on.*)$/.test(name)
    ) {
      result.removeAttribute(name);
    }
  }
  if (inIcon) {
    const paint = ICON_PAINT.map(
      (name) => `${name}:${style.getPropertyValue(name)};`,
    ).join("");
    result.setAttribute("class", classFor(`&{${paint}}`, copy));
  } else {
    result.setAttribute("class", htmlClasses(source, copy));
  }
  if (source instanceof view.HTMLInputElement && source.checked) {
    result.setAttribute("checked", "");
  }
  if (source instanceof view.HTMLImageElement) {
    result.setAttribute("alt", "");
    const url = source.currentSrc || source.src;
    if (url && !isOutside(source, copy)) {
      copy.images.push({ copy: result, url });
    }
    return result;
  }
  // A block nobody sees keeps its size, not its content: a long answer would
  // otherwise be copied whole for the part that is shown.
  if (
    /^(?:block|flex|grid|list-item)$/.test(style.display) &&
    isOutside(source, copy)
  ) {
    return result;
  }
  let target = result;
  if (source.scrollTop > 0) {
    target = view.document.createElementNS(XHTML, "div");
    target.setAttribute(
      "style",
      `all:initial;display:block;position:relative;top:${-source.scrollTop * copy.unit}px`,
    );
    result.append(target);
  }
  for (const child of source.childNodes) {
    if (child instanceof view.Element) {
      if (view.getComputedStyle(child).display !== "none") {
        target.append(copyElement(child, copy));
      }
    } else if (child instanceof view.Text) {
      target.append(
        view.document.createTextNode(child.data.replaceAll(NOT_XML, "")),
      );
    }
  }
  return result;
}

function isInUnicodeRange(range: string, codePoints: Set<number>): boolean {
  if (!range) {
    return true;
  }
  const spans = range.split(",").map((part) => {
    const [from, to] = part.trim().replace(/^u\+/i, "").split("-", 2);
    return {
      from: Number.parseInt(from.replaceAll("?", "0"), 16),
      to: Number.parseInt((to ?? from).replaceAll("?", "f"), 16),
    };
  });
  return [...codePoints].some((point) =>
    spans.some(({ from, to }) => point >= from && point <= to),
  );
}

function fontFaces(rules: CSSRuleList, view: PageWindow): CSSFontFaceRule[] {
  return [...rules].flatMap((rule) => {
    if (rule instanceof view.CSSFontFaceRule) {
      return [rule];
    }
    return rule instanceof view.CSSImportRule && rule.styleSheet
      ? fontFaces(rule.styleSheet.cssRules, view)
      : [];
  });
}

/** The page's own font files that the copied text needs, with their bytes. */
async function fontRules(copy: Copy, text: string): Promise<string[]> {
  const used = [...copy.classes.keys()].join("");
  const codePoints = new Set(
    Array.from(text, (character) => character.codePointAt(0) ?? 0),
  );
  const { document } = copy.view;
  const faces = [...document.styleSheets].flatMap((sheet) => {
    try {
      return fontFaces(sheet.cssRules, copy.view);
    } catch {
      // A stylesheet from another origin does not show its rules.
      return [];
    }
  });
  const rules = await Promise.all(
    faces.map(async ({ style, parentStyleSheet }): Promise<string> => {
      const family = style.getPropertyValue("font-family");
      const range = style.getPropertyValue("unicode-range");
      const source = style.getPropertyValue("src");
      const file = /url\(["']?([^"')]+)["']?\)/.exec(source)?.[1];
      if (
        // Text in a font from the device, `local()`, would stay invisible: a
        // picture is painted before that font arrives. Without the rule the
        // browser picks a font of the device by itself.
        !file ||
        !used.includes(family.replaceAll(/["']/g, "")) ||
        !isInUnicodeRange(range, codePoints)
      ) {
        return "";
      }
      const data = await toDataUrl(
        new URL(file, parentStyleSheet?.href ?? document.baseURI).href,
      );
      if (!data) {
        return "";
      }
      const optional = [
        "font-display",
        "font-weight",
        "font-style",
        "unicode-range",
      ]
        .map((name) => ({ name, value: style.getPropertyValue(name) }))
        .filter(({ value }) => value)
        .map(({ name, value }) => `${name}:${value};`)
        .join("");
      // One string for all copies: with a hundred messages the same font would
      // otherwise be in memory a hundred times.
      const key = `${family}${optional}${file}`;
      const rule =
        fontRuleTexts.get(key) ??
        `@font-face{font-family:${family};${optional}src:url(${data});}`;
      fontRuleTexts.set(key, rule);
      return rule;
    }),
  );
  return rules.filter(Boolean);
}

/** One element as it stood on the page, ready to be painted. */
export interface ElementCopy {
  /** Size in CSS pixels. */
  width: number;
  height: number;
  /** The SVG around the place of the font rules. */
  svg: [start: string, end: string];
  fonts: string[];
}

const FONTS_PLACE = "/*fonts*/";

/**
 * WebKit puts positioned elements in the wrong place when it scales an SVG, so
 * there the lengths themselves are enlarged. Elsewhere the text is laid out in
 * the size of the page: every line breaks where it does on screen.
 */
function lengthUnit(scale: number): number {
  return "webkitConvertPointFromNodeToPage" in window ? scale : 1;
}

/** Copies an element for a picture with `scale` device pixels per CSS pixel. */
export async function copyForPicture(
  element: Element,
  scale: number,
): Promise<ElementCopy | null> {
  const view = element.ownerDocument.defaultView;
  if (!view) {
    return null;
  }
  const unit = lengthUnit(scale);
  const clip = element.getBoundingClientRect();
  const copy: Copy = {
    view,
    unit,
    clip,
    initial: readInitialStyle(view.document),
    classes: new Map(),
    images: [],
  };
  const root = copyElement(element, copy);
  const [fonts] = await Promise.all([
    fontRules(copy, root.textContent ?? ""),
    ...copy.images.map(async (image) => {
      const data = await toDataUrl(image.url);
      if (data) {
        image.copy.setAttribute("src", data);
      }
    }),
  ]);
  const svg = view.document.implementation.createDocument(SVG, "svg", null);
  const { documentElement } = svg;
  const width = clip.width * unit;
  const height = clip.height * unit;
  documentElement.setAttribute("width", String(clip.width * scale));
  documentElement.setAttribute("height", String(clip.height * scale));
  documentElement.setAttribute("viewBox", `0 0 ${width} ${height}`);
  const page = svg.createElementNS(SVG, "foreignObject");
  page.setAttribute("width", String(width));
  page.setAttribute("height", String(height));
  const style = svg.createElementNS(XHTML, "style");
  style.textContent =
    FONTS_PLACE +
    Array.from(copy.classes, ([rule, name]) =>
      rule.replace("&", `.${name}`),
    ).join("");
  page.append(style, svg.importNode(root, true));
  documentElement.append(page);
  const text = new XMLSerializer().serializeToString(svg).toWellFormed();
  const place = text.indexOf(FONTS_PLACE);
  return {
    width: clip.width,
    height: clip.height,
    svg: [text.slice(0, place), text.slice(place + FONTS_PLACE.length)],
    fonts,
  };
}

async function loadCopy({
  svg,
  fonts,
}: ElementCopy): Promise<HTMLImageElement> {
  const image = new Image();
  image.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg[0] + fonts.join("") + svg[1])}`;
  await image.decode();
  return image;
}

/** What every current browser draws and encodes, in pixels. */
const MAX_SIDE = 32_767;
/** iPhones before iOS 18 refuse more. */
const SAFE_AREA = 16_777_216;
const LARGE_AREA = MAX_SIDE * 1200;
let largestArea: number | undefined;

/** Most pixels one picture may have in this browser. */
export function largestPictureArea(): number {
  if (largestArea === undefined) {
    const canvas = document.createElement("canvas");
    canvas.width = 1200;
    canvas.height = MAX_SIDE;
    let drawn = false;
    try {
      const context = canvas.getContext("2d");
      context?.fillRect(0, MAX_SIDE - 1, 1, 1);
      drawn = context?.getImageData(0, MAX_SIDE - 1, 1, 1).data[3] === 255;
    } catch {
      // Firefox throws where the others stay blank.
    }
    // Gives the memory back at once; Safari otherwise keeps it for a while.
    canvas.width = 0;
    canvas.height = 0;
    largestArea = drawn ? LARGE_AREA : SAFE_AREA;
  }
  return largestArea;
}

/** Tallest picture, in CSS pixels, at this width and scale. */
export function tallestPicture(width: number, scale: number): number {
  return Math.floor(
    Math.min(MAX_SIDE, largestPictureArea() / (width * scale)) / scale,
  );
}

/**
 * A browser calls an SVG loaded before every font and image in it is ready:
 * Chromium starts to read a second font only while it paints, WebKit any.
 */
const PAINTS = 4;
const PAINT_PAUSE_MS = 120;
/** Copies painted together: enough to share the pauses, few enough for a phone. */
const PAINTED_AT_ONCE = 12;

/**
 * The copies below each other as one PNG with `scale` device pixels per CSS
 * pixel. Resolves null when the browser cannot draw it or `isStale` says that
 * nobody waits for it any more.
 */
export async function drawCopies(
  copies: readonly ElementCopy[],
  {
    scale,
    padding,
    background,
    isStale,
  }: {
    scale: number;
    /** CSS pixels above the first and below the last copy. */
    padding: number;
    background: string;
    isStale: () => boolean;
  },
): Promise<Blob | null> {
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(
    Math.max(...copies.map(({ width }) => width)) * scale,
  );
  canvas.height = Math.round(
    (copies.reduce((sum, { height }) => sum + height, 0) + padding * 2) * scale,
  );
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }
  context.fillStyle = background;
  context.fillRect(0, 0, canvas.width, canvas.height);
  let top = padding;
  const places = copies.map((copy) => {
    // On whole pixels, or every message would be a little blurred.
    const y = Math.round(top * scale);
    top += copy.height;
    return {
      copy,
      y,
      width: Math.round(copy.width * scale),
      height: Math.round(copy.height * scale),
    };
  });
  for (let start = 0; start < places.length; start += PAINTED_AT_ONCE) {
    const loaded = await Promise.all(
      places.slice(start, start + PAINTED_AT_ONCE).map(async (place) => ({
        ...place,
        image: await loadCopy(place.copy),
      })),
    );
    for (let paint = 1; paint <= PAINTS; paint++) {
      if (isStale()) {
        return null;
      }
      for (const { image, y, width, height } of loaded) {
        context.fillRect(0, y, width, height);
        context.drawImage(image, 0, y, width, height);
      }
      if (paint < PAINTS) {
        await new Promise((resolve) => {
          setTimeout(resolve, PAINT_PAUSE_MS);
        });
      }
    }
  }
  return new Promise((resolve) => {
    canvas.toBlob((png) => {
      canvas.width = 0;
      canvas.height = 0;
      resolve(png);
    }, "image/png");
  });
}

import { isApplicationBundlePath } from "./resource-diagnostics";

const MAX_STACK_CHARS = 32_768;
const MAX_STACK_LINES = 64;
const MAX_BUNDLE_POSITIONS = 6;
const MAX_REPEAT_PERIOD = 4;
const FRAME_LOCATION =
  /(?:^|[\s(@])((?:https?|[a-z-]+-extension):\/\/\S+?):(\d{1,8}):(\d{1,8})\)?$/i;
const HASHED_CHUNK = /(?:^|[-./])[0-9a-f]{8,}(?:\.[\w-]+)?\.js$/i;

type FrameKind =
  | "application-bundle"
  | "document"
  | "same-origin"
  | "cross-origin"
  | "extension"
  | "browser-masked"
  | "generated"
  | "native"
  | "unlocated";

type BundlePosition = {
  asset: string;
  line: number;
  column: number;
  frameIndex: number;
};

function parseFrame(
  text: string,
  origin: string,
  documentUrls: ReadonlySet<string>,
  frameIndex: number,
): { kind: FrameKind; bundle: BundlePosition | null } {
  const location = FRAME_LOCATION.exec(text);
  if (!location?.[1]) {
    if (/[@ (]webkit-masked-url:/i.test(text)) {
      return { kind: "browser-masked", bundle: null };
    }
    if (/[@ (](?:data|blob):/i.test(text)) {
      return { kind: "generated", bundle: null };
    }
    return {
      kind: /(?:\[native code\]|\(native\))$/.test(text)
        ? "native"
        : "unlocated",
      bundle: null,
    };
  }
  if (/^[a-z-]+-extension:\/\//i.test(location[1])) {
    return { kind: "extension", bundle: null };
  }
  let url: URL;
  try {
    url = new URL(location[1]);
  } catch {
    return { kind: "unlocated", bundle: null };
  }
  if (url.origin !== origin) {
    return { kind: "cross-origin", bundle: null };
  }
  url.hash = "";
  if (documentUrls.has(url.href)) {
    return { kind: "document", bundle: null };
  }
  return isApplicationBundlePath(url.pathname) &&
    url.pathname.length <= 160 &&
    HASHED_CHUNK.test(url.pathname) &&
    !url.username &&
    !url.password
    ? {
        kind: "application-bundle",
        bundle: {
          asset: url.pathname,
          line: Number(location[2]),
          column: Number(location[3]),
          frameIndex,
        },
      }
    : { kind: "same-origin", bundle: null };
}

type FrameRepeat = { firstFrame: number; period: number; frames: number };

function repeatedFrames(frames: readonly string[]): FrameRepeat | null {
  let longest: FrameRepeat | null = null;
  for (let period = 1; period <= MAX_REPEAT_PERIOD; period++) {
    let consecutiveMatches = 0;
    for (let index = period; index < frames.length; index++) {
      if (frames[index] !== frames[index - period]) {
        consecutiveMatches = 0;
        continue;
      }
      consecutiveMatches++;
      const span = consecutiveMatches + period;
      if (consecutiveMatches >= period && span > (longest?.frames ?? 0)) {
        longest = { firstFrame: index + 1 - span, period, frames: span };
      }
    }
  }
  return longest;
}

/** Preserve locatable app frames and characterize recursion without copying stack text. */
export function exceptionStackShape(
  stack: string | null | undefined,
  origin: string,
  documentUrls: readonly (string | undefined)[] = [],
): {
  frameCount: number;
  leadingFrameKinds: FrameKind[];
  frameKinds: Partial<Record<FrameKind, number>>;
  bundlePositions: BundlePosition[];
  repeatedFrames: FrameRepeat | null;
  sampleCapped: boolean;
} {
  const lines =
    stack?.slice(0, MAX_STACK_CHARS).split("\n", MAX_STACK_LINES + 1) ?? [];
  const documentUrlsWithoutHashes = new Set(
    documentUrls.flatMap((url) => (url ? [url.split("#", 1)[0] ?? url] : [])),
  );
  const frameKinds: Partial<Record<FrameKind, number>> = {};
  const frames: string[] = [];
  const bundlePositions: BundlePosition[] = [];
  const leadingFrameKinds: FrameKind[] = [];
  for (const line of lines.slice(0, MAX_STACK_LINES)) {
    const text = line.trim();
    if (
      !text.startsWith("at ") &&
      !/@(?:[a-z-]+:|\[native code\]|$)/i.test(text)
    ) {
      continue;
    }
    const { kind, bundle } = parseFrame(
      text,
      origin,
      documentUrlsWithoutHashes,
      frames.length,
    );
    frames.push(text);
    if (leadingFrameKinds.length < MAX_BUNDLE_POSITIONS) {
      leadingFrameKinds.push(kind);
    }
    frameKinds[kind] = (frameKinds[kind] ?? 0) + 1;
    if (
      bundle &&
      bundlePositions.length < MAX_BUNDLE_POSITIONS &&
      !bundlePositions.some(
        ({ asset, line: positionLine, column }) =>
          asset === bundle.asset &&
          positionLine === bundle.line &&
          column === bundle.column,
      )
    ) {
      bundlePositions.push(bundle);
    }
  }
  return {
    frameCount: frames.length,
    leadingFrameKinds,
    frameKinds,
    bundlePositions,
    repeatedFrames: repeatedFrames(frames),
    sampleCapped:
      lines.length > MAX_STACK_LINES || (stack?.length ?? 0) > MAX_STACK_CHARS,
  };
}

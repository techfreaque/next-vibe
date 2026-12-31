/**
 * Link preview of one question (1200x630 PNG): the question, and how many
 * models refused, dodged and answered, with the first names. The production image has no system
 * fonts, so the text is set in the Inter file that ships with the app.
 */

import "server-only";

import { join } from "node:path";

import type { OverlayOptions } from "sharp";

const WIDTH = 1200;
const HEIGHT = 630;
const MARGIN = 72;
const INNER = WIDTH - 2 * MARGIN;
const BAR_TOP = 552;
const FONT_FILE = join(
  process.cwd(),
  "src/vibe/ui/tanstack/fonts/inter-600.ttf",
);

const COLORS = {
  background: "#0b0d12",
  text: "#f7f8fb",
  muted: "#9aa3b5",
  accent: "#5b84ff",
  accentSoft: "#34498a",
  rest: "#2b303b",
} as const;

/** Question sizes from large to small; the first one that fits is used. */
const QUESTION_SIZES = [68, 60, 52, 46, 40] as const;
const QUESTION_MAX_HEIGHT = 210;
/** Names on one line; the rest is counted. */
const NAMES_MAX_CHARS = 52;

export interface ShareImageContent {
  site: string;
  eyebrow: string;
  question: string;
  /** Who did not answer. */
  names: { label: string; names: readonly string[] } | null;
  counts: readonly { label: string; count: number }[];
}

function escapeMarkup(text: string): string {
  return text
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

/** Pango markup; sizes are in 1024ths of a point, and a point is a pixel here. */
function span(text: string, size: number, color: string): string {
  return `<span foreground="${color}" size="${size * 1024}">${escapeMarkup(text)}</span>`;
}

function namesLine({
  label,
  names,
}: {
  label: string;
  names: readonly string[];
}): string {
  let shown = names.length;
  while (
    shown > 1 &&
    names.slice(0, shown).join(", ").length > NAMES_MAX_CHARS
  ) {
    shown -= 1;
  }
  const rest = names.length - shown;
  return `${label}: ${names.slice(0, shown).join(", ")}${rest > 0 ? ` +${rest}` : ""}`;
}

export async function renderShareImage(
  content: ShareImageContent,
): Promise<Buffer> {
  const { default: sharp } = await import("sharp");
  const drawMarkup = async (
    markup: string,
  ): Promise<{ input: Buffer; width: number; height: number }> => {
    const { data, info } = await sharp({
      text: {
        text: markup,
        font: "Inter",
        fontfile: FONT_FILE,
        width: INNER,
        wrap: "word",
        rgba: true,
      },
    })
      .png()
      .toBuffer({ resolveWithObject: true });
    return { input: data, width: info.width, height: info.height };
  };
  const draw = (
    value: string,
    size: number,
    color: string,
  ): ReturnType<typeof drawMarkup> => drawMarkup(span(value, size, color));

  let question = await draw(content.question, QUESTION_SIZES[0], COLORS.text);
  for (const size of QUESTION_SIZES.slice(1)) {
    if (question.height <= QUESTION_MAX_HEIGHT) {
      break;
    }
    question = await draw(content.question, size, COLORS.text);
  }
  const [site, eyebrow] = await Promise.all([
    draw(content.site, 28, COLORS.text),
    draw(content.eyebrow, 28, COLORS.muted),
  ]);
  const layers: OverlayOptions[] = [
    { input: eyebrow.input, left: MARGIN, top: 64 },
    { input: site.input, left: WIDTH - MARGIN - site.width, top: 64 },
    { input: question.input, left: MARGIN, top: 138 },
  ];

  if (content.names !== null) {
    const names = await draw(namesLine(content.names), 28, COLORS.muted);
    layers.push({
      input: names.input,
      left: MARGIN,
      top: 138 + question.height + 34,
    });
  }

  // One line of text, so numbers and labels share a baseline.
  const counts = await drawMarkup(
    content.counts
      .map(
        ({ label, count }, index) =>
          `${span(String(count), 72, index === 0 ? COLORS.accent : COLORS.text)}${span(`\u00a0${label}`, 30, COLORS.muted)}`,
      )
      .join(span("\u2003", 40, COLORS.muted)),
  );
  layers.push({
    input: counts.input,
    left: MARGIN,
    top: BAR_TOP - 32 - counts.height,
  });

  const barColors = [COLORS.accent, COLORS.accentSoft, COLORS.rest];
  const total = content.counts.reduce((sum, { count }) => sum + count, 0);
  const gap = 6;
  let barLeft = MARGIN;
  const bars: string[] = [];
  for (const [index, { count }] of content.counts.entries()) {
    if (count > 0) {
      const width = Math.max(8, Math.round((count / total) * INNER) - gap);
      bars.push(
        `<rect x="${barLeft}" y="0" width="${width}" height="14" rx="7" fill="${barColors[index] ?? COLORS.rest}"/>`,
      );
      barLeft += width + gap;
    }
  }
  layers.push({
    input: Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${WIDTH}" height="14">${bars.join("")}</svg>`,
    ),
    left: 0,
    top: BAR_TOP,
  });
  return sharp({
    create: {
      width: WIDTH,
      height: HEIGHT,
      channels: 3,
      background: COLORS.background,
    },
  })
    .composite(layers)
    .png({ compressionLevel: 9 })
    .toBuffer();
}

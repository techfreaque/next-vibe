import { createElement } from "next-vibe/ui/lib/dom";

/** One line of a paper: what it is, and what it comes to. */
interface PaperLine {
  text: string;
  amount: string;
}

/** What stands on a made-up document of a sample company. */
export interface Paper {
  /** Who wrote it. */
  from: string;
  /** Who it is for. A till receipt names nobody. */
  to?: string;
  title: string;
  day: string;
  lines: readonly PaperLine[];
  /** The last one is what has to be paid. */
  sums: readonly PaperLine[];
  signature?: { name: string; label: string };
  /** Says on the paper itself that all of it is made up. */
  note: string;
}

export const PAPER_TYPE = "image/jpeg";

const WIDTH = 900;
const MARGIN = 72;
const RIGHT = WIDTH - MARGIN;
const LINE = 44;
const INK = "#1f2937";
const FADED = "#6b7280";
const PLAIN = "system-ui, sans-serif";
const HANDWRITTEN = "'Segoe Script', 'Bradley Hand', 'Comic Sans MS', cursive";

/** A text in as many lines as it needs. */
function wrapped(
  context: CanvasRenderingContext2D,
  text: string,
  width: number,
): string[] {
  const lines: string[] = [];
  let line = "";
  for (const word of text.split(" ")) {
    const longer = line ? `${line} ${word}` : word;
    if (line && context.measureText(longer).width > width) {
      lines.push(line);
      line = word;
    } else {
      line = longer;
    }
  }
  return [...lines, line];
}

/** Draws from the top, and says where it ended. */
function draw(context: CanvasRenderingContext2D, paper: Paper): number {
  let y = MARGIN;
  const write = (
    text: string,
    {
      font = `24px ${PLAIN}`,
      color = INK,
      x = MARGIN,
      align = "left",
    }: {
      font?: string;
      color?: string;
      x?: number;
      align?: "left" | "right";
    } = {},
  ): void => {
    context.font = font;
    context.fillStyle = color;
    context.textAlign = align;
    context.fillText(text, x, y);
  };
  const rule = (): void => {
    context.fillStyle = "#d1d5db";
    context.fillRect(MARGIN, y - LINE / 2, RIGHT - MARGIN, 2);
    y += LINE / 2;
  };
  const row = ({ text, amount }: PaperLine, font?: string): void => {
    write(amount, { font, x: RIGHT, align: "right" });
    const room = RIGHT - MARGIN - context.measureText(amount).width - 32;
    for (const line of wrapped(context, text, room)) {
      write(line, { font });
      y += LINE;
    }
  };

  write(paper.from, { font: `600 30px ${PLAIN}` });
  write(paper.day, { color: FADED, x: RIGHT, align: "right" });
  y += LINE * 2;
  if (paper.to) {
    write(paper.to);
    y += LINE * 2;
  }
  write(paper.title, { font: `600 38px ${PLAIN}` });
  y += LINE * 1.5;
  rule();
  for (const line of paper.lines) {
    row(line);
  }
  rule();
  for (const [index, sum] of paper.sums.entries()) {
    row(sum, index === paper.sums.length - 1 ? `600 26px ${PLAIN}` : undefined);
  }
  if (paper.signature) {
    y += LINE * 1.5;
    write(paper.signature.name, {
      font: `46px ${HANDWRITTEN}`,
      color: "#1d4ed8",
    });
    y += LINE;
    rule();
    write(paper.signature.label, { color: FADED });
    y += LINE;
  }
  y += LINE;
  context.font = `20px ${PLAIN}`;
  for (const line of wrapped(context, paper.note, RIGHT - MARGIN)) {
    write(line, { font: `20px ${PLAIN}`, color: FADED });
    y += 30;
  }
  return y + MARGIN / 2;
}

/** A paper as a picture, in base64. A browser writes every script of the site. */
export function paperPicture(paper: Paper): string | null {
  // The page is also made on the server, where nobody draws.
  if (typeof document === "undefined") {
    return null;
  }
  const canvas = createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    return null;
  }
  canvas.width = WIDTH;
  canvas.height = Math.ceil(draw(context, paper));
  // A new height empties the canvas, so the paper is written again on white.
  context.fillStyle = "#ffffff";
  context.fillRect(0, 0, canvas.width, canvas.height);
  draw(context, paper);
  return canvas.toDataURL(PAPER_TYPE, 0.9).split(",")[1] ?? null;
}

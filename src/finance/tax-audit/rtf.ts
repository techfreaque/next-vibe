/** A document that every word processor opens and the company can go on writing in. */

export type RtfBlock =
  | { kind: "title" | "heading" | "text" | "bullet"; text: string }
  | { kind: "gap"; text: string };

/** ASCII only: other letters as their code, control characters escaped. */
function escaped(text: string): string {
  let result = "";
  for (let index = 0; index < text.length; index += 1) {
    const code = text.charCodeAt(index);
    const char = text.charAt(index);
    if (char === "\\" || char === "{" || char === "}") {
      result += `\\${char}`;
    } else if (code < 0x80) {
      result += char;
    } else {
      // Signed 16 bit, as the format wants it.
      result += `\\u${code > 0x7fff ? code - 0x10000 : code}?`;
    }
  }
  return result;
}

const STYLES = {
  title: ["\\pard\\sb0\\sa240\\b\\fs36 ", "\\b0\\par"],
  heading: ["\\pard\\sb320\\sa120\\keepn\\b\\fs26 ", "\\b0\\par"],
  text: ["\\pard\\sb0\\sa120\\fs21 ", "\\par"],
  bullet: ["\\pard\\li360\\fi-240\\sb0\\sa60\\fs21 \\bullet  ", "\\par"],
  // What the company has to fill in stands out.
  gap: ["\\pard\\sb0\\sa120\\fs21\\highlight1 ", "\\highlight0\\par"],
} as const;

export function rtfDocument(blocks: readonly RtfBlock[]): Buffer {
  const body = blocks.map(({ kind, text }) => {
    const [open, close] = STYLES[kind];
    return `${open}${escaped(text)}${close}`;
  });
  return Buffer.from(
    [
      "{\\rtf1\\ansi\\ansicpg1252\\deff0\\deflang1031",
      "{\\fonttbl{\\f0\\fswiss Arial;}}",
      "{\\colortbl;\\red255\\green242\\blue170;}",
      "\\paperw11906\\paperh16838\\margl1134\\margr1134\\margt1134\\margb1134",
      ...body,
      "}",
    ].join("\r\n"),
    "ascii",
  );
}

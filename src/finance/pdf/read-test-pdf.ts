import { inflateSync } from "node:zlib";

/**
 * For tests: a PDF of ours as bytes, its unpacked page content, and the text
 * copying from its pages gives.
 */
export function readTestPdf(bytes: Uint8Array): {
  raw: string;
  content: string;
  text: string;
} {
  const raw = Buffer.from(bytes).toString("latin1");
  const content = [
    ...raw.matchAll(/\/Filter \/FlateDecode \/Length (\d+) >>\nstream\n/gu),
  ]
    .map((match) => {
      const from = match.index + match[0].length;
      return inflateSync(
        bytes.subarray(from, from + Number(match[1])),
      ).toString("latin1");
    })
    .join("\n");
  const text = [...content.matchAll(/\/ActualText <FEFF([0-9A-F]+)>/gu)]
    .map((match) => Buffer.from(match[1], "hex").swap16().toString("utf16le"))
    .join("\n");
  return { raw, content, text };
}

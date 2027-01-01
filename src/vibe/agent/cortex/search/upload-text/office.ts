import { strFromU8, unzipSync } from "fflate";

import { decodeXmlText } from "../../../ai-stream/repository/attachments/xml-text";

export const POWERPOINT_MIME =
  "application/vnd.openxmlformats-officedocument.presentationml.presentation";

const MAX_EXPANDED_OFFICE_BYTES = 32 * 1024 * 1024;
const MAX_EXPANDED_SLIDE_BYTES = 4 * 1024 * 1024;
const SLIDE_XML = /^ppt\/slides\/slide([0-9]+)\.xml$/;
const TEXT_ELEMENT = /<(?:[\w.-]+:)?t(?:\s[^>]*)?>([^<]*)<\/(?:[\w.-]+:)?t>/g;

/** Read the ZIP directory without inflating the contents. */
export function withinOfficeArchiveBudget(bytes: Buffer): boolean {
  let expanded = 0;
  unzipSync(bytes, {
    filter: ({ originalSize }) => {
      expanded += originalSize;
      return false;
    },
  });
  return expanded <= MAX_EXPANDED_OFFICE_BYTES;
}

/** Slides store their editable text in DrawingML text elements. */
export function readPowerPointText(bytes: Buffer): string | null {
  let expanded = 0;
  const contents = unzipSync(bytes, {
    filter: ({ name, originalSize }) => {
      if (!SLIDE_XML.test(name)) {
        return false;
      }
      expanded += originalSize;
      return expanded <= MAX_EXPANDED_SLIDE_BYTES;
    },
  });
  if (expanded > MAX_EXPANDED_SLIDE_BYTES) {
    return null;
  }
  return Object.entries(contents)
    .toSorted(
      ([a], [b]) =>
        Number(SLIDE_XML.exec(a)?.[1]) - Number(SLIDE_XML.exec(b)?.[1]),
    )
    .flatMap(([, xml]) =>
      [...strFromU8(xml).matchAll(TEXT_ELEMENT)].map((match) =>
        decodeXmlText(match[1] ?? ""),
      ),
    )
    .join(" ");
}

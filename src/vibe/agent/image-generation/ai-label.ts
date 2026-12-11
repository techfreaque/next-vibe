/**
 * Machine-readable "made by AI" label for stored generated images.
 *
 * Some image models ship no label at all (no visible mark, no C2PA): Chroma,
 * Qwen-Image 3, Z-Image Turbo (s-edv.com image test, 2026-12-07). Every stored
 * image now carries the IPTC Digital Source Type `trainedAlgorithmicMedia` in
 * an XMP packet, the field platforms and the EU AI Act guidance read for
 * synthetic media.
 *
 * The packet is inserted without re-encoding (PNG iTXt chunk, JPEG APP1
 * segment, WebP XMP chunk), so pixels and file quality stay exactly as the
 * provider delivered them. An image that already carries provenance is left
 * untouched: adding bytes would break a C2PA manifest's hash binding, and an
 * existing XMP packet is the provider's own statement.
 */

export type AiLabelOutcome =
  | "labelled"
  | "has-provenance"
  | "has-xmp"
  | "unsupported";

const DIGITAL_SOURCE_TYPE =
  "http://cv.iptc.org/newscodes/digitalsourcetype/trainedAlgorithmicMedia";
const XMP_PNG_KEYWORD = "XML:com.adobe.xmp";
const XMP_JPEG_HEADER = "http://ns.adobe.com/xap/1.0/\0";

function escapeXml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/** The XMP packet: IPTC digital source type plus the generating model. */
export function aiLabelXmp(creatorTool: string): string {
  return [
    '<?xpacket begin="﻿" id="W5M0MpCehiHzreSzNTczkc9d"?>',
    '<x:xmpmeta xmlns:x="adobe:ns:meta/">',
    '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">',
    '<rdf:Description rdf:about=""',
    ' xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/"',
    ' xmlns:xmp="http://ns.adobe.com/xap/1.0/"',
    ` Iptc4xmpExt:DigitalSourceType="${DIGITAL_SOURCE_TYPE}"`,
    ` xmp:CreatorTool="${escapeXml(creatorTool)}"/>`,
    "</rdf:RDF>",
    "</x:xmpmeta>",
    '<?xpacket end="r"?>',
  ].join("");
}

// ── PNG ────────────────────────────────────────────────────────────────────

const PNG_SIGNATURE = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a,
]);

let crcTable: Uint32Array | undefined;

function crc32(bytes: Buffer): number {
  if (!crcTable) {
    crcTable = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
      crcTable[n] = c >>> 0;
    }
  }
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc = (crcTable[(crc ^ byte) & 0xff] ?? 0) ^ (crc >>> 8);
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function pngChunk(type: string, data: Buffer): Buffer {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeAndData = Buffer.concat([Buffer.from(type, "latin1"), data]);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(typeAndData));
  return Buffer.concat([length, typeAndData, crc]);
}

function labelPng(
  bytes: Buffer,
  xmp: string,
): { bytes: Buffer; outcome: AiLabelOutcome } {
  let offset = PNG_SIGNATURE.length;
  let afterIhdr: number | null = null;
  while (offset + 8 <= bytes.length) {
    const length = bytes.readUInt32BE(offset);
    const type = bytes.toString("latin1", offset + 4, offset + 8);
    const dataStart = offset + 8;
    if (type === "caBX") {
      return { bytes, outcome: "has-provenance" };
    }
    if (
      type === "iTXt" &&
      bytes.toString(
        "latin1",
        dataStart,
        dataStart + XMP_PNG_KEYWORD.length + 1,
      ) === `${XMP_PNG_KEYWORD}\0`
    ) {
      return { bytes, outcome: "has-xmp" };
    }
    const next = dataStart + length + 4;
    if (type === "IHDR") {
      afterIhdr = next;
    }
    if (type === "IEND") {
      break;
    }
    offset = next;
  }
  if (afterIhdr === null || afterIhdr > bytes.length) {
    return { bytes, outcome: "unsupported" };
  }
  // keyword \0, compression flag 0, method 0, language "" \0, translated "" \0
  const data = Buffer.concat([
    Buffer.from(`${XMP_PNG_KEYWORD}\0\0\0\0\0`, "latin1"),
    Buffer.from(xmp, "utf8"),
  ]);
  return {
    bytes: Buffer.concat([
      bytes.subarray(0, afterIhdr),
      pngChunk("iTXt", data),
      bytes.subarray(afterIhdr),
    ]),
    outcome: "labelled",
  };
}

// ── JPEG ───────────────────────────────────────────────────────────────────

function labelJpeg(
  bytes: Buffer,
  xmp: string,
): { bytes: Buffer; outcome: AiLabelOutcome } {
  let offset = 2;
  // JFIF (APP0) or Exif (APP1) must stay first: insert after them.
  let insertAt = 2;
  let leadingAppSegments = true;
  while (offset + 4 <= bytes.length && bytes[offset] === 0xff) {
    const marker = bytes[offset + 1] ?? 0;
    if (marker === 0xda || marker === 0xd9) {
      break;
    }
    const length = bytes.readUInt16BE(offset + 2);
    const payload = bytes.subarray(offset + 4, offset + 2 + length);
    if (marker === 0xeb && /c2pa|jumb/i.test(payload.toString("latin1"))) {
      return { bytes, outcome: "has-provenance" };
    }
    if (
      marker === 0xe1 &&
      payload.toString("latin1", 0, XMP_JPEG_HEADER.length) === XMP_JPEG_HEADER
    ) {
      return { bytes, outcome: "has-xmp" };
    }
    const next = offset + 2 + length;
    if (leadingAppSegments && (marker === 0xe0 || marker === 0xe1)) {
      insertAt = next;
    } else {
      leadingAppSegments = false;
    }
    offset = next;
  }
  const payload = Buffer.concat([
    Buffer.from(XMP_JPEG_HEADER, "latin1"),
    Buffer.from(xmp, "utf8"),
  ]);
  if (payload.length + 2 > 0xffff || insertAt > bytes.length) {
    return { bytes, outcome: "unsupported" };
  }
  const header = Buffer.from([0xff, 0xe1, 0, 0]);
  header.writeUInt16BE(payload.length + 2, 2);
  return {
    bytes: Buffer.concat([
      bytes.subarray(0, insertAt),
      header,
      payload,
      bytes.subarray(insertAt),
    ]),
    outcome: "labelled",
  };
}

// ── WebP ───────────────────────────────────────────────────────────────────

const VP8X_XMP_FLAG = 0x04;
const VP8X_ALPHA_FLAG = 0x10;

function riffChunk(fourcc: string, data: Buffer): Buffer {
  const header = Buffer.alloc(8);
  header.write(fourcc, 0, "latin1");
  header.writeUInt32LE(data.length, 4);
  return Buffer.concat([
    header,
    data,
    data.length % 2 === 1 ? Buffer.from([0]) : Buffer.alloc(0),
  ]);
}

/** Canvas size and alpha of a simple (VP8 / VP8L) WebP, for its VP8X header. */
function simpleWebpCanvas(
  fourcc: string,
  data: Buffer,
): { width: number; height: number; alpha: boolean } | null {
  if (fourcc === "VP8 " && data.length >= 10) {
    if (data[3] !== 0x9d || data[4] !== 0x01 || data[5] !== 0x2a) {
      return null;
    }
    return {
      width: data.readUInt16LE(6) & 0x3fff,
      height: data.readUInt16LE(8) & 0x3fff,
      alpha: false,
    };
  }
  if (fourcc === "VP8L" && data.length >= 5 && data[0] === 0x2f) {
    const bits = data.readUInt32LE(1);
    return {
      width: (bits & 0x3fff) + 1,
      height: ((bits >>> 14) & 0x3fff) + 1,
      alpha: ((bits >>> 28) & 1) === 1,
    };
  }
  return null;
}

function labelWebp(
  bytes: Buffer,
  xmp: string,
): { bytes: Buffer; outcome: AiLabelOutcome } {
  const chunks: Array<{ fourcc: string; data: Buffer }> = [];
  let offset = 12;
  while (offset + 8 <= bytes.length) {
    const fourcc = bytes.toString("latin1", offset, offset + 4);
    const size = bytes.readUInt32LE(offset + 4);
    const data = bytes.subarray(offset + 8, offset + 8 + size);
    if (data.length !== size) {
      return { bytes, outcome: "unsupported" };
    }
    if (fourcc === "C2PA") {
      return { bytes, outcome: "has-provenance" };
    }
    if (fourcc === "XMP ") {
      return { bytes, outcome: "has-xmp" };
    }
    chunks.push({ fourcc, data });
    offset += 8 + size + (size % 2);
  }
  const first = chunks[0];
  if (!first) {
    return { bytes, outcome: "unsupported" };
  }
  let body: Buffer[];
  if (first.fourcc === "VP8X") {
    const vp8x = Buffer.from(first.data);
    vp8x[0] = (vp8x[0] ?? 0) | VP8X_XMP_FLAG;
    body = [
      riffChunk("VP8X", vp8x),
      ...chunks.slice(1).map((chunk) => riffChunk(chunk.fourcc, chunk.data)),
    ];
  } else {
    const canvas = simpleWebpCanvas(first.fourcc, first.data);
    if (!canvas || chunks.length !== 1) {
      return { bytes, outcome: "unsupported" };
    }
    const vp8x = Buffer.alloc(10);
    vp8x[0] = VP8X_XMP_FLAG | (canvas.alpha ? VP8X_ALPHA_FLAG : 0);
    vp8x.writeUIntLE(canvas.width - 1, 4, 3);
    vp8x.writeUIntLE(canvas.height - 1, 7, 3);
    body = [riffChunk("VP8X", vp8x), riffChunk(first.fourcc, first.data)];
  }
  body.push(riffChunk("XMP ", Buffer.from(xmp, "utf8")));
  const payload = Buffer.concat(body);
  const header = Buffer.alloc(12);
  header.write("RIFF", 0, "latin1");
  header.writeUInt32LE(payload.length + 4, 4);
  header.write("WEBP", 8, "latin1");
  return { bytes: Buffer.concat([header, payload]), outcome: "labelled" };
}

/**
 * Add the AI label to a PNG, JPEG or WebP. Returns the input unchanged when
 * it already carries C2PA or XMP, or when the container is not understood.
 */
export function labelAiGeneratedImage(
  bytes: Buffer,
  creatorTool: string,
): { bytes: Buffer; outcome: AiLabelOutcome } {
  const xmp = aiLabelXmp(creatorTool);
  if (bytes.subarray(0, 8).equals(PNG_SIGNATURE)) {
    return labelPng(bytes, xmp);
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8) {
    return labelJpeg(bytes, xmp);
  }
  if (
    bytes.toString("latin1", 0, 4) === "RIFF" &&
    bytes.toString("latin1", 8, 12) === "WEBP"
  ) {
    return labelWebp(bytes, xmp);
  }
  return { bytes, outcome: "unsupported" };
}

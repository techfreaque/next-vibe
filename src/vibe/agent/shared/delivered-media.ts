/**
 * "Was anything actually delivered?" checks shared by every media path that
 * bills (image, video, music, TTS, streaming TTS). A provider can answer 200
 * with an empty body, or hand back a URL that 404s: billing must only follow
 * real bytes the user can open.
 */

import { readBoundedRequestBody } from "next-vibe/core/route/body-limit";

/** Result of reading a finished generation from its provider URL. */
export type MediaDownload =
  | { delivered: true; buffer: Buffer }
  | { delivered: false; reason: "httpStatus" | "empty"; status: number };

/**
 * Read a provider download response. A non-2xx status or a zero-byte body is
 * NOT a delivered result. Network/body read errors propagate to the caller.
 */
export async function readDeliveredMedia(
  response: Response,
): Promise<MediaDownload> {
  if (!response.ok) {
    return { delivered: false, reason: "httpStatus", status: response.status };
  }
  // Use the existing chunked reader so finishing a large video does not
  // trigger Bun's whole-body materialization on the renderer thread.
  const body = await readBoundedRequestBody(
    response.body,
    Number.POSITIVE_INFINITY,
  );
  if (body.tooLarge || body.bytes.byteLength === 0) {
    return { delivered: false, reason: "empty", status: response.status };
  }
  const buffer = Buffer.from(
    body.bytes.buffer,
    body.bytes.byteOffset,
    body.bytes.byteLength,
  );
  return { delivered: true, buffer };
}

/**
 * Payload size of a `data:` URI (decoded for base64), or null for anything
 * that is not a data URI (a regular URL). A data URI without a comma counts
 * as 0 bytes.
 */
export function dataUriPayloadBytes(url: string): number | null {
  if (!url.startsWith("data:")) {
    return null;
  }
  const commaIdx = url.indexOf(",");
  if (commaIdx < 0) {
    return 0;
  }
  const payload = url.slice(commaIdx + 1);
  const header = url.slice(5, commaIdx);
  if (header.split(";").includes("base64")) {
    return Buffer.from(payload, "base64").byteLength;
  }
  // Percent-encoded payload: its length is an upper bound, and 0 stays 0.
  return payload.length;
}

/**
 * True when a media URL can carry a result: a non-blank URL, and for a data
 * URI a non-empty payload (`data:audio/mpeg;base64,` is an empty answer).
 */
export function isDeliveredMediaUrl(url: string | null | undefined): boolean {
  if (!url || url.trim().length === 0) {
    return false;
  }
  const bytes = dataUriPayloadBytes(url);
  return bytes === null || bytes > 0;
}

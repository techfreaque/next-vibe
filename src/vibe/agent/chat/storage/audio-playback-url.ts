import { DOWNLOAD_NAME_PARAM } from "./download-name";
import { parseStorageFileRef } from "./storage-url";

export const PCM_PLAYBACK_PARAM = "audioPreview";
export const PCM_PLAYBACK_FORMAT = "wav";

/** Use a separate cache key for playback of stored, headerless PCM samples. */
export function audioPlaybackHref(src: string): string {
  if (!parseStorageFileRef(src)?.filename.toLowerCase().endsWith(".pcm")) {
    return src;
  }
  const hashIndex = src.indexOf("#");
  const path = hashIndex === -1 ? src : src.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : src.slice(hashIndex);
  const queryIndex = path.indexOf("?");
  const query = new URLSearchParams(
    queryIndex === -1 ? "" : path.slice(queryIndex + 1),
  );
  if (query.has(DOWNLOAD_NAME_PARAM) || query.has(PCM_PLAYBACK_PARAM)) {
    return src;
  }
  const joiner = queryIndex === -1 ? "?" : "&";
  return `${path}${joiner}${PCM_PLAYBACK_PARAM}=${PCM_PLAYBACK_FORMAT}${hash}`;
}

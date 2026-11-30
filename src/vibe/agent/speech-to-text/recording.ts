/** A short recording can contain container headers without any usable audio. */
export const MIN_STT_AUDIO_BYTES = 1024;

export type DirectRecordingResult =
  | { status: "ready"; file: File }
  | { status: "too-short" };

export function finishDirectRecording(
  file: File,
  reportTooShort: () => void,
): DirectRecordingResult {
  if (file.size < MIN_STT_AUDIO_BYTES) {
    reportTooShort();
    return { status: "too-short" };
  }
  return { status: "ready", file };
}

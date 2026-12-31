import type { EndpointLogger } from "next-vibe/logger/types";
import { storage } from "next-vibe/ui/lib/storage";

import {
  AudioAttachmentMode,
  audioAttachmentModeSchema,
} from "../audio-attachment-mode";

const preferenceKey = "chat-audio-attachment-mode";
const modesByFile = new WeakMap<File, AudioAttachmentMode>();
let preferenceWrite = Promise.resolve();

export async function readAudioAttachmentPreference(
  logger: EndpointLogger,
): Promise<AudioAttachmentMode> {
  await preferenceWrite;
  const stored = await storage.getItem(preferenceKey, logger);
  return (
    audioAttachmentModeSchema.safeParse(stored).data ??
    AudioAttachmentMode.EVERYTHING
  );
}

export function saveAudioAttachmentPreference(
  mode: AudioAttachmentMode,
  logger: EndpointLogger,
): Promise<void> {
  preferenceWrite = preferenceWrite.then(() =>
    storage.setItem(preferenceKey, mode, logger),
  );
  return preferenceWrite;
}

export function getFileAudioMode(file: File): AudioAttachmentMode | undefined {
  return modesByFile.get(file);
}

export function setFileAudioMode(file: File, mode: AudioAttachmentMode): void {
  if (file.type.startsWith("audio/")) {
    modesByFile.set(file, mode);
  }
}

/** Keep modes aligned with the multipart File list, including non-audio files. */
export function attachmentAudioModes(
  files: readonly File[] | undefined,
): AudioAttachmentMode[] | undefined {
  if (!files?.some((file) => getFileAudioMode(file) !== undefined)) {
    return undefined;
  }
  return files.map(
    (file) => getFileAudioMode(file) ?? AudioAttachmentMode.EVERYTHING,
  );
}

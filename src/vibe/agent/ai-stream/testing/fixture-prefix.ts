/**
 * A fixtures row names its recording folder. Rows of a run that may call
 * providers for missing recordings carry this mark in front of the folder.
 */
const RECORD_MARK = "record:";

export function recordingPrefix(folder: string): string {
  return `${RECORD_MARK}${folder}`;
}

export function parseFixturePrefix(stored: string): {
  prefix: string;
  record: boolean;
} {
  return stored.startsWith(RECORD_MARK)
    ? { prefix: stored.slice(RECORD_MARK.length), record: true }
    : { prefix: stored, record: false };
}

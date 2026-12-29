/** "m:ss" (or "h:mm:ss") parts for a media file's length. */
export function formatClipLength(totalSeconds: number): {
  minutes: string;
  seconds: string;
} {
  const whole = Math.max(0, Math.round(totalSeconds));
  const hours = Math.floor(whole / 3600);
  const minutes = Math.floor((whole % 3600) / 60);
  const seconds = String(whole % 60).padStart(2, "0");
  return {
    minutes:
      hours > 0
        ? `${String(hours)}:${String(minutes).padStart(2, "0")}`
        : String(minutes),
    seconds,
  };
}

/** A complete time of day, 24 hours. */
export const CLOCK = /^(?:[01][0-9]|2[0-3]):[0-5][0-9]$/;

/** "830", "8.30" and "8" as people type them, written as 08:30 and 08:00. */
export function clockFromTyped(typed: string): string {
  const match = /^([0-9]{1,2}?)(?:[:.,h ]?([0-9]{2}))?$/.exec(typed.trim());
  const clock = match
    ? `${(match[1] ?? "").padStart(2, "0")}:${match[2] ?? "00"}`
    : typed;
  return CLOCK.test(clock) ? clock : typed;
}

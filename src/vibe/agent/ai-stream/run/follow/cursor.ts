import { z } from "zod";

/** The start, or the last event read: when it was stored and which message it is. */
export const followCursorSchema = z
  .string()
  .regex(
    /^(0|\d{4}-\d\d-\d\dT\d\d:\d\d:\d\d\.\d{6}_[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12})$/,
  );

export const FOLLOW_START = "0";

/** Reads backwards from the newest event. */
export const FOLLOW_END = "end";

export const followBeforeSchema = followCursorSchema.or(z.literal(FOLLOW_END));

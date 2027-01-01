export const CLIENT_LOG_PATH = [
  "vibe",
  "logger",
  "error-monitor",
  "client-log",
];

/** Metadata key the client logger uses to flush a deduplicated occurrence count. */
export const CLIENT_LOG_OCCURRENCES_KEY = "occurrences";

/** The one report of a chat message the page took back from a dead line. */
export const MESSAGE_GIVEN_BACK =
  "Message given back, the connection did not carry it";

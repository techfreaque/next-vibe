/**
 * What a page and the hub call the same things when they count connections and
 * requests (stored per hour in `realtime_connection_hourly`). Without page
 * imports, because the hub reads it too.
 */

export const LINE_TALLY_HEADER = "x-vibe-line";
/** On `/ws` and `/ws/events`: the moment the page opened the connection. */
export const LINE_MOMENT_PARAM = "on";
/** A report holds two digits per loss. */
export const MAX_LOSSES_PER_REPORT = 99;

const LINE_MOMENTS = ["first", "resume", "steady"] as const;
export type LineMoment = (typeof LINE_MOMENTS)[number];

const LINE_SENDS = ["read", "write"] as const;
export type LineSend = (typeof LINE_SENDS)[number];

/**
 * `late`: an attempt to connect passed its deadline. `late-opened`: it opened
 * after that. `failed`: it ended without opening.
 */
const LINE_LOSSES = [
  "read-lost",
  "write-lost",
  "connect-late",
  "connect-late-opened",
  "connect-failed",
] as const;
export type LineLoss = (typeof LINE_LOSSES)[number];

export type LossKey = `${LineLoss}.${LineMoment}`;

const LOSS_KEYS: readonly LossKey[] = LINE_LOSSES.flatMap((loss) =>
  LINE_MOMENTS.map((moment): LossKey => `${loss}.${moment}`),
);

export function readLineMoment(value: string | null): LineMoment | null {
  return LINE_MOMENTS.find((moment) => moment === value) ?? null;
}

export interface LineHeader {
  send: LineSend;
  moment: LineMoment;
  losses: { key: LossKey; count: number }[];
}

/** Any caller can send this header: only known names and small counts pass. */
export function readLineHeader(value: string | null): LineHeader | null {
  if (value === null || value.length > 1_000) {
    return null;
  }
  const [name = "", list = ""] = value.split(";");
  const [sendName, momentName] = name.split(".");
  const send = LINE_SENDS.find((known) => known === sendName);
  const moment = readLineMoment(momentName ?? null);
  if (!send || !moment) {
    return null;
  }
  const entries = new Map(
    list.split(",").map((entry): [string, number] => {
      const [key = "", count = ""] = entry.split("=");
      return [key, /^\d{1,2}$/.test(count) ? Number(count) : 0];
    }),
  );
  return {
    send,
    moment,
    losses: LOSS_KEYS.flatMap((key) => {
      const count = entries.get(key) ?? 0;
      return count > 0 ? [{ key, count }] : [];
    }),
  };
}

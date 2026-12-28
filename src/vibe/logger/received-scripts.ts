/**
 * What a browser received for a script it could not parse, as one flat value
 * of the error report. The server compares it with its own file
 * (error-monitor/client-log/release-file.ts).
 */

/** At most this many scripts are read again for one report. */
export const SCRIPT_COMPARE_LIMIT = 4;

/** What the browser received for one script, for the server to compare. */
export interface ReceivedScript {
  asset: string;
  copies: { bytes: number; sha256: string }[];
}

interface ReceivedCopies {
  asset: string;
  cachedBytes: number | null;
  servedBytes: number | null;
  cachedSha256?: string | null;
  servedSha256?: string | null;
}

const RECEIVED_COPY = /^(\d{1,9}):([0-9a-f]{64})$/;

/** The received copies as one flat value: `asset bytes:hash bytes:hash|...`. */
export function receivedScripts(
  copies: readonly ReceivedCopies[] | null,
): string | undefined {
  const scripts = (copies ?? []).flatMap((copy) => {
    const received = [
      copy.cachedSha256 ? `${copy.cachedBytes}:${copy.cachedSha256}` : null,
      copy.servedSha256 ? `${copy.servedBytes}:${copy.servedSha256}` : null,
    ].filter((entry) => entry !== null);
    return received.length > 0
      ? [[copy.asset.split("?")[0], ...new Set(received)].join(" ")]
      : [];
  });
  return scripts.length > 0 ? scripts.join("|") : undefined;
}

/** Read `receivedScripts` back on the server; anything else is dropped. */
export function parseReceivedScripts(value: string): ReceivedScript[] {
  return value
    .split("|", SCRIPT_COMPARE_LIMIT)
    .map((script) => {
      const [asset = "", ...entries] = script.split(" ", 3);
      return {
        asset,
        copies: entries.flatMap((entry) => {
          const match = RECEIVED_COPY.exec(entry);
          return match?.[1] && match[2]
            ? [{ bytes: Number(match[1]), sha256: match[2] }]
            : [];
        }),
      };
    })
    .filter((script) => script.copies.length > 0);
}

import { expect, test } from "bun:test";
import { mkdtempSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { openErrorSpool, type PendingLog } from "./error-spool";

test("reopens unfinished coalescing and preserves sealed replay entries", () => {
  const directory = mkdtempSync(join(tmpdir(), "error-spool-"));
  const row: PendingLog = {
    fingerprint: "stored-fingerprint",
    level: "error",
    message: "worker failed",
    stackTrace: "original trace",
    occurrences: 1,
  };
  try {
    const first = openErrorSpool(directory);
    const source = first.source;
    try {
      first.append(row);
      first.coalesce(row);
      first.coalesce({ ...row, occurrences: 2, stackTrace: null });
    } finally {
      first.close();
    }

    const second = openErrorSpool(directory);
    try {
      expect(second.source).toBe(source);
      second.publishCoalesced();
      second.publishCoalesced();
      const sealed = second.oldest();
      expect(sealed?.row.occurrences).toBe(1);
      expect(sealed).not.toBeNull();
      if (sealed) {
        second.acknowledge(sealed.seq);
      }
      const merged = second.oldest();
      expect(merged?.row.occurrences).toBe(3);
      expect(merged?.row.stackTrace).toBe("original trace");
      if (merged) {
        second.acknowledge(merged.seq);
      }
      expect(second.oldest()).toBeNull();
      expect(statSync(join(directory, "events.sqlite")).mode & 0o777).toBe(
        0o600,
      );
    } finally {
      second.close();
    }
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

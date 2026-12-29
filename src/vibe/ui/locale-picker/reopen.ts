"use client";
import type { EndpointLogger } from "next-vibe/logger/types";
import { useLogger } from "next-vibe/ui/hooks/use-logger";
import {
  getSessionItem,
  removeSessionItem,
  setSessionItem,
} from "next-vibe/ui/lib/storage";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

/**
 * Keep the picker open across a locale switch.
 *
 * A pick switches the locale in place. TanStack keeps the tree mounted, but
 * the Next.js build remounts the `[locale]` layout, which closes the picker
 * mid-flow (language picked, region not yet). Right before each switch the
 * panel stores a snapshot; the host of the same kind (`hostKey`, e.g.
 * "navbar") takes it once on mount and reopens the picker where the user left
 * it. `useId` cannot key this: ids minted in a client render differ from the
 * hydrated ones.
 */
const STORAGE_KEY = "vibe.localePicker.reopen";
/** A snapshot older than this belongs to some earlier, finished switch. */
const MAX_AGE_MS = 15_000;

const snapshotSchema = z.object({
  host: z.string(),
  /** DOM id of the last picked button, refocused after the remount. */
  focusId: z.string().nullable(),
  /** Region list scroll offset. */
  scrollTop: z.number(),
  query: z.string(),
  at: z.number(),
});

export type PickerSnapshot = z.infer<typeof snapshotSchema>;

export function rememberPickerSnapshot(
  snapshot: Omit<PickerSnapshot, "at">,
  logger: EndpointLogger,
): void {
  setSessionItem(
    STORAGE_KEY,
    JSON.stringify({ ...snapshot, at: Date.now() }),
    logger,
  );
}

/** The switch finished without a remount (TanStack): nothing to restore. */
export function forgetPickerSnapshot(logger: EndpointLogger): void {
  removeSessionItem(STORAGE_KEY, logger);
}

function parseSnapshot(raw: string): PickerSnapshot | null {
  try {
    return snapshotSchema.safeParse(JSON.parse(raw)).data ?? null;
  } catch {
    return null;
  }
}

/** Take (read + clear) the snapshot meant for `host`, if still fresh. */
function takePickerSnapshot(
  host: string,
  logger: EndpointLogger,
): PickerSnapshot | null {
  const raw = getSessionItem(STORAGE_KEY, logger);
  if (!raw) {
    return null;
  }
  const snapshot = parseSnapshot(raw);
  const fresh = snapshot && Date.now() - snapshot.at <= MAX_AGE_MS;
  if (!snapshot || !fresh) {
    removeSessionItem(STORAGE_KEY, logger);
    return null;
  }
  if (snapshot.host !== host) {
    return null;
  }
  removeSessionItem(STORAGE_KEY, logger);
  return snapshot;
}

/**
 * Host side: the DOM-safe id for this picker host, and the snapshot to restore
 * when this host mounted right after a switch it started (`onReopen` opens it).
 */
export function usePickerReopen(
  hostKey: string,
  onReopen: () => void,
): {
  hostId: string;
  restore: PickerSnapshot | null;
} {
  const hostId = `locale-picker-${hostKey}`;
  const logger = useLogger();
  const [restore, setRestore] = useState<PickerSnapshot | null>(null);
  const onReopenRef = useRef(onReopen);
  useEffect(() => {
    onReopenRef.current = onReopen;
  }, [onReopen]);
  useEffect(() => {
    // Read inside the timeout: a dev double-mount cancels the first one
    // before it consumes the snapshot.
    const timer = setTimeout(() => {
      const snapshot = takePickerSnapshot(hostId, logger);
      if (snapshot) {
        setRestore(snapshot);
        onReopenRef.current();
      }
    }, 0);
    return (): void => {
      clearTimeout(timer);
    };
  }, [hostId, logger]);
  return { hostId, restore };
}

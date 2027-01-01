// Platform-specific storage for React Native using AsyncStorage
import AsyncStorage from "@react-native-async-storage/async-storage";

// Import cross-platform storage interface from web (source of truth)
import { reportStorageFailure } from "../../../logger/storage-failure";
import type { EndpointLogger } from "../../../logger/types";
import type { LargeStorage, Storage, StoredItem } from "../../web/lib/storage";

async function readItem(
  key: string,
  logger: EndpointLogger,
): Promise<StoredItem> {
  try {
    return { readable: true, value: await AsyncStorage.getItem(key) };
  } catch (error) {
    reportStorageFailure(logger, {
      platform: "native",
      area: "asyncStorage",
      operation: "get",
      key,
      error: error instanceof Error ? error : String(error),
    });
    return { readable: false, outOfReach: true };
  }
}

// Storage implementation matching web localStorage API
export const storage: Storage = {
  getItem: async (
    key: string,
    logger: EndpointLogger,
  ): Promise<string | null> => {
    const item = await readItem(key, logger);
    return item.readable ? item.value : null;
  },

  setItem: async (
    key: string,
    value: string,
    logger: EndpointLogger,
  ): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      reportStorageFailure(logger, {
        platform: "native",
        area: "asyncStorage",
        operation: "set",
        key,
        error: error instanceof Error ? error : String(error),
        valueLength: value.length,
      });
    }
  },

  removeItem: async (key: string, logger: EndpointLogger): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      reportStorageFailure(logger, {
        platform: "native",
        area: "asyncStorage",
        operation: "remove",
        key,
        error: error instanceof Error ? error : String(error),
      });
    }
  },
};

// Synchronous fallback for compatibility (returns empty/does nothing)
export const syncStorage = {
  getItem: (): string | null => null,
  setItem: (): void => {
    // No-op sync storage
  },
  removeItem: (): void => {
    // No-op sync storage
  },
};

// ─── Sync localStorage helpers (Native: no-op, use AsyncStorage instead) ─────

export const getLocalItem: (
  key: string,
  logger: EndpointLogger,
) => string | null = (): null => null;

export const setLocalItem: (
  key: string,
  value: string,
  logger: EndpointLogger,
) => void = (): void => undefined;

export const removeLocalItem: (
  key: string,
  logger: EndpointLogger,
) => void = (): void => undefined;

// ─── Sync sessionStorage helpers (Native: no-op) ──────────────────────────────

export const getSessionItem: (
  key: string,
  logger: EndpointLogger,
) => string | null = (): null => null;

export const setSessionItem: (
  key: string,
  value: string,
  logger: EndpointLogger,
) => void = (): void => undefined;

export const removeSessionItem: (
  key: string,
  logger: EndpointLogger,
) => void = (): void => undefined;

/** Nothing reloads here, so nothing gets lost. */
export const survivesReload: (
  key: string,
  logger: EndpointLogger,
) => boolean = () => true;

/**
 * Storage for values that can grow to MBs (web: IndexedDB).
 * AsyncStorage has no ~5 MB origin cap like web localStorage, so large values use the same store.
 */
export const largeStorage: LargeStorage = { ...storage, readItem };

/**
 * Locks shared by the tabs of this browser. The browser frees a tab's locks
 * when the tab is gone, however it ends.
 */
export function getTabLocks(): LockManager | null {
  return null;
}

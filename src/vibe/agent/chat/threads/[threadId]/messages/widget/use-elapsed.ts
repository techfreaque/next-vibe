import { useCallback, useSyncExternalStore } from "react";

const SECOND = 1000;

const currentSecond = (): number => Math.floor(Date.now() / SECOND) * SECOND;

/** No time while the page is taken over: the server's clock is already behind the browser's. */
const noTimeYet = (): null => null;

/** Milliseconds since the start in whole seconds, counting once a second while active. */
export function useElapsed(startedAt: Date | null, active: boolean): number {
  const subscribe = useCallback(
    (onSecond: () => void): (() => void) => {
      if (!active) {
        return () => undefined;
      }
      const timer = setInterval(onSecond, SECOND);
      return () => clearInterval(timer);
    },
    [active],
  );
  const now = useSyncExternalStore(subscribe, currentSecond, noTimeYet);
  return startedAt && now ? Math.max(0, now - startedAt.getTime()) : 0;
}

// Re-export Next.js navigation hooks for web
export {
  useParams,
  usePathname,
  useRouter,
  useSearchParams,
} from "next/navigation";

import { HISTORY_NAV_STATE_KEY } from "../lib/location";

/**
 * Returns push/replace helpers that update the browser URL without triggering
 * Next.js router navigation. Next.js doesn't patch pushState/replaceState, so
 * raw calls are safe.
 */
export function useSilentHistory(): {
  pushState: (url: string, navState?: string) => void;
  replaceState: (url: string, navState?: string) => void;
} {
  return {
    // Next.js copies its own router state into the object we pass.
    pushState: (url: string, navState?: string): void => {
      window.history.pushState(
        navState === undefined ? null : { [HISTORY_NAV_STATE_KEY]: navState },
        "",
        url,
      );
    },
    replaceState: (url: string, navState?: string): void => {
      window.history.replaceState(
        navState === undefined ? null : { [HISTORY_NAV_STATE_KEY]: navState },
        "",
        url,
      );
    },
  };
}
